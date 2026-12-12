package com.itxinfei.logistics.DTO;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 配载方案确认入参（《77》§8.4）
 *
 * <p>后端必须按真实货量重算重量/体积/件数并重做容量硬约束，不信任本入参中的汇总值。</p>
 *
 * @author catpaw
 * @since 2026-11-26
 */
@Data
public class LoadPlanConfirmDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "已有运输任务ID；自动调度复用已建任务时传入")
    private Long taskId;

    @Schema(description = "调度分类ID")
    private Long classifyId;

    @Schema(description = "线路ID")
    private Long transportLineId;

    @Schema(description = "车次ID")
    private Long tripsId;

    @Schema(description = "车辆ID")
    private Long truckId;

    @Schema(description = "车型ID")
    private Long truckTypeId;

    @Schema(description = "司机ID")
    private Long driverId;

    @Schema(description = "起始机构ID")
    private Long startOrgId;

    @Schema(description = "目的机构ID")
    private Long endOrgId;

    @Schema(description = "来源 1自动调度 2人工调度")
    private Integer source;

    @Schema(description = "波次号")
    private String waveNo;

    @Schema(description = "装车口/月台编码")
    private String dockCode;

    @Schema(description = "计划发车时间")
    private LocalDateTime planDepartureTime;

    @Schema(description = "车辆准载重量(kg)快照，容量硬约束必需")
    private BigDecimal allowableLoad;

    @Schema(description = "车辆准载体积(m³)快照，容量硬约束必需")
    private BigDecimal allowableVolume;

    @Schema(description = "车厢长(m)")
    private BigDecimal measureLong;

    @Schema(description = "车厢宽(m)")
    private BigDecimal measureWidth;

    @Schema(description = "车厢高(m)")
    private BigDecimal measureHigh;

    @Schema(description = "重量安全系数，缺省 0.98")
    private BigDecimal weightSafetyFactor;

    @Schema(description = "体积填充系数，缺省 0.85")
    private BigDecimal volumeFillFactor;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "清单明细（至少一条）")
    private List<Item> orders;

    /**
     * 清单明细项
     */
    @Data
    public static class Item implements Serializable {

        private static final long serialVersionUID = 1L;

        @Schema(description = "运单ID；新建运单时可空")
        private Long transportOrderId;

        @Schema(description = "订单ID", requiredMode = Schema.RequiredMode.REQUIRED)
        private Long orderId;

        @Schema(description = "申报件数")
        private Integer quantity;

        @Schema(description = "申报重量(kg)")
        private BigDecimal weight;

        @Schema(description = "申报体积(m³)")
        private BigDecimal volume;

        @Schema(description = "装车顺序，缺省按列表顺序生成")
        private Integer loadSeq;
    }
}
