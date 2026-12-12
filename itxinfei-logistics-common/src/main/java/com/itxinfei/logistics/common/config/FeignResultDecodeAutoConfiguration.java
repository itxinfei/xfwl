package com.itxinfei.logistics.common.config;

import com.itxinfei.logistics.common.feign.FeignResultDecoder;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.cloud.openfeign.support.FeignHttpMessageConverters;
import org.springframework.cloud.openfeign.support.SpringDecoder;
import org.springframework.context.annotation.Bean;

/**
 * 统一 Feign 结果解码自动装配。
 *
 * <p>把下游 {@code Result} 壳（含 code/msg/data）拆包为 Feign 接口声明的裸类型；
 * code != 0 时抛 {@link com.itxinfei.logistics.common.feign.FeignResultException}，
 * 避免失败响应被静默反序列化成全字段 null 对象。</p>
 *
 * <p>用容器提供的 {@link SpringDecoder}（携带各服务 HttpMessageConverters 定制）做实际反序列化，
 * 因此不要求单个服务暴露 ObjectMapper bean。注册为 {@code @Primary} 供所有 Feign 客户端注入；
 * 未使用 openfeign 的服务因 {@link ConditionalOnClass} 不成立而整体跳过装配。</p>
 */
@AutoConfiguration
@ConditionalOnClass(SpringDecoder.class)
public class FeignResultDecodeAutoConfiguration {

    @Bean
    @org.springframework.context.annotation.Primary
    @ConditionalOnMissingBean(FeignResultDecoder.class)
    public FeignResultDecoder feignResultDecoder(ObjectProvider<FeignHttpMessageConverters> converters) {
        return new FeignResultDecoder(new SpringDecoder(converters));
    }
}
