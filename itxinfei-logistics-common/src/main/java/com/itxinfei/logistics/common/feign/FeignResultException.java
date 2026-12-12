package com.itxinfei.logistics.common.feign;

/**
 * 下游服务返回失败响应（{@code Result} 壳且 code != 0）时抛出。
 *
 * <p>用于替代「Feign 声明裸 DTO、下游失败返回 {@code {code,msg,data}} 被静默反序列化成全字段 null 对象」
 * 的吞错行为（历史实测：work 校验失败 → 管理端对外仍返回 {@code code=0 success}）。</p>
 *
 * <p>注意：若该 Feign 客户端声明了 {@code fallback}，本异常会被熔断降级逻辑捕获并转为降级返回值
 * （通常为 null），因此调用方仍需对远程结果判空，两者配合才能完整暴露失败。</p>
 */
public class FeignResultException extends RuntimeException {

    private final Integer code;

    public FeignResultException(Integer code, String message) {
        super(message);
        this.code = code;
    }

    public Integer getCode() {
        return code;
    }
}
