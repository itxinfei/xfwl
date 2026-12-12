package com.itxinfei.logistics.common.feign;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.json.JsonMapper;
import com.itxinfei.logistics.common.utils.Result;
import feign.FeignException;
import feign.Response;
import feign.codec.Decoder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpInputMessage;
import org.springframework.http.MediaType;
import org.springframework.http.converter.GenericHttpMessageConverter;
import org.springframework.http.converter.HttpMessageConverter;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

/**
 * 统一 Feign 响应解码器：把下游的 {@code Result} 壳拆包成声明类型，失败时抛出 {@link FeignResultException}。
 *
 * <p>背景：项目各业务服务（work/oms/base/...）正常返回裸 DTO，但抛异常时由 GlobalExceptionHandler
 * 统一返回 {@code {code,msg,data}}。若 Feign 接口声明的是裸 DTO，Jackson 会把 {@code code/msg/data}
 * 当未知字段忽略，得到「全字段 null 对象」，调用方无法感知失败（历史实测：管理端编辑运输任务失败仍对外
 * 返回 {@code code=0 success}）。</p>
 *
 * <p>实现要点：仅用内置 {@link JsonMapper} 判断响应结构（是否 Result 壳、截取 data 节点）；真正的反序列化
 * 复用容器提供的 {@link HttpMessageConverters}（含各服务定制契约，如 web-courier 的 null→''、Long→String、
 * 日期/枚举格式），避免依赖单个服务是否暴露 ObjectMapper / FeignHttpMessageConverters 之类的内部 Bean。</p>
 *
 * <p>介入条件（保守，避免误伤）：仅当 Content-Type 含 json、响应体顶层为对象、且同时含 {@code code}
 * 与 {@code msg} 字段时才按 Result 壳处理；其余情况（文件流、Excel、普通业务对象、网关错误页）
 * 原样解码，行为不变。</p>
 */
@Slf4j
public class FeignResultDecoder implements Decoder {

    private static final String CONTENT_TYPE_HEADER = "Content-Type";

    /**
     * 仅用于结构判断（是否 Result 壳、截取 data），不参与业务字段反序列化。
     */
    private static final JsonMapper STRUCT_MAPPER = JsonMapper.builder().build();

    private final List<HttpMessageConverter<?>> converters;

    public FeignResultDecoder(List<HttpMessageConverter<?>> converters) {
        this.converters = converters == null ? Collections.emptyList() : converters;
    }

    @Override
    public Object decode(Response response, Type type) throws IOException, FeignException {
        if (response.body() == null || !isJson(response)) {
            return plainDecode(response, null, type);
        }
        byte[] bytes = readAll(response);
        JsonNode root;
        try {
            root = STRUCT_MAPPER.readTree(bytes);
        } catch (IOException e) {
            log.debug("Feign 响应体解析为 JSON 失败，原样解码：url={}", response.request().url(), e);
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
            return plainDecode(response, bytes, type);
        }
        return plainDecode(response, STRUCT_MAPPER.writeValueAsBytes(data), type);
    }

    /**
     * 解码：优先使用容器中的 HttpMessageConverter（保留各服务定制契约），找不到可用转换器时回落内置 mapper。
     */
    private Object plainDecode(Response response, byte[] cached, Type type) throws IOException {
        byte[] bytes = cached != null ? cached : readAll(response);
        if (type == byte[].class) {
            return bytes;
        }
        if (type == String.class) {
            return bytes == null ? null : new String(bytes, StandardCharsets.UTF_8);
        }
        if (type == Response.class) {
            return response;
        }
        if (type == void.class || type == Void.class) {
            return null;
        }
        if (bytes == null || bytes.length == 0) {
            return null;
        }
        MediaType mediaType = mediaTypeOf(response);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(mediaType);
        for (HttpMessageConverter<?> converter : converters) {
            try {
                if (converter instanceof GenericHttpMessageConverter<?> generic) {
                    if (generic.canRead(type, null, mediaType)) {
                        return generic.read(type, null, new SimpleHttpInputMessage(bytes, headers));
                    }
                } else if (type instanceof Class<?> clazz && converter.canRead(clazz, mediaType)) {
                    @SuppressWarnings("unchecked")
                    HttpMessageConverter<Object> target = (HttpMessageConverter<Object>) converter;
                    return target.read(clazz, new SimpleHttpInputMessage(bytes, headers));
                }
            } catch (IOException | org.springframework.http.converter.HttpMessageNotReadableException e) {
                // 该转换器不适配/读取失败，继续尝试下一个
                log.debug("Feign 解码尝试失败，继续下一个转换器：converter={}, type={}, cause={}",
                        converter.getClass().getSimpleName(), type, e.getMessage());
            }
        }
        return STRUCT_MAPPER.readValue(bytes, STRUCT_MAPPER.constructType(type));
    }

    private MediaType mediaTypeOf(Response response) {
        for (String value : response.headers().getOrDefault(CONTENT_TYPE_HEADER, Collections.emptyList())) {
            if (value != null && !value.isBlank()) {
                try {
                    return MediaType.parseMediaType(value);
                } catch (Exception ignored) {
                    return MediaType.APPLICATION_JSON;
                }
            }
        }
        return MediaType.APPLICATION_JSON;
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
        try (InputStream in = response.body().asInputStream()) {
            return feign.Util.toByteArray(in);
        }
    }

    /**
     * 最小 HttpInputMessage 实现：让 HttpMessageConverter 能读字节体与 Content-Type。
     */
    private static final class SimpleHttpInputMessage implements HttpInputMessage {

        private final byte[] body;

        private final HttpHeaders headers;

        private SimpleHttpInputMessage(byte[] body, HttpHeaders headers) {
            this.body = body;
            this.headers = headers;
        }

        @Override
        public InputStream getBody() {
            return new ByteArrayInputStream(body);
        }

        @Override
        public HttpHeaders getHeaders() {
            return headers;
        }
    }
}
