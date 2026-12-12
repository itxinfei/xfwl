package com.itxinfei.logistics.entity.support;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableLogic;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 证照到期提醒（CMP-01，见《07》§11.9 /《81-CMP 合规实施任务卡》）。
 *
 * <p>唯一键 uk_tenant_source_type_level(tenant_id, source_type, license_type, license_id, level)
 * 防「同证照 + 同类型 + 同档位」重复提醒；缺 license_type 会让同记录的不同证照类型互相顶替（2026-12-09 修复）。</p>
 */
@Data
@TableName("base_license_reminder")
public class XfLicenseReminder {

    @TableId(type = IdType.ASSIGN_ID)
    private Long id;

    /** 租户ID */
    private Long tenantId;

    /** 来源：1 车辆 / 2 司机 */
    private Integer sourceType;

    /** 证照类型：行驶证 / 检验有效期 / 强制报废 / 道路运输证 / 驾驶证 / 从业资格证 */
    private String licenseType;

    /** 证照表 id（base_truck_license 或 base_driver_license） */
    private Long licenseId;

    /** 车辆 id 或司机 id */
    private Long ownerId;

    /** 车牌号 / 司机姓名（冗余展示） */
    private String ownerName;

    /** 到期日 */
    private LocalDate dueDate;

    /** 预警档位：30 / 15 / 7 / 0=已过期 EXPIRED */
    private Integer level;

    /** 0 待处理 / 1 已提醒 / 2 已处理 */
    private Integer status;

    /** 最近提醒时间 */
    private LocalDateTime remindTime;

    /** 处理人 */
    private Long handleBy;

    /** 处理时间 */
    private LocalDateTime handleTime;

    /** 处理备注 */
    private String handleRemark;

    private Long createBy;
    private LocalDateTime createTime;
    private Long updateBy;
    private LocalDateTime updateTime;

    /** 逻辑删除：0 未删 1 已删 */
    @TableLogic
    private Integer deleted;
}
