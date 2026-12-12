package com.itxinfei.logistics.mapper;

import com.baomidou.mybatisplus.annotation.InterceptorIgnore;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.itxinfei.logistics.entity.MessageTemplate;
import org.apache.ibatis.annotations.Mapper;

/**
 * 消息模板 Mapper（P2-2）。
 *
 * <p>类级忽略多租户插件：模板在发送链路（MQ 消费、定时任务）中被读取，这些上下文未必有租户头，
 * 若由插件注入 {@code tenant_id} 条件会出现"后台配了但发不出去"的隐性失效。
 * 租户隔离改由 Service 显式处理（保存取当前租户，读取优先当前租户、回落任意租户）。</p>
 */
@Mapper
@InterceptorIgnore(tenantLine = "true")
public interface MessageTemplateMapper extends BaseMapper<MessageTemplate> {
}