package com.itxinfei.logistics.common.context;

import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.Map;
import java.util.concurrent.CompletableFuture;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

/**
 * {@link AsyncRequestHeaders} 单测（《65》Layer 1 · #93 修根回归）。
 *
 * <p>覆盖五件事：</p>
 * <ol>
 *   <li>无请求上下文且不处于异步任务中 → 空快照（不抛异常）；</li>
 *   <li>请求线程抓取白名单头（userid/tenantId），非白名单头不入快照，空白值被忽略；</li>
 *   <li>异步线程内可读到快照（Feign 拦截器回退路径成立的前提）；</li>
 *   <li>任务结束后 ThreadLocal 还原/清理，杜绝池化线程串租户（#93 事故面）；</li>
 *   <li>嵌套执行（异步线程内再显式携带）后恢复父级快照。</li>
 * </ol>
 *
 * <p>纯 Mockito + 真实 {@link RequestContextHolder}，不启 Spring 上下文。</p>
 */
@ExtendWith(MockitoExtension.class)
class AsyncRequestHeadersTest {

    private static final String TENANT_XINFEI = "xinfei";

    @Mock
    private HttpServletRequest request;

    @AfterEach
    void tearDown() {
        RequestContextHolder.resetRequestAttributes();
        // 池化线程残留清理：等价于"当前线程以空快照执行一次"
        AsyncRequestHeaders.runWith(Map.of(), () -> null);
    }

    @Test
    void testCaptureWithoutRequestContextReturnsEmpty() {
        RequestContextHolder.resetRequestAttributes();
        Map<String, String> snapshot = AsyncRequestHeaders.capture();
        assertTrue(snapshot.isEmpty(), "无请求上下文时应返回空快照");
    }

    @Test
    void testCaptureTakesWhitelistedHeaders() {
        when(request.getHeader("userid")).thenReturn("1001");
        when(request.getHeader("tenantId")).thenReturn(TENANT_XINFEI);
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(request));

        Map<String, String> snapshot = AsyncRequestHeaders.capture();

        assertEquals("1001", snapshot.get("userid"));
        assertEquals(TENANT_XINFEI, snapshot.get("tenantId"));
        assertEquals(2, snapshot.size(), "快照只应包含白名单中的 userid/tenantId");
    }

    @Test
    void testCaptureIgnoresBlankHeaderValue() {
        when(request.getHeader("userid")).thenReturn("1001");
        when(request.getHeader("tenantId")).thenReturn("   ");
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(request));

        Map<String, String> snapshot = AsyncRequestHeaders.capture();

        assertNull(snapshot.get("tenantId"), "空白值视为缺失");
        assertEquals(1, snapshot.size());
    }

    @Test
    void testSupplyAsyncPropagatesSnapshotToWorker() {
        when(request.getHeader("userid")).thenReturn("1001");
        when(request.getHeader("tenantId")).thenReturn(TENANT_XINFEI);
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(request));

        CompletableFuture<String> future = AsyncRequestHeaders.supplyAsync(
                () -> AsyncRequestHeaders.get("tenantId"));
        assertEquals(TENANT_XINFEI, future.join(), "异步线程内必须能读到租户头");

        CompletableFuture<String> userIdFuture = AsyncRequestHeaders.supplyAsync(
                () -> AsyncRequestHeaders.get("userid"));
        assertEquals("1001", userIdFuture.join());
    }

    @Test
    void testRunWithRestoresAndCleansThreadLocal() {
        Map<String, String> snapshot = Map.of("userid", "1001", "tenantId", TENANT_XINFEI);

        String seen = AsyncRequestHeaders.runWith(snapshot,
                () -> AsyncRequestHeaders.get("tenantId"));
        assertEquals(TENANT_XINFEI, seen);
        assertNull(AsyncRequestHeaders.get("tenantId"),
                "runWith 结束后必须清理 ThreadLocal，否则池化线程会带着上一个请求的租户");
    }

    @Test
    void testNestedRunWithRestoresParentSnapshot() {
        Map<String, String> parent = Map.of("userid", "1001", "tenantId", "tenant-a");
        Map<String, String> child = Map.of("userid", "2002", "tenantId", "tenant-b");

        AsyncRequestHeaders.runWith(parent, () -> {
            assertEquals("tenant-a", AsyncRequestHeaders.get("tenantId"));
            AsyncRequestHeaders.runWith(child, () -> {
                assertEquals("tenant-b", AsyncRequestHeaders.get("tenantId"), "内层生效");
                return null;
            });
            assertEquals("tenant-a", AsyncRequestHeaders.get("tenantId"),
                    "内层结束后必须恢复父级快照，不能串成 child");
            return null;
        });

        assertNull(AsyncRequestHeaders.get("tenantId"));
    }

    @Test
    void testCaptureInWorkerFallsBackToInheritedSnapshot() {
        // 模拟"已经在异步线程里再调用 capture()"：无请求上下文时应继承当前快照
        Map<String, String> parent = Map.of("tenantId", "tenant-a");
        Map<String, String> inherited = AsyncRequestHeaders.runWith(parent,
                () -> {
                    RequestContextHolder.resetRequestAttributes();
                    return AsyncRequestHeaders.capture();
                });
        assertEquals("tenant-a", inherited.get("tenantId"),
                "异步线程内 capture() 应回退继承父级快照");
    }
}
