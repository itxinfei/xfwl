package com.itxinfei.logistics.DTO;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.util.List;

/**
 * 账号新建入参（微服务间 Feign 调用，仅走内网 /internal/**）。
 *
 * <p>与 itxinfei-logistics-auth 的 UserForm 字段对齐，另加 roleIds 以便建号时直接绑定角色。
 * 初始密码由 auth 侧统一默认（UserService.DEFAULT_PASSWORD），不在此传递。</p>
 */
@Data
@Schema(description = "账号新建入参")
public class UserCreateDto implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "登录账号")
    private String account;

    @Schema(description = "姓名")
    private String name;

    @Schema(description = "手机号")
    private String mobile;

    @Schema(description = "所属组织ID")
    private Long orgId;

    @Schema(description = "岗位ID")
    private Long stationId;

    @Schema(description = "角色ID列表")
    private List<Long> roleIds;

    @Schema(description = "所属租户ID（新建必填，由 BFF 按当前登录态传入）")
    private Long tenantId;
}
