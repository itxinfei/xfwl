package com.itxinfei.logistics.vo.base.transforCenter.business;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;

/**
 * 司机新建入参（管理端「司机管理」页新增弹窗）。
 *
 * <p>司机 = sys_user 账号（岗位=司机）+ base_truck_driver 档案，故账号字段与档案字段一并提交；
 * 初始密码由 itxinfei-logistics-auth 统一默认（123456），不在此采集。</p>
 */
@Data
@Schema(description = "司机新建入参")
public class DriverCreateVo implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "登录账号")
    private String account;

    @Schema(description = "司机姓名")
    private String name;

    @Schema(description = "手机号")
    private String mobile;

    @Schema(description = "所属车队ID")
    private String fleetId;

    @Schema(description = "年龄")
    private Integer age;
}
