/**
 * 作者：心飞为你飞
 * 主页：https://gitee.com/itxinfei
 * 仓库：https://gitee.com/itxinfei/logistics
 * 描述：EMS 分拣路由 Feign 降级
 */
package com.itxinfei.logistics.feign.fallback;

import com.itxinfei.logistics.common.utils.Result;
import com.itxinfei.logistics.feign.EmsSortFeign;
import org.springframework.stereotype.Component;

import java.util.Map;

/** EMS 分拣路由 Feign 降级：内部服务不可用时统一失败，管理端提示重试 */
@Component
public class EmsSortFeignFallback implements EmsSortFeign {

    @Override
    public Result rulePage(Integer page, Integer pageSize, String ruleName, Integer status) {
        return Result.error("路由规则查询服务暂不可用，请稍后重试");
    }

    @Override
    public Result saveRule(Map<String, Object> dto) {
        return Result.error("路由规则保存服务暂不可用，请稍后重试");
    }

    @Override
    public Result toggleRuleStatus(Long id, Integer status) {
        return Result.error("规则启停服务暂不可用，请稍后重试");
    }

    @Override
    public Result sortAll() {
        return Result.error("分拣服务暂不可用，请稍后重试");
    }

    @Override
    public Result sortResultPage(Integer page, Integer pageSize, Long lineId) {
        return Result.error("装车清单查询服务暂不可用，请稍后重试");
    }
}
