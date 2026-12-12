package com.itxinfei.logistics.feign;

import com.itxinfei.logistics.common.utils.Result;
import com.itxinfei.logistics.feign.fallback.ChargeRuleFeignFallback;
import io.swagger.v3.oas.annotations.Hidden;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Map;

/**
 * 计费规则维护（P1）内部 Feign，对接 itxinfei-logistics-oms /charge-rule。
 */
@FeignClient(value = "itxinfei-logistics-oms", fallback = ChargeRuleFeignFallback.class, path = "/charge-rule")
@Hidden
public interface ChargeRuleFeign {

    @GetMapping("/page")
    Result page(@RequestParam(value = "page", required = false) Integer page,
                @RequestParam(value = "pageSize", required = false) Integer pageSize,
                @RequestParam(value = "ruleKey", required = false) String ruleKey,
                @RequestParam(value = "keyword", required = false) String keyword);

    @GetMapping("/{id}")
    Result detail(@PathVariable("id") Long id);

    @PostMapping
    Result save(@RequestBody Map<String, Object> body);

    @PostMapping("/{id}/delete")
    Result delete(@PathVariable("id") Long id);

    @PostMapping("/reload")
    Result reload();
}