/**
 * 作者：心飞为你飞
 * 主页：https://gitee.com/itxinfei
 * 仓库：https://gitee.com/itxinfei/logistics
 * 描述：EMS 收件登记 Feign 降级
 */
package com.itxinfei.logistics.feign.fallback;

import com.itxinfei.logistics.common.utils.Result;
import com.itxinfei.logistics.feign.EmsIntakeFeign;
import org.springframework.stereotype.Component;

import java.util.Map;

/** EMS 收件登记 Feign 降级：内部服务不可用时统一失败，管理端预约聚合层提示重试 */
@Component
public class EmsIntakeFeignFallback implements EmsIntakeFeign {

    @Override
    public Result batchIntake(Map<String, Object> dto) {
        return Result.error("收件登记服务暂不可用，请稍后重试");
    }

    @Override
    public Result intakePage(Integer page, Integer pageSize, String waybillNo, Integer sortStatus) {
        return Result.error("收件清单查询服务暂不可用，请稍后重试");
    }
}
