package com.itxinfei.logistics.entity.loadplan;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 配载方案装车清单（C8《77》§7.3）
 *
 * <p>装车状态：0待装 1已装 2异常 3人工豁免；卸车状态同口径。</p>
 */
@Data
@TableName("work_load_plan_order")
public class WorkLoadPlanOrder implements Serializable {

    private static final long serialVersionUID = 1L;

    /** 待装/待卸 */
    public static final int STATUS_PENDING = 0;
    /** 已装/已卸 */
    public static final int STATUS_DONE = 1;
    /** 异常 */
    public static final int STATUS_EXCEPTION = 2;
    /** 人工豁免 */
    public static final int STATUS_MANUAL_EXEMPT = 3;

    @TableId(value = "id", type = IdType.ASSIGN_ID)
    private Long id;

    /** 配载方案ID */
    private Long planId;

    /** 运输任务ID */
    private Long taskId;

    /** 运单ID work_transport_order.id */
    private Long transportOrderId;

    /** 订单ID oms_order.id */
    private Long orderId;

    /** 货物名称 */
    private String cargoName;

    /** 货物条码（P0预留） */
    private String cargoBarcode;

    /** 计划件数 */
    private Integer plannedQuantity;

    /** 计划重量(kg) */
    private BigDecimal plannedWeight;

    /** 计划体积(m³) */
    private BigDecimal plannedVolume;

    /** 已装件数 */
    private Integer loadedQuantity;

    /** 已装重量(kg) */
    private BigDecimal loadedWeight;

    /** 已装体积(m³) */
    private BigDecimal loadedVolume;

    /** 已卸件数 */
    private Integer unloadedQuantity;

    /** 装车顺序 */
    private Integer loadSeq;

    /** 卸车顺序 */
    private Integer unloadSeq;

    /** 装车口/月台编码 */
    private String dockCode;

    /** 装车状态：0待装 1已装 2异常 3人工豁免 */
    private Integer loadStatus;

    /** 卸车状态：0待卸 1已卸 2异常 3人工豁免 */
    private Integer unloadStatus;

    /** 装车扫码人 */
    private Long loadedBy;

    /** 装车时间 */
    private LocalDateTime loadedTime;

    /** 卸车扫码人 */
    private Long unloadedBy;

    /** 卸车时间 */
    private LocalDateTime unloadedTime;

    /** 是否人工豁免：0否 1是 */
    private Integer manualConfirm;

    /** 异常码 */
    private String exceptionCode;

    /** 异常说明 */
    private String exceptionRemark;

    private Long createBy;
    private LocalDateTime createTime;
    private Long updateBy;
    private LocalDateTime updateTime;

    /** 逻辑删除：0 未删 1 已删 */
    @TableLogic
    private Integer deleted;
}
