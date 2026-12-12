package com.itxinfei.logistics.common.loadplan.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 车辆候选（《77》§5.1）
 *
 * <p>由调度侧从车次/车辆/车型/司机批量装配，引擎只做硬约束判定，不做资源查询。</p>
 *
 * @author catpaw
 * @since 2026-11-26
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoadVehicleCandidate {

    /**
     * 车次 ID
     */
    private Long tripsId;

    /**
     * 车辆 ID
     */
    private Long truckId;

    /**
     * 车型 ID
     */
    private Long truckTypeId;

    /**
     * 司机 ID
     */
    private Long driverId;

    /**
     * 线路 ID
     */
    private Long transportLineId;

    /**
     * 车次发车时间
     */
    private LocalDateTime departureTime;

    /**
     * 准载重量 kg
     */
    private BigDecimal allowableLoad;

    /**
     * 准载体积 m³
     */
    private BigDecimal allowableVolume;

    /**
     * 车厢长 m（P0 展示预留，P1 做 3D）
     */
    private BigDecimal measureLong;

    /**
     * 车厢宽 m
     */
    private BigDecimal measureWidth;

    /**
     * 车厢高 m
     */
    private BigDecimal measureHigh;

    /**
     * 车辆状态（1 正常）
     */
    private Integer truckStatus;

    /**
     * GPS 在线状态（沿用调度既有离线禁排班口径，1 视为在线）
     */
    private Integer onlineStatus;

    /**
     * 司机状态（1 正常）
     */
    private Integer driverStatus;

    /**
     * 是否存在未完成任务/本批次已被预留
     */
    private Boolean occupied;

    // ---- 证照权威到期日（CMP-02 过期禁派；由装配侧从证照表批量填充，缺失视为未登记不拦截） ----

    /** 行驶证有效期至 */
    private LocalDate validityPeriod;

    /** 检验有效期 */
    private LocalDate expirationDate;

    /** 强制报废日期 */
    private LocalDate mandatoryScrap;

    /** 道路运输证有效期至 */
    private LocalDate transportCertificateValidUntil;

    /** 驾驶证有效期至 */
    private LocalDate licenseValidUntil;

    /** 从业资格证有效期至 */
    private LocalDate qualificationValidUntil;
}
