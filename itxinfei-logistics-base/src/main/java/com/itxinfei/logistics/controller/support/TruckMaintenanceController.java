package com.itxinfei.logistics.controller.support;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.itxinfei.logistics.DTO.truck.TruckMaintenanceDto;
import com.itxinfei.logistics.common.utils.PageResponse;
import com.itxinfei.logistics.common.utils.Result;
import com.itxinfei.logistics.entity.support.XfTruckMaintenance;
import com.itxinfei.logistics.entity.truck.XfTruck;
import com.itxinfei.logistics.mapper.truck.XfTruckMapper;
import com.itxinfei.logistics.service.support.IPdTruckMaintenanceService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 车辆维保/保险/违章登记（CMP，见《81》T3）。
 *
 * @author catpaw
 * @since 2026-12-09
 */
@RestController
@RequestMapping("base/truck-maintenance")
public class TruckMaintenanceController {

    @Autowired
    private IPdTruckMaintenanceService truckMaintenanceService;

    @Autowired
    private XfTruckMapper truckMapper;

    /**
     * 分页查询登记记录。
     */
    @GetMapping("/page")
    public PageResponse<TruckMaintenanceDto> page(
            @RequestParam(name = "page") Integer page,
            @RequestParam(name = "pageSize") Integer pageSize,
            @RequestParam(name = "truckId", required = false) String truckId,
            @RequestParam(name = "type", required = false) Integer type,
            @RequestParam(name = "startDate", required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(name = "endDate", required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        IPage<XfTruckMaintenance> result = truckMaintenanceService.pageByCond(page, pageSize,
                IdConverter.toLong(truckId), type, startDate, endDate);
        // 车牌冗余展示：一次批量取本页车辆，避免逐条查询
        Map<Long, String> plateMap = loadPlateMap(result.getRecords());
        List<TruckMaintenanceDto> items = result.getRecords().stream()
                .map(entity -> toDto(entity, plateMap.get(entity.getTruckId())))
                .toList();
        return PageResponse.<TruckMaintenanceDto>builder()
                .items(items)
                .pagesize(pageSize)
                .page(page)
                .counts(result.getTotal())
                .pages(result.getPages())
                .build();
    }

    /**
     * 新增登记记录。
     */
    @PostMapping("")
    public TruckMaintenanceDto save(@RequestBody TruckMaintenanceDto dto) {
        XfTruckMaintenance record = toEntity(dto);
        XfTruckMaintenance saved = truckMaintenanceService.saveRecord(record);
        return toDto(saved, loadPlate(saved.getTruckId()));
    }

    /**
     * 修改登记记录。
     */
    @PutMapping("/{id}")
    public TruckMaintenanceDto update(@PathVariable(name = "id") String id,
                                      @RequestBody TruckMaintenanceDto dto) {
        XfTruckMaintenance record = toEntity(dto);
        record.setId(IdConverter.toLong(id));
        truckMaintenanceService.updateRecord(record);
        return toDto(record, loadPlate(record.getTruckId()));
    }

    /**
     * 删除登记记录（逻辑删除）。
     */
    @DeleteMapping("/{id}")
    public Result delete(@PathVariable(name = "id") String id) {
        truckMaintenanceService.deleteRecord(IdConverter.toLong(id));
        return Result.ok();
    }

    private XfTruckMaintenance toEntity(TruckMaintenanceDto dto) {
        XfTruckMaintenance entity = new XfTruckMaintenance();
        BeanUtils.copyProperties(dto, entity);
        entity.setTruckId(IdConverter.toLong(dto.getTruckId()));
        return entity;
    }

    /**
     * 车辆 id → 车牌号（走租户插件，与当前登录租户一致）。
     */
    private Map<Long, String> loadPlateMap(List<XfTruckMaintenance> records) {
        List<Long> truckIds = records.stream()
                .map(XfTruckMaintenance::getTruckId)
                .filter(java.util.Objects::nonNull)
                .distinct()
                .toList();
        if (truckIds.isEmpty()) {
            return Map.of();
        }
        return truckMapper.selectBatchIds(truckIds).stream()
                .filter(truck -> truck.getId() != null && truck.getLicensePlate() != null)
                .collect(Collectors.toMap(XfTruck::getId, XfTruck::getLicensePlate, (a, b) -> a));
    }

    /**
     * 单个车辆的车牌号（写接口回显用；查不到返回 null）。
     */
    private String loadPlate(Long truckId) {
        if (truckId == null) {
            return null;
        }
        XfTruck truck = truckMapper.selectById(truckId);
        return truck == null ? null : truck.getLicensePlate();
    }

    private TruckMaintenanceDto toDto(XfTruckMaintenance entity) {
        return toDto(entity, null);
    }

    private TruckMaintenanceDto toDto(XfTruckMaintenance entity, String truckPlate) {
        TruckMaintenanceDto dto = new TruckMaintenanceDto();
        BeanUtils.copyProperties(entity, dto);
        dto.setId(IdConverter.toStr(entity.getId()));
        dto.setTruckId(IdConverter.toStr(entity.getTruckId()));
        dto.setTruckPlate(truckPlate);
        return dto;
    }
}
