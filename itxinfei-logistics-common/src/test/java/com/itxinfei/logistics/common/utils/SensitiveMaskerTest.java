package com.itxinfei.logistics.common.utils;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * 敏感信息脱敏工具单测（T-SEC-01/E2、CMP-01③/CMP-03④、R6-4）。
 *
 * <p>锁死三件事：① 日志口径（键值对/手机号/身份证/路径 token）不泄漏明文；
 * ② 展示口径（maskPhone/maskCertNo）与列表页一致；
 * ③ isMasked / isMaskedPhone 判定准确——保存链路靠它识别“未查看明文直接提交”，
 * 误判会把打码串写回库，漏判会把明文当打码跳过更新。</p>
 *
 * @author Claude Code
 * @since 2026-12-12
 */
class SensitiveMaskerTest {

    private static final String MOBILE = "13812341234";
    private static final String MOBILE_MASKED = "138****1234";
    private static final String ID_CARD = "110101199003071234";
    private static final String ID_CARD_MASKED = "110101********1234";

    // ---------- mask：日志统一脱敏 ----------

    @Test
    void mask_null_原样返回null() {
        assertNull(SensitiveMasker.mask(null));
    }

    @Test
    void mask_空串_原样返回空串() {
        assertEquals("", SensitiveMasker.mask(""));
    }

    @Test
    void mask_密码键值对_整体打码() {
        assertEquals("password=***", SensitiveMasker.mask("password=abc12345"));
        assertEquals("pwd: ***", SensitiveMasker.mask("pwd: abc12345"));
    }

    @Test
    void mask_token键_json风格_打码且保留引号() {
        assertEquals("{\"token\":\"***\"}", SensitiveMasker.mask("{\"token\":\"abc.def-ghi\"}"));
    }

    @Test
    void mask_password键_json风格_打码() {
        assertEquals("{\"password\":\"***\",\"name\":\"张三\"}",
                SensitiveMasker.mask("{\"password\":\"s3cr3t!\",\"name\":\"张三\"}"));
    }

    @Test
    void mask_验证码json引号键_打码() {
        assertEquals("{\"code\":\"***\"}", SensitiveMasker.mask("{\"code\":\"1234\"}"));
    }

    @Test
    void mask_手机号_保留前三后四() {
        assertEquals(MOBILE_MASKED, SensitiveMasker.mask(MOBILE));
    }

    @Test
    void mask_身份证号_保留前六后四() {
        assertEquals(ID_CARD_MASKED, SensitiveMasker.mask(ID_CARD));
    }

    @Test
    void mask_末位X身份证_正常打码() {
        assertEquals("110101********551X", SensitiveMasker.mask("11010119900307551X"));
    }

    @Test
    void mask_路径中online令牌_末段打码() {
        assertEquals("/online/***", SensitiveMasker.mask("/online/abcd1234efgh"));
    }

    @Test
    void mask_非敏感文本_不误伤() {
        String text = "name=张三&keyword=a";
        assertSame(text, SensitiveMasker.mask(text));
    }

    // ---------- maskPhone：展示脱敏 ----------

    @Test
    void maskPhone_null_返回null() {
        assertNull(SensitiveMasker.maskPhone(null));
    }

    @Test
    void maskPhone_空串_原样返回() {
        assertEquals("", SensitiveMasker.maskPhone(""));
    }

    @Test
    void maskPhone_正常手机号_保留前三后四() {
        assertEquals(MOBILE_MASKED, SensitiveMasker.maskPhone(MOBILE));
    }

    @Test
    void maskPhone_非手机号文本_原样返回() {
        assertEquals("hello-world", SensitiveMasker.maskPhone("hello-world"));
    }

    // ---------- maskCertNo：证件号/单号展示脱敏 ----------

    @Test
    void maskCertNo_null_保持null不转空串() {
        assertNull(SensitiveMasker.maskCertNo(null));
    }

    @Test
    void maskCertNo_空串_原样返回() {
        assertEquals("", SensitiveMasker.maskCertNo(""));
    }

    @Test
    void maskCertNo_长度不超过4_全部遮掩() {
        assertEquals("••••••••", SensitiveMasker.maskCertNo("1234"));
    }

    @Test
    void maskCertNo_长度大于4_保留后四位前置圆点() {
        assertEquals("••••••••0914", SensitiveMasker.maskCertNo("110101199003070914"));
    }

    // ---------- isMasked / isMaskedPhone：保存入参判定 ----------

    @Test
    void isMasked_含圆点占位符_为真() {
        assertTrue(SensitiveMasker.isMasked("••••••••0914"));
    }

    @Test
    void isMasked_明文证件号_为假() {
        assertFalse(SensitiveMasker.isMasked(ID_CARD));
    }

    @Test
    void isMasked_null_为假() {
        assertFalse(SensitiveMasker.isMasked(null));
    }

    @Test
    void isMaskedPhone_含星号为真() {
        assertTrue(SensitiveMasker.isMaskedPhone(MOBILE_MASKED));
    }

    @Test
    void isMaskedPhone_明文手机号为假() {
        assertFalse(SensitiveMasker.isMaskedPhone(MOBILE));
    }

    @Test
    void isMaskedPhone_null_为假() {
        assertFalse(SensitiveMasker.isMaskedPhone(null));
    }
}
