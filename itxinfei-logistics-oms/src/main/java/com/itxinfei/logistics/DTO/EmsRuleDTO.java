/**
 * 作者：心飞为你飞
 * 主页：https://gitee.com/itxinfei
 * 仓库：https://gitee.com/itxinfei/logistics
 * 描述：EMS 分拣路由规则保存入参
 */
package com.itxinfei.logistics.DTO;

import lombok.Data;

import java.io.Serializable;

/**
 * EMS-02 路由规则新增/修改入参（id 为空即新增）。
 */
@Data
public class EmsRuleDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /** 规则ID（空=新增） */
    private Long id;

    /** 规则名称 */
    private String ruleName;

    /** 目的地前缀（省市或区划码，startsWith 匹配） */
    private String destinationPrefix;

    /** 命中线路ID */
    private Long lineId;

    /** 时效档：1标准 2加急 */
    private Integer timeLevel;

    /** 优先级（小者先匹配） */
    private Integer priority;

    /** 1启用 0停用 */
    private Integer status;

    /** 备注 */
    private String remark;
}
