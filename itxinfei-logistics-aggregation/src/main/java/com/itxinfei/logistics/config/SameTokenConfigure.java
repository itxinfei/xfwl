package com.itxinfei.logistics.config;

import com.itxinfei.logistics.common.interceptor.SameTokenAuthInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Same-Token 入站鉴权（T-SEC-04：堵住绕过网关/BFF 直连服务端口的漏洞）。
 *
 * <p>凭证由网关 ForwardSameTokenFilter 或调用方 Feign 出站拦截器
 * （itxinfei-logistics-common SameTokenRequestInterceptor）注入；口径与 work/netty 一致，
 * 放行清单：/actuator/**、favicon/error、swagger 文档、/mock/**。</p>
 */
@Configuration
public class SameTokenConfigure implements WebMvcConfigurer {

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new SameTokenAuthInterceptor())
                .addPathPatterns("/**")
                .excludePathPatterns("/actuator/**", "/favicon.ico", "/error",
                        "/swagger-ui/**", "/v3/api-docs/**", "/webjars/**", "/mock/**");
    }
}
