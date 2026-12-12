package com.itxinfei.logistics.common.loadplan.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 配载货量项（《77》§5.1）
 *
 * <p>P0 申报口径：重量/体积为订单申报总值，非 DWS 实测；件数为一票申报件数。</p>
 *
 * @author catpaw
 * @since 2026-11-26
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoadCargoItem {

    /**
     * OMS 订单 ID（String 边界，服务内部转换）
     */
    private String orderId;

    /**
     * 运单 ID；自动配载阶段可空，由 WORK confirm 创建/复用
     */
    private String transportOrderId;

    /**
     * 当前所在机构
     */
    private Long currentOrgId;

    /**
     * 起始机构
     */
    private Long startOrgId;

    /**
     * 目的机构
     */
    private Long endOrgId;

    /**
     * 规划出的线路段 ID
     */
    private Long transportLineId;

    /**
     * 申报件数
     */
    private Integer quantity;

    /**
     * 申报总重量 kg
     */
    private BigDecimal weight;

    /**
     * 申报总体积 m³
     */
    private BigDecimal volume;

    /**
     * 货型 ID，P0 仅保留/提示，不参与计算
     */
    private String goodsTypeId;

    /**
     * 预计到达/时效，用于排序（越早越优先）
     */
    private LocalDateTime estimatedArrivalTime;

    /**
     * 优先级，可由时效和订单状态计算，默认 0
     */
    private Integer priority;
}
