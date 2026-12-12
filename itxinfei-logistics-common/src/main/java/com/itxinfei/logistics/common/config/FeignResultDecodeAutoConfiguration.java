package com.itxinfei.logistics.common.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.itxinfei.logistics.common.feign.FeignResultDecoder;
import org.springframework.beans.factory.ObjectProvider;
import feign.codec.Decoder;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;

/**
 * 统一 Feign 结果解码自动装配：仅当类路径存在 feign 与 Jackson 时生效。
 *
 * <p>把下游 {@code Result} 壳（含 code/msg/data）拆包为 Feign 接口声明的裸类型；
 * code != 0 时抛 {@link com.itxinfei.logistics.common.feign.FeignResultException}，
 * 避免失败响应被静默反序列化成全字段 null 对象。</p>
 *
 * <p>注册为 {@code @Primary} 的 Decoder 供所有 Feign 客户端注入；未使用 Feign 的服务
 * 因 {@link ConditionalOnClass} 不成立而整体跳过装配。</p>
 */
@AutoConfiguration
@ConditionalOnClass(Decoder.class)
public class FeignResultDecodeAutoConfiguration {

    @Bean
    @org.springframework.context.annotation.Primary
    @ConditionalOnMissingBean(FeignResultDecoder.class)
    public FeignResultDecoder feignResultDecoder(ObjectProvider<ObjectMapper> objectMapperProvider) {
        return new FeignResultDecoder(objectMapperProvider);
    }
}
