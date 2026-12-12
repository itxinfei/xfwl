package com.itxinfei.logistics.config;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Boot 4 起默认装配的是 Jackson 3（tools.jackson），容器里不再有 com.fasterxml 的 ObjectMapper Bean。
 * web-manager 中既有代码（如 LoadPlanPreviewService）仍按 Jackson 2 API 解析动态配置 JSON，
 * 缺 Bean 会直接导致启动失败，这里补一个兼容 Bean。
 *
 * <p>仅用于 readValue / convertValue 这类内部 JSON 解析，不参与 HTTP 报文序列化
 * （报文序列化仍由 Boot 4 默认的 Jackson 3 负责）。</p>
 *
 * <p>关闭 FAIL_ON_UNKNOWN_PROPERTIES：上游服务返回的 DTO 字段常常比本地契约多
 * （如 WORK 分页行带 createBy/updateBy），严格模式会整页解析失败。</p>
 */
@Configuration
public class JacksonCompatConfig {

    @Bean
    @ConditionalOnMissingBean(ObjectMapper.class)
    public ObjectMapper jackson2ObjectMapper() {
        return new ObjectMapper()
                .findAndRegisterModules()
                .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    }
}