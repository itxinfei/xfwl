package com.itxinfei.logistics.service;

import com.itxinfei.logistics.common.loadplan.model.LoadVehicleCandidate;
import com.itxinfei.logistics.common.utils.Result;
import com.itxinfei.logistics.DTO.UserDTO;
import com.itxinfei.logistics.DTO.truck.TruckDto;
import com.itxinfei.logistics.DTO.truck.TruckLicenseDto;
import com.itxinfei.logistics.DTO.truck.TruckTypeDto;
import com.itxinfei.logistics.DTO.user.TruckDriverLicenseDto;
import com.itxinfei.logistics.DTO.transportline.TransportTripsDto;
import com.itxinfei.logistics.DTO.transportline.TransportTripsTruckDriverDto;
import com.itxinfei.logistics.feign.LoadPlanFeign;
import com.itxinfei.logistics.feign.UserFeign;
import com.itxinfei.logistics.feign.transportline.TransportTripsFeign;
import com.itxinfei.logistics.feign.truck.TruckFeign;
import com.itxinfei.logistics.feign.truck.TruckLicenseFeign;
import com.itxinfei.logistics.feign.truck.TruckTypeFeign;
import com.itxinfei.logistics.feign.user.DriverFeign;
import com.itxinfei.logistics.utils.IdConvert;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.util.CollectionUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * 配载车辆候选装配器（C8《77》§8.8-2）
 *
 * <p>枚举线路下全部车次与绑定车辆/司机，批量查询车辆、车型、司机，复用 GPS 在线过滤，
 * 并调用 WORK 查询车辆在途占用，输出引擎可用的 {@link LoadVehicleCandidate}。</p>
 *
 * <p>所有远程读取失败按"不可自动配载"处理：占用查询失败时全部标记占用，避免带病自动派车。</p>
 *
 * @author catpaw
 */
@Slf4j
@Component
public class LoadCandidateAssembler {

    @Autowired
    private TransportTripsFeign transportTripsFeign;

    @Autowired
    private TruckFeign truckFeign;

    @Autowired
    private TruckTypeFeign truckTypeFeign;

    @Autowired
    private UserFeign userFeign;

    @Autowired
    private GpsOnlineFilter gpsOnlineFilter;

    @Autowired
    private LoadPlanFeign loadPlanFeign;

    @Autowired
    private TruckLicenseFeign truckLicenseFeign;

    @Autowired
    private DriverFeign driverFeign;

    /**
     * 装配某线路在当前时间的全部可用车辆候选
     *
     * @param transportLineId 线路ID
     * @param now             当前时间（发车准备时间判定基准）
     * @return 候选车辆列表，无车次/无绑定/远程失败时返回空列表
     */
    public List<LoadVehicleCandidate> assemble(Long transportLineId, LocalDateTime now) {
        if (transportLineId == null) {
            return Collections.emptyList();
        }
        List<TransportTripsDto> tripsList = transportTripsFeign.findAll(IdConvert.toStr(transportLineId), null);
        if (CollectionUtils.isEmpty(tripsList)) {
            log.info("[C8] 线路[{}]无车次，不参与自动配载", transportLineId);
            return Collections.emptyList();
        }

        // 1) 枚举车次绑定（含发车时间绝对化，tripsId -> 发车时间）
        Map<String, List<TransportTripsTruckDriverDto>> bindingsByTrips = new HashMap<>();
        Map<String, LocalDateTime> departureTimeByTrips = new HashMap<>();
        for (TransportTripsDto trips : tripsList) {
            if (trips == null || StringUtils.isBlank(trips.getId()) || !Integer.valueOf(1).equals(trips.getStatus())) {
                continue;
            }
            LocalDateTime departureTime = parseDepartureTime(trips.getDepartureTime());
            if (departureTime == null) {
                log.warn("[C8] 车次[{}]发车时间缺失或非法[{}]，跳过", trips.getId(), trips.getDepartureTime());
                continue;
            }
            List<TransportTripsTruckDriverDto> bindings = transportTripsFeign.findAllTruckDriverTransportTrips(
                    trips.getId(), null, null);
            if (CollectionUtils.isEmpty(bindings)) {
                continue;
            }
            bindingsByTrips.put(trips.getId(), bindings);
            departureTimeByTrips.put(trips.getId(), departureTime);
        }
        if (bindingsByTrips.isEmpty()) {
            log.info("[C8] 线路[{}]车次均未绑定车辆/司机，不参与自动配载", transportLineId);
            return Collections.emptyList();
        }

        // 2) 批量收集车辆/司机/车型
        Set<String> truckIdSet = new LinkedHashSet<>();
        Set<Long> driverIdSet = new LinkedHashSet<>();
        for (List<TransportTripsTruckDriverDto> bindings : bindingsByTrips.values()) {
            for (TransportTripsTruckDriverDto binding : bindings) {
                if (StringUtils.isNotBlank(binding.getTruckId())) {
                    truckIdSet.add(binding.getTruckId().trim());
                }
                Long driverId = IdConvert.toLong(binding.getUserId());
                if (driverId != null) {
                    driverIdSet.add(driverId);
                }
            }
        }
        if (truckIdSet.isEmpty() || driverIdSet.isEmpty()) {
            log.info("[C8] 线路[{}]车次未绑定有效车辆/司机，不参与自动配载", transportLineId);
            return Collections.emptyList();
        }

        // 3) 批量查车辆
        List<TruckDto> trucks = truckFeign.findAll(new ArrayList<>(truckIdSet), null);
        if (CollectionUtils.isEmpty(trucks)) {
            log.warn("[C8] 线路[{}]候选车辆查询为空，不参与自动配载", transportLineId);
            return Collections.emptyList();
        }
        Map<String, TruckDto> truckMap = trucks.stream()
                .filter(t -> t != null && StringUtils.isNotBlank(t.getId()))
                .collect(Collectors.toMap(TruckDto::getId, t -> t, (a, b) -> a));

        // 4) 批量查车型（尺寸快照；准载以车辆为准，缺失回退车型）
        Set<String> typeIdSet = trucks.stream()
                .map(TruckDto::getTruckTypeId)
                .filter(StringUtils::isNotBlank)
                .collect(Collectors.toCollection(LinkedHashSet::new));
        Map<String, TruckTypeDto> typeMap = new HashMap<>();
        if (!typeIdSet.isEmpty()) {
            List<TruckTypeDto> types = truckTypeFeign.findAll(new ArrayList<>(typeIdSet));
            if (!CollectionUtils.isEmpty(types)) {
                typeMap = types.stream()
                        .filter(t -> t != null && StringUtils.isNotBlank(t.getId()))
                        .collect(Collectors.toMap(TruckTypeDto::getId, t -> t, (a, b) -> a));
            }
        }

        // 5) 批量查司机状态
        List<UserDTO> users = userFeign.list(new ArrayList<>(driverIdSet), null, null, null);
        Map<Long, Boolean> driverStatusMap = new HashMap<>();
        if (!CollectionUtils.isEmpty(users)) {
            driverStatusMap = users.stream()
                    .filter(u -> u != null && u.getId() != null)
                    .collect(Collectors.toMap(UserDTO::getId,
                            u -> Boolean.TRUE.equals(u.getStatus()), (a, b) -> a));
        }

        // 6) 占用与在线过滤
        Set<Long> occupiedTruckIds = queryOccupiedTruckIds(new ArrayList<>(truckIdSet));
        Set<String> onlineTruckIds = gpsOnlineFilter.onlineTruckIds(truckIdSet);

        // 6.1) 批量查证照权威到期日（CMP-02 过期禁派；查不到不拦截，避免历史缺失把候选全打挂）
        Map<String, TruckLicenseDto> truckLicenseMap = queryTruckLicenses(truckIdSet);
        Map<String, TruckDriverLicenseDto> driverLicenseMap = queryDriverLicenses(driverIdSet);

        // 7) 组装候选
        List<LoadVehicleCandidate> candidates = new ArrayList<>();
        for (Map.Entry<String, List<TransportTripsTruckDriverDto>> entry : bindingsByTrips.entrySet()) {
            String tripsId = entry.getKey();
            for (TransportTripsTruckDriverDto binding : entry.getValue()) {
                Long truckId = IdConvert.toLong(binding.getTruckId());
                Long driverId = IdConvert.toLong(binding.getUserId());
                if (truckId == null || driverId == null) {
                    continue;
                }
                TruckDto truck = truckMap.get(binding.getTruckId().trim());
                if (truck == null) {
                    continue;
                }
                TruckTypeDto type = typeMap.get(truck.getTruckTypeId());
                BigDecimal allowableLoad = truck.getAllowableLoad() != null && truck.getAllowableLoad().signum() > 0
                        ? truck.getAllowableLoad() : (type == null ? null : type.getAllowableLoad());
                BigDecimal allowableVolume = truck.getAllowableVolume() != null && truck.getAllowableVolume().signum() > 0
                        ? truck.getAllowableVolume() : (type == null ? null : type.getAllowableVolume());

                TruckLicenseDto vehicleLicense = truckLicenseMap.get(binding.getTruckId().trim());
                TruckDriverLicenseDto driverLicense =
                        driverLicenseMap.get(IdConvert.toStr(driverId));

                candidates.add(LoadVehicleCandidate.builder()
                        .tripsId(IdConvert.toLong(tripsId))
                        .truckId(truckId)
                        .truckTypeId(IdConvert.toLong(truck.getTruckTypeId()))
                        .driverId(driverId)
                        .transportLineId(transportLineId)
                        .departureTime(departureTimeByTrips.get(tripsId))
                        .allowableLoad(allowableLoad)
                        .allowableVolume(allowableVolume)
                        .measureLong(type == null ? null : type.getMeasureLong())
                        .measureWidth(type == null ? null : type.getMeasureWidth())
                        .measureHigh(type == null ? null : type.getMeasureHigh())
                        .truckStatus(truck.getStatus())
                        .onlineStatus(onlineTruckIds.contains(binding.getTruckId().trim()) ? 1 : 0)
                        .driverStatus(Boolean.TRUE.equals(driverStatusMap.get(driverId)) ? 1 : 0)
                        .occupied(occupiedTruckIds.contains(truckId))
                        .validityPeriod(vehicleLicense == null ? null : vehicleLicense.getValidityPeriod())
                        .expirationDate(vehicleLicense == null ? null : vehicleLicense.getExpirationDate())
                        .mandatoryScrap(vehicleLicense == null ? null : vehicleLicense.getMandatoryScrap())
                        .transportCertificateValidUntil(vehicleLicense == null
                                ? null : vehicleLicense.getTransportCertificateValidUntil())
                        .licenseValidUntil(driverLicense == null ? null : driverLicense.getLicenseValidUntil())
                        .qualificationValidUntil(driverLicense == null
                                ? null : driverLicense.getQualificationValidUntil())
                        .build());
            }
        }
        log.info("[C8] 线路[{}]候选车辆装配完成：{} 台（含占用/离线标记）", transportLineId, candidates.size());
        return candidates;
    }

    /**
     * 批量查车辆行驶证权威到期日（CMP-02）；异常/空结果降级为空 Map，本轮不做过期禁派。
     */
    private Map<String, TruckLicenseDto> queryTruckLicenses(Set<String> truckIdSet) {
        try {
            List<TruckLicenseDto> list = truckLicenseFeign.listByTruckIds(new ArrayList<>(truckIdSet));
            if (CollectionUtils.isEmpty(list)) {
                return Collections.emptyMap();
            }
            return list.stream()
                    .filter(d -> d != null && StringUtils.isNotBlank(d.getTruckId()))
                    .collect(Collectors.toMap(TruckLicenseDto::getTruckId, d -> d, (a, b) -> a));
        } catch (Exception e) {
            log.warn("[C8] 行驶证查询失败，本次不做过期禁派: {}", e.getMessage());
            return Collections.emptyMap();
        }
    }

    /**
     * 批量查司机驾驶证权威到期日（CMP-02）；异常/空结果降级为空 Map，本轮不做过期禁派。
     */
    private Map<String, TruckDriverLicenseDto> queryDriverLicenses(Set<Long> driverIdSet) {
        try {
            List<String> ids = driverIdSet.stream().map(IdConvert::toStr).collect(Collectors.toList());
            List<TruckDriverLicenseDto> list = driverFeign.listDriverLicense(ids);
            if (CollectionUtils.isEmpty(list)) {
                return Collections.emptyMap();
            }
            return list.stream()
                    .filter(d -> d != null && StringUtils.isNotBlank(d.getUserId()))
                    .collect(Collectors.toMap(TruckDriverLicenseDto::getUserId, d -> d, (a, b) -> a));
        } catch (Exception e) {
            log.warn("[C8] 驾驶证查询失败，本次不做过期禁派: {}", e.getMessage());
            return Collections.emptyMap();
        }
    }

    /**
     * 查询 WORK 侧在途占用车辆集合。
     *
     * <p>读不到结果（fallback/异常）时按"全部占用"处理，宁可转人工也不带病自动派车。</p>
     */
    private Set<Long> queryOccupiedTruckIds(List<String> truckIds) {
        List<Long> ids = truckIds.stream().map(IdConvert::toLong).filter(Objects::nonNull).collect(Collectors.toList());
        if (ids.isEmpty()) {
            return Collections.emptySet();
        }
        try {
            Result r = loadPlanFeign.occupiedTrucks(ids);
            Object data = r == null ? null : r.get("data");
            if (!(data instanceof List)) {
                log.warn("[C8] 车辆占用查询无结果，降级为全部占用转人工: truckIds={}", ids);
                return new HashSet<>(ids);
            }
            Set<Long> occupied = new HashSet<>();
            for (Object o : (List<?>) data) {
                if (o instanceof Number) {
                    occupied.add(((Number) o).longValue());
                }
            }
            return occupied;
        } catch (Exception e) {
            log.warn("[C8] 车辆占用查询异常，降级为全部占用转人工: {}", e.getMessage());
            return new HashSet<>(ids);
        }
    }

    /**
     * 解析车次发车时间 "HH:mm" → 当日绝对时间；非法返回 null
     */
    private LocalDateTime parseDepartureTime(String departureTime) {
        if (StringUtils.isBlank(departureTime)) {
            return null;
        }
        try {
            String[] parts = departureTime.trim().split(":");
            LocalTime time = LocalTime.of(Integer.parseInt(parts[0]), Integer.parseInt(parts[1]));
            return LocalDateTime.of(LocalDate.now(), time);
        } catch (Exception e) {
            return null;
        }
    }
}
