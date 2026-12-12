package com.itxinfei.logistics.common.exception;

/**
 * 业务校验异常
 *
 * 校验类失败统一抛此异常，由 GlobalExceptionHandler 统一转成 400 响应。
 */
public class BizException extends XfException {

    private static final long serialVersionUID = 1L;

    public BizException(String msg) {
        super(msg, 400);
    }

    public BizException(String msg, Throwable e) {
        super(msg, 400, e);
    }

    public static BizException validFail(String msg) {
        return new BizException(msg);
    }
}