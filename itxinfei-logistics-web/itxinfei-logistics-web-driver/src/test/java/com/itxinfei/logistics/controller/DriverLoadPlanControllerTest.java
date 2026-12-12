package com.itxinfei.logistics.controller;

import com.itxinfei.logistics.DTO.LoadPlanScanDTO;
import com.itxinfei.logistics.common.context.RequestContext;
import com.itxinfei.logistics.common.utils.Result;
import com.itxinfei.logistics.feign.LoadPlanFeign;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * 司机端配载接口单测（C8《77》§8.10 / §9.2）
 *
 * <p>纯 Mockito 覆盖归属校验、BFF 侧条码解析、重复扫码前置识别与 WORK 结果透传；
 * 不依赖 Spring 容器、中间件与数据库。登录用户经 {@code userid} 请求头模拟（网关透传口径）。</p>
 */
public class DriverLoadPlanControllerTest {

    private static final String USER_ID = "42";

    private LoadPlanFeign loadPlanFeign;
    private DriverLoadPlanController controller;

    @BeforeEach
    public void setUp() {
        loadPlanFeign = mock(LoadPlanFeign.class);
        controller = new DriverLoadPlanController(loadPlanFeign);
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("userid", USER_ID);
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(request));
    }

    @AfterEach
    public void tearDown() {
        RequestContextHolder.resetRequestAttributes();
    }

    // ==================== 辅助 ====================

    /** 模拟 WORK 返回：Result 携带嵌套 data（与 WORK Controller 经 Jackson 序列化后的契约一致） */
    private static Result wrap(Object data) {
        return Result.ok().put("data", data);
    }

    private static Map<String, Object> orderRow(long transportOrderId, long loadStatus) {
        Map<String, Object> row = new HashMap<>();
        row.put("transportOrderId", transportOrderId);
        row.put("orderId", "ORD-" + transportOrderId);
        row.put("cargoBarcode", "BAR-" + transportOrderId);
        row.put("plannedQuantity", 5);
        row.put("loadedQuantity", 0);
        row.put("loadSeq", (int) transportOrderId);
        row.put("loadStatus", loadStatus);
        return row;
    }

    private static Map<String, Object> plan(long id, long driverId, List<Map<String, Object>> orders) {
        Map<String, Object> plan = new HashMap<>();
        plan.put("id", id);
        plan.put("driverId", driverId);
        plan.put("status", 3);
        plan.put("orders", orders);
        return plan;
    }

    private static LoadPlanScanDTO scanDto(String scanCode) {
        LoadPlanScanDTO dto = new LoadPlanScanDTO();
        dto.setScanCode(scanCode);
        return dto;
    }

    // ==================== task ====================

    @Test
    @DisplayName("任务未配载：data 缺失按正常态返回 data=null，不报错")
    public void task_noPlan_returnsDataNull() {
        when(loadPlanFeign.task(100L)).thenReturn(Result.ok());

        Result result = controller.task(100L);

        assertEquals(0, result.get("code"));
        assertTrue(result.containsKey("data"));
        assertNull(result.get("data"));
    }

    @Test
    @DisplayName("任务已配载但方案详情缺失：返回 400")
    public void task_detailMissing_returns400() {
        when(loadPlanFeign.task(100L)).thenReturn(wrap(Map.of("id", 9L)));
        when(loadPlanFeign.detail(9L)).thenReturn(Result.ok());

        Result result = controller.task(100L);

        assertEquals(400, result.get("code"));
    }

    @Test
    @DisplayName("查看他人方案：403，防止越权")
    public void task_otherDriver_returns403() {
        when(loadPlanFeign.task(100L)).thenReturn(wrap(Map.of("id", 1L)));
        when(loadPlanFeign.detail(1L)).thenReturn(wrap(plan(1L, 99L, new ArrayList<>())));

        Result result = controller.task(100L);

        assertEquals(403, result.get("code"));
    }

    @Test
    @DisplayName("本人方案：原样透传 WORK detail（含清单）")
    public void task_owned_passesThroughDetail() {
        Result detail = wrap(plan(1L, 42L, List.of(orderRow(10L, 0))));
        when(loadPlanFeign.task(100L)).thenReturn(wrap(Map.of("id", 1L)));
        when(loadPlanFeign.detail(1L)).thenReturn(detail);

        assertSame(detail, controller.task(100L));
    }

    // ==================== scan ====================

    @Test
    @DisplayName("扫码内容为空：400，不透传 WORK")
    public void scan_blankBody_returns400() {
        when(loadPlanFeign.detail(1L)).thenReturn(wrap(plan(1L, 42L, List.of(orderRow(10L, 0)))));

        Result result = controller.scan(1L, null);

        assertEquals(400, result.get("code"));
        verify(loadPlanFeign, never()).scan(any(), any());
    }

    @Test
    @DisplayName("条码未匹配本方案任何运单：400，不计进度")
    public void scan_unmatchedCode_returns400() {
        when(loadPlanFeign.detail(1L)).thenReturn(wrap(plan(1L, 42L, List.of(orderRow(10L, 0)))));

        Result result = controller.scan(1L, scanDto("NOT-EXIST"));

        assertEquals(400, result.get("code"));
        verify(loadPlanFeign, never()).scan(any(), any());
    }

    @Test
    @DisplayName("重复装车扫码：返回 data=false 且不调 WORK（WORK 幂等兜底）")
    public void scan_alreadyLoaded_returnsFalseWithoutWorkCall() {
        when(loadPlanFeign.detail(1L)).thenReturn(wrap(plan(1L, 42L, List.of(orderRow(10L, 1)))));

        Result result = controller.scan(1L, scanDto("ORD-10"));

        assertEquals(0, result.get("code"));
        assertEquals(false, result.get("data"));
        verify(loadPlanFeign, never()).scan(any(), any());
    }

    @Test
    @DisplayName("按货物条码匹配并提交：回填 transportOrderId、默认事件/来源，成功返回 data=true")
    public void scan_matchByBarcode_fillsTransportOrderIdAndDefaults() {
        when(loadPlanFeign.detail(1L)).thenReturn(wrap(plan(1L, 42L, List.of(orderRow(10L, 0)))));
        when(loadPlanFeign.scan(eq(1L), any())).thenReturn(Result.ok().put("data", true));

        Result result = controller.scan(1L, scanDto("BAR-10"));

        assertEquals(0, result.get("code"));
        assertEquals(true, result.get("data"));
        ArgumentCaptor<LoadPlanScanDTO> captor = ArgumentCaptor.forClass(LoadPlanScanDTO.class);
        verify(loadPlanFeign).scan(eq(1L), captor.capture());
        LoadPlanScanDTO sent = captor.getValue();
        assertEquals(10L, sent.getTransportOrderId());
        assertEquals(1, sent.getEventType());
        assertEquals("DRIVER_PDA", sent.getClientSource());
    }

    @Test
    @DisplayName("WORK 业务失败（如状态不允许）：原样透传 code/msg，不伪成功")
    public void scan_workFailure_passesThrough() {
        when(loadPlanFeign.detail(1L)).thenReturn(wrap(plan(1L, 42L, List.of(orderRow(10L, 0)))));
        when(loadPlanFeign.scan(eq(1L), any())).thenReturn(Result.error(400, "当前状态不允许装车"));

        Result result = controller.scan(1L, scanDto("ORD-10"));

        assertEquals(400, result.get("code"));
        assertEquals("当前状态不允许装车", result.get("msg"));
    }

    // ==================== seal / exception ====================

    @Test
    @DisplayName("封签越权：403")
    public void seal_otherDriver_returns403() {
        when(loadPlanFeign.detail(1L)).thenReturn(wrap(plan(1L, 99L, new ArrayList<>())));

        Result result = controller.seal(1L, null);

        assertEquals(403, result.get("code"));
        verify(loadPlanFeign, never()).seal(any(), any());
    }

    @Test
    @DisplayName("封签 WORK 失败（未全部核验）：透传失败信息")
    public void seal_workFailure_passesThrough() {
        when(loadPlanFeign.detail(1L)).thenReturn(wrap(plan(1L, 42L, new ArrayList<>())));
        when(loadPlanFeign.seal(eq(1L), any()))
                .thenReturn(Result.error(400, "还有 2 票未装车核验"));

        Result result = controller.seal(1L, null);

        assertEquals(400, result.get("code"));
        assertEquals("还有 2 票未装车核验", result.get("msg"));
    }

    @Test
    @DisplayName("异常件豁免：本人方案透传 manualConfirm，成功返回 code=0")
    public void exception_owned_passesThrough() {
        when(loadPlanFeign.detail(1L)).thenReturn(wrap(plan(1L, 42L, List.of(orderRow(10L, 2)))));
        when(loadPlanFeign.manualConfirm(eq(1L), eq(10L), any(), any())).thenReturn(Result.ok());

        Result result = controller.exception(1L, 10L, "MANUAL_EXEMPT", "包装破损");

        assertEquals(0, result.get("code"));
        assertFalse(result.containsKey("data"));
        verify(loadPlanFeign).manualConfirm(1L, 10L, "MANUAL_EXEMPT", "包装破损");
    }
}
