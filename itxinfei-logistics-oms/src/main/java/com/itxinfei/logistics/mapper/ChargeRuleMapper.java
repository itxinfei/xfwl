package com.itxinfei.logistics.mapper;

import com.baomidou.mybatisplus.annotation.InterceptorIgnore;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.itxinfei.logistics.entity.ChargeRule;
import org.apache.ibatis.annotations.Mapper;

/**
 * 计费规则 Mapper 接口
 *
 * <p>跳过多租户插件（{@link InterceptorIgnore}）：{@code oms_charge_rule} 是平台级规则表
 * （{@code tenant_id=0} 为系统默认规则），管理端请求头带 {@code tenantId=1} 时若被插件补成
 * {@code tenant_id=1}，会查不到规则、Drools 容器被置空。租户条件一律由调用方显式写
 * {@code tenant_id = 0}，不交给插件推断。</p>
 */
@Mapper
@InterceptorIgnore(tenantLine = "true")
public interface ChargeRuleMapper extends BaseMapper<ChargeRule> {
}