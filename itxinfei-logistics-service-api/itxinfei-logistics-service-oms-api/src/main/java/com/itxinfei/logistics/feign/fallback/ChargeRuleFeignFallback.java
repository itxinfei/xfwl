package com.itxinfei.logistics.feign.fallback;

import com.itxinfei.logistics.common.utils.Result;
import com.itxinfei.logistics.feign.ChargeRuleFeign;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * 计费规则维护 Feign 熔断降级
 */
@Slf4j
@Component
public class ChargeRuleFeignFallback implements ChargeRuleFeign {

    @Override
    public Result page(Integer page, Integer pageSize, String ruleKey, String keyword) {
        log.warn("远程调用 itxinfei-logistics-oms 失败: charge-rule.page");
        return Result.error("服务降级，计费规则查询失败");
    }

    @Override
    public Result detail(Long id) {
        log.warn("远程调用 itxinfei-logistics-oms 失败: charge-rule.detail(id={})", id);
        return Result.error("服务降级，计费规则详情加载失败");
    }

    @Override
    public Result save(Map<String, Object> body) {
        log.warn("远程调用 itxinfei-logistics-oms 失败: charge-rule.save");
        return Result.error("服务降级，计费规则保存失败");
    }

    @Override
    public Result delete(Long id) {
        log.warn("远程调用 itxinfei-logistics-oms 失败: charge-rule.delete(id={})", id);
        return Result.error("服务降级，计费规则删除失败");
    }

    @Override
    public Result reload() {
        log.warn("远程调用 itxinfei-logistics-oms 失败: charge-rule.reload");
        return Result.error("服务降级，计费规则重载失败");
    }
}