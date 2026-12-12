/**
 * 作者：心飞为你飞
 * 主页：https://gitee.com/itxinfei
 * 仓库：https://gitee.com/itxinfei/logistics
 * 描述：EMS 分拣路由 Feign 契约（对接 itxinfei-logistics-oms /ems/rules、/ems/sort）
 */
package com.itxinfei.logistics.feign;

import com.itxinfei.logistics.common.utils.Result;
import com.itxinfei.logistics.feign.fallback.EmsSortFeignFallback;
import io.swagger.v3.oas.annotations.Hidden;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Map;

/**
 * EMS 分拣路由 Feign（EMS-02），对接 itxinfei-logistics-oms /ems/rules/*、/ems/sort*。
 *
 * <p>契约用 Map 承载（内部服务实体不跨模块直传）。</p>
 */
@FeignClient(value = "itxinfei-logistics-oms", fallback = EmsSortFeignFallback.class, path = "/ems")
@Hidden
public interface EmsSortFeign {

    /** 路由规则分页（items/total/pages/page/pageSize） */
    @GetMapping("/rules/page")
    Result rulePage(@RequestParam(value = "page", defaultValue = "1") Integer page,
                    @RequestParam(value = "pageSize", defaultValue = "10") Integer pageSize,
                    @RequestParam(value = "ruleName", required = false) String ruleName,
                    @RequestParam(value = "status", required = false) Integer status);

    /** 路由规则保存（id 空=新增） */
    @PostMapping("/rules")
    Result saveRule(@RequestBody Map<String, Object> dto);

    /** 启停路由规则 */
    @PostMapping("/rules/{id}/status")
    Result toggleRuleStatus(@PathVariable("id") Long id, @RequestParam("status") Integer status);

    /** 执行分拣（按规则生成装车清单，幂等） */
    @PostMapping("/sort")
    Result sortAll();

    /** 装车清单分页（items/total/pages/page/pageSize） */
    @GetMapping("/sort-results/page")
    Result sortResultPage(@RequestParam(value = "page", defaultValue = "1") Integer page,
                         @RequestParam(value = "pageSize", defaultValue = "10") Integer pageSize,
                         @RequestParam(value = "lineId", required = false) Long lineId);
}
