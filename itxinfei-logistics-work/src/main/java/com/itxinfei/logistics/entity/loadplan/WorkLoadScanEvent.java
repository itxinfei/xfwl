package com.itxinfei.logistics.entity.loadplan;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 配载装车扫码事件（C8《77》§7.4）
 *
 * <p>只追加不覆盖；结果：1成功 2失败 3重复。</p>
 */
@Data
@TableName("work_load_scan_event")
public class WorkLoadScanEvent implements Serializable {

    private static final long serialVersionUID = 1L;

    /** 成功 */
    public static final int RESULT_SUCCESS = 1;
    /** 失败 */
    public static final int RESULT_FAIL = 2;
    /** 重复 */
    public static final int RESULT_DUPLICATE = 3;

    @TableId(value = "id", type = IdType.ASSIGN_ID)
    private Long id;

    /** 配载方案ID */
    private Long planId;

    /** 运输任务ID */
    private Long taskId;

    /** 运单ID */
    private Long transportOrderId;

    /** 订单ID */
    private Long orderId;

    /** 扫码内容 */
    private String scanCode;

    /** 事件类型：1装车 2卸车 3封签 4解封 5异常 */
    private Integer eventType;

    /** 结果：1成功 2失败 3重复 */
    private Integer result;

    /** 操作人 */
    private Long operatorId;

    /** 来源 DRIVER_PDA/ADMIN */
    private String clientSource;

    /** 扫码经度 */
    private BigDecimal longitude;

    /** 扫码纬度 */
    private BigDecimal latitude;

    /** 扫码时间 */
    private LocalDateTime scannedAt;

    /** 附加信息 */
    private String payload;

    private Long createBy;
    private LocalDateTime createTime;
}
