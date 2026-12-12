package com.itxinfei.logistics.common.feign;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.ObjectProvider;
import com.itxinfei.logistics.common.utils.Result;
import feign.FeignException;
import feign.Response;
import feign.codec.Decoder;
import lombok.extern.slf4j.Slf4j;

import java.io.IOException;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Locale;

/**
 * 统一 Feign 响应解码器：把下游的 {@code Result} 壳拆包成声明类型，失败时抛出 {@link FeignResultException}。
 *
 * <p>背景：项目各业务服务（work/oms/base/...）正常返回裸 DTO，但抛异常时由 GlobalExceptionHandler
 * 统一返回 {@code {code,msg,data}}。若 Feign 接口声明的是裸 DTO，Jackson 会把 {@code code/msg/data}
 * 当未知字段忽略，得到「全字段 null 对象」，调用方无法感知失败（历史实测：管理端编辑运输任务失败仍对外
 * 返回 {@code code=0 success}）。</p>
 *
 * <p>介入条件（保守，避免误伤）：仅当 Content-Type 含 json、响应体顶层为对象、且同时含 {@code code}
 * 与 {@code msg} 字段时才按 Result 壳处理；其余情况（文件流、Excel、普通业务对象、网关错误页）
 * 一律按原字节走通用反序列化，行为不变。</p>
 */
@Slf4j
public class FeignResultDecoder implements Decoder {

    private static final String CONTENT_TYPE_HEADER = "Content-Type";

    /**
     * 延迟获取 ObjectMapper：Feign 客户端在容器刷新早期即需 Decoder，此时 Boot 的
     * JacksonAutoConfiguration 可能尚未就绪，直接注入会导致 BeanCreationException。
     */
    private final ObjectProvider<ObjectMapper> objectMapperProvider;

    public FeignResultDecoder(ObjectProvider<ObjectMapper> objectMapperProvider) {
        this.objectMapperProvider = objectMapperProvider;
    }

    private ObjectMapper objectMapper() {
        ObjectMapper mapper = objectMapperProvider == null ? null : objectMapperProvider.getIfAvailable();
        if (mapper == null) {
            throw new IllegalStateException("未找到 ObjectMapper，无法解码 Feign 响应");
        }
        return mapper;
    }

    @Override
    public Object decode(Response response, Type type) throws IOException, FeignException {
        if (response.body() == null) {
            return plainDecode(response, null, type);
        }
        if (!isJson(response)) {
            return plainDecode(response, null, type);
        }
        byte[] bytes = toByteArray(response);
        JsonNode root;
        try {
            root = objectMapper().readTree(bytes);
        } catch (IOException e) {
            // 非标准 JSON：保持默认行为，避免自定义解析引入额外故障
            log.debug("Feign 响应体解析为 JSON 失败，回落通用解码：url={}", response.request().url(), e);
            return plainDecode(response, bytes, type);
        }
        if (root == null || !root.isObject() || !root.has("code") || !root.has("msg")) {
            return plainDecode(response, bytes, type);
        }
        int code = root.path("code").asInt(0);
        if (code != 0) {
            String msg = root.path("msg").asText("远程服务调用失败");
            log.warn("Feign 调用失败被显式暴露：url={}, code={}, msg={}", response.request().url(), code, msg);
            throw new FeignResultException(code, msg);
        }
        JsonNode data = root.get("data");
        if (data == null || data.isNull() || isDeclaredResultType(type)) {
            // 无 data 的成功响应（如 void）或声明类型本身就是 Result：按原结构解码
            return plainDecode(response, bytes, type);
        }
        return plainDecode(response, objectMapper().writeValueAsBytes(data), type);
    }

    /**
     * 通用解码：按目标类型直接反序列化，不经过 Spring 的 HttpMessageConverter（保持与项目 Boot
     * 配置一致的 Jackson 行为；字符串/字节流/void/Response 单独处理）。
     */
    private Object plainDecode(Response response, byte[] cached, Type type) throws IOException {
        if (type == String.class) {
            byte[] bytes = cached != null ? cached : readAll(response);
            return bytes == null ? null : new String(bytes, StandardCharsets.UTF_8);
        }
        if (type == byte[].class) {
            byte[] bytes = cached != null ? cached : readAll(response);
            return bytes;
        }
        if (type == Response.class) {
            return response;
        }
        if (type == void.class || type == Void.class) {
            return null;
        }
        byte[] bytes = cached != null ? cached : readAll(response);
        if (bytes == null || bytes.length == 0) {
            return null;
        }
        return objectMapper().readValue(bytes, objectMapper().constructType(type));
    }

    private boolean isJson(Response response) {
        for (String value : response.headers().getOrDefault(CONTENT_TYPE_HEADER, Collections.emptyList())) {
            if (value != null && value.toLowerCase(Locale.ROOT).contains("json")) {
                return true;
            }
        }
        return false;
    }

    private boolean isDeclaredResultType(Type type) {
        if (type instanceof Class) {
            return Result.class.isAssignableFrom((Class<?>) type);
        }
        if (type instanceof ParameterizedType && ((ParameterizedType) type).getRawType() instanceof Class) {
            return Result.class.isAssignableFrom((Class<?>) ((ParameterizedType) type).getRawType());
        }
        return false;
    }

    private static byte[] readAll(Response response) throws IOException {
        if (response.body() == null) {
            return null;
        }
        try (java.io.InputStream in = response.body().asInputStream()) {
            return feign.Util.toByteArray(in);
        }
    }

    private static byte[] toByteArray(Response response) throws IOException {
        return readAll(response);
    }
}
