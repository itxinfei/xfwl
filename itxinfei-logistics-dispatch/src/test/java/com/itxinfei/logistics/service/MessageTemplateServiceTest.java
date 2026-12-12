package com.itxinfei.logistics.service;

import com.itxinfei.logistics.DTO.OrderDTO;
import com.itxinfei.logistics.entity.MessageTemplate;
import com.itxinfei.logistics.mapper.MessageTemplateMapper;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/**
 * 消息模板服务单元测试（P2-2）。
 *
 * <p>覆盖后台可配文案的三条关键口径：占位替换、变量缺失不把 ${x} 发给客户、
 * 模板缺失/停用时回落内置文案（宁可发默认文案，也不能漏发）。</p>
 */
public class MessageTemplateServiceTest {

    private MessageTemplateService serviceWith(MessageTemplateMapper mapper) throws Exception {
        MessageTemplateService service = new MessageTemplateService();
        Field field = MessageTemplateService.class.getDeclaredField("messageTemplateMapper");
        field.setAccessible(true);
        field.set(service, mapper);
        return service;
    }

    private MessageTemplate tpl(String code, String content) {
        MessageTemplate t = new MessageTemplate();
        t.setTplCode(code);
        t.setContent(content);
        t.setStatus(1);
        return t;
    }

    @Test
    public void substituteReplacesAllPlaceholders() {
        MessageTemplateService service = new MessageTemplateService();
        String out = service.substitute(
                "您的快件（${orderNo}）已发车，预计${ eta }送达。",
                Map.of("orderNo", "XFY001", "eta", "12-11 18:00"));
        assertEquals("您的快件（XFY001）已发车，预计12-11 18:00送达。", out);
    }

    @Test
    public void substituteBlankVarAsEmptyAndKeepsDollarSafe() {
        MessageTemplateService service = new MessageTemplateService();
        // 缺失变量按空串处理，不能把 ${reason} 原样发给客户
        assertEquals("延误原因：。", service.substitute("延误原因：${reason}。", Map.of()));
        // 变量值里带 $ 与反斜杠也不能被当成正则分组
        assertEquals("价格 $1 \\ 元", service.substitute("价格 ${p} 元", Map.of("p", "$1 \\")));
    }

    @Test
    public void renderReturnsNullWhenTemplateMissing() throws Exception {
        MessageTemplateMapper mapper = mock(MessageTemplateMapper.class);
        when(mapper.selectList(any())).thenReturn(List.of());
        MessageTemplateService service = serviceWith(mapper);

        assertNull(service.render("order.signed", Map.of()));
        assertEquals("内置文案", service.renderOrDefault("order.signed", Map.of(), "内置文案"));
    }

    @Test
    public void renderUsesConfiguredContent() throws Exception {
        MessageTemplateMapper mapper = mock(MessageTemplateMapper.class);
        when(mapper.selectList(any())).thenReturn(List.of(
                tpl("order.signed", "您的快件（${orderNo}）已签收，感谢使用心飞物流。")));
        MessageTemplateService service = serviceWith(mapper);

        assertEquals("您的快件（XFY002）已签收，感谢使用心飞物流。",
                service.renderOrDefault("order.signed", Map.of("orderNo", "XFY002"), "内置文案"));
    }

    @Test
    public void buildOrderVarsMapsOrderFields() {
        MessageTemplateService service = new MessageTemplateService();
        OrderDTO order = new OrderDTO();
        order.setId("XFY003");
        order.setReceiverName("张三");
        order.setSenderName("李四");
        order.setEstimatedArrivalTime(LocalDateTime.of(2026, 12, 11, 18, 0));

        Map<String, String> vars = service.buildOrderVars(order);
        assertEquals("XFY003", vars.get("orderNo"));
        assertEquals("张三", vars.get("receiverName"));
        assertEquals("李四", vars.get("senderName"));
        assertEquals("12-11 18:00", vars.get("eta"));
        // 空订单不能炸，变量表为空即可
        assertEquals(0, service.buildOrderVars(null).size());
    }
}