package com.itxinfei.logistics.mapper;

import com.baomidou.mybatisplus.annotation.InterceptorIgnore;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.itxinfei.logistics.entity.Order;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.springframework.stereotype.Component;

/**
 * 订单 Mapper 接口
 */
@Component
@Mapper
public interface OrderMapper extends BaseMapper<Order> {

    /**
     * 按订单ID跨租户反查所属租户（系统态兜底）。
     *
     * <p>MQ 消费线程无 HTTP 上下文，事件体未携带 tenantId 时（历史消息/异常发布），
     * 监听器用本方法先拿到真实租户再建立 {@code TenantContextHolder}；
     * orderId 全局唯一且事件已经由订单状态变更触发，故显式忽略租户隔离。</p>
     */
    @InterceptorIgnore(tenantLine = "true")
    @Select("SELECT tenant_id FROM oms_order WHERE id = #{orderId} LIMIT 1")
    Long selectTenantIdById(@Param("orderId") Long orderId);
}
