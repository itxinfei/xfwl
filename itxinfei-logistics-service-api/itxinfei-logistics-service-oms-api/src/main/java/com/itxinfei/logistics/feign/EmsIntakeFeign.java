/**
 * 作者：心飞为你飞
 * 主页：https://gitee.com/itxinfei
 * 仓库：https://gitee.com/itxinfei/logistics
 * 描述：EMS 收件登记 Feign 契约（对接 itxinfei-logistics-oms /ems/intake）
 */
package com.itxinfei.logistics.feign;

import com.itxinfei.logistics.common.utils.Result;
import com.itxinfei.logistics.feign.fallback.EmsIntakeFeignFallback;
import io.swagger.v3.oas.annotations.Hidden;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Map;

/**
 * EMS 收件登记 Feign（EMS-01），对接 itxinfei-logistics-oms /ems/intake/batch、/ems/intake/page。
 *
 * <p>契约用 Map 承载（内部服务实体不跨模块直传，与 TraceFeign 同口径）。</p>
 */
@FeignClient(value = "itxinfei-logistics-oms", fallback = EmsIntakeFeignFallback.class, path = "/ems/intake")
@Hidden
public interface EmsIntakeFeign {

    /** 批量收件登记（收件即建运单） */
    @PostMapping("/batch")
    Result batchIntake(@RequestBody Map<String, Object> dto);

    /** 收件清单分页（items/total/pages/page/pageSize） */
    @GetMapping("/page")
    Result intakePage(@RequestParam(value = "page", defaultValue = "1") Integer page,
                      @RequestParam(value = "pageSize", defaultValue = "10") Integer pageSize,
                      @RequestParam(value = "waybillNo", required = false) String waybillNo,
                      @RequestParam(value = "sortStatus", required = false) Integer sortStatus);
}
