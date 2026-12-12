package com.itxinfei.logistics.loadplan;

import com.itxinfei.logistics.common.loadplan.engine.LoadCapacityCalculator;
import com.itxinfei.logistics.common.loadplan.engine.LoadPlanEngine;
import com.itxinfei.logistics.common.loadplan.model.LoadCargoItem;
import com.itxinfei.logistics.common.loadplan.model.LoadPlanIssueType;
import com.itxinfei.logistics.common.loadplan.model.LoadPlanResult;
import com.itxinfei.logistics.common.loadplan.model.LoadPlanRuleConfig;
import com.itxinfei.logistics.common.loadplan.model.LoadVehicleCandidate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * 配载规则引擎单元测试（《77》§11.1 十例）
 *
 * <p>纯 POJO 输入输出，不依赖 Spring / 数据库。</p>
 */
public class LoadPlanEngineTest {

    private static final LocalDateTime NOW = LocalDateTime.of(2026, 11, 26, 12, 0);
    private static final LocalDateTime DEPARTURE = NOW.plusHours(2);

    private LoadPlanEngine engine;
    private LoadPlanRuleConfig config;

    @BeforeEach
    public void setUp() {
        engine = new LoadPlanEngine();
        config = LoadPlanRuleConfig.defaults();
    }

    // ==================== 用例 1：单票边界（安全系数内可装、恰超不可装）====================

    @Test
    public void testSingleOrderExactlyAtSafeLimitRejected() {
        // 车 1000kg/5m³，货 1000kg/5m³：有效容量 980/4.25，必拒
        LoadCargoItem item = item("A", 1, bd("1000"), bd("5"));
        LoadVehicleCandidate truck = truck(1L, bd("1000"), bd("5"));

        LoadPlanResult result = engine.solve(List.of(item), List.of(truck), config, NOW);

        assertFalse(result.isFeasible());
        assertEquals(1, result.getUnassignedCount());
        assertTrue(hasIssue(result, LoadPlanIssueType.OVERSIZE_SINGLE_ORDER));
    }

    @Test
    public void testSingleOrderWithinSafeLimitAccepted() {
        // 900kg/4m³ 对 1000/5 的车：有效 980/4.25，可装
        LoadCargoItem item = item("A", 1, bd("900"), bd("4"));
        LoadVehicleCandidate truck = truck(1L, bd("1000"), bd("5"));

        LoadPlanResult result = engine.solve(List.of(item), List.of(truck), config, NOW);

        assertTrue(result.isFeasible(), () -> "issues=" + result.getIssues());
        assertEquals(1, result.getBins().size());
        assertEquals(1L, result.getBins().get(0).getVehicle().getTruckId());
    }

    // ==================== 用例 2：优先选容量匹配的小车 ====================

    @Test
    public void testPreferSmallerMatchedTruck() {
        LoadCargoItem item = item("A", 1, bd("500"), bd("3"));
        LoadVehicleCandidate small = truck(1L, bd("1000"), bd("6"));
        LoadVehicleCandidate big = truck(2L, bd("3000"), bd("18"));

        LoadPlanResult result = engine.solve(List.of(item), List.of(small, big), config, NOW);

        assertTrue(result.isFeasible(), () -> "issues=" + result.getIssues());
        assertEquals(1, result.getBins().size());
        assertEquals(1L, result.getBins().get(0).getVehicle().getTruckId(), "应选容量匹配的小车");
    }

    // ==================== 用例 3：单票超容 ====================

    @Test
    public void testOversizeSingleOrderReported() {
        LoadCargoItem item = item("A", 1, bd("5000"), bd("3"));
        LoadVehicleCandidate small = truck(1L, bd("1000"), bd("6"));

        LoadPlanResult result = engine.solve(List.of(item), List.of(small), config, NOW);

        assertFalse(result.isFeasible());
        assertTrue(hasIssue(result, LoadPlanIssueType.OVERSIZE_SINGLE_ORDER));
    }

    // ==================== 用例 4：多票拆两车，车辆不重复 ====================

    @Test
    public void testSplitIntoTwoBinsWithoutTruckReuse() {
        // 每票都超过单车容量的一半，两车各装一票
        List<LoadCargoItem> items = List.of(
                item("A", 1, bd("900"), bd("4")),
                item("B", 1, bd("900"), bd("4")));
        LoadVehicleCandidate t1 = truck(1L, bd("1000"), bd("5"));
        LoadVehicleCandidate t2 = truck(2L, bd("1000"), bd("5"));

        LoadPlanResult result = engine.solve(items, List.of(t1, t2), config, NOW);

        assertTrue(result.isFeasible(), () -> "issues=" + result.getIssues());
        assertEquals(2, result.getBins().size());
        long distinctTrucks = result.getBins().stream()
                .map(b -> b.getVehicle().getTruckId())
                .distinct().count();
        assertEquals(2, distinctTrucks, "同一批次内车辆不得重复占用");
    }

    @Test
    public void testInsufficientTrucksReportsNoFeasibleVehicle() {
        // 两票都需要车，但只有一辆可用：第二票报 NO_FEASIBLE_VEHICLE
        List<LoadCargoItem> items = List.of(
                item("A", 1, bd("900"), bd("4")),
                item("B", 1, bd("900"), bd("4")));
        LoadVehicleCandidate only = truck(1L, bd("1000"), bd("5"));

        LoadPlanResult result = engine.solve(items, List.of(only), config, NOW);

        assertFalse(result.isFeasible());
        assertEquals(1, result.getUnassignedCount());
        assertTrue(hasIssue(result, LoadPlanIssueType.NO_FEASIBLE_VEHICLE));
    }

    // ==================== 用例 5：货量缺失 ====================

    @Test
    public void testMissingMeasureReportedAndSkipped() {
        LoadCargoItem noWeight = LoadCargoItem.builder()
                .orderId("A").quantity(1).volume(bd("1")).build();
        LoadCargoItem noVolume = LoadCargoItem.builder()
                .orderId("B").quantity(1).weight(bd("100")).build();
        LoadCargoItem ok = item("C", 1, bd("100"), bd("1"));
        LoadVehicleCandidate truck = truck(1L, bd("1000"), bd("5"));

        LoadPlanResult result = engine.solve(
                new ArrayList<>(List.of(noWeight, noVolume, ok)), List.of(truck), config, NOW);

        assertFalse(result.isFeasible(), "存在未分配订单即整体不可行");
        assertTrue(hasIssue(result, LoadPlanIssueType.MISSING_CARGO_MEASURE));
        assertEquals(1, result.getBins().size(), "完整货量的订单仍应正常配载");
        assertEquals("C", result.getBins().get(0).getOrders().get(0).getOrderId());
    }

    // ==================== 用例 6：离线车辆不进方案 ====================

    @Test
    public void testOfflineTruckExcluded() {
        LoadCargoItem item = item("A", 1, bd("100"), bd("1"));
        LoadVehicleCandidate offline = truck(1L, bd("1000"), bd("5"));
        offline.setOnlineStatus(0);

        LoadPlanResult result = engine.solve(List.of(item), List.of(offline), config, NOW);

        assertFalse(result.isFeasible());
        assertTrue(hasIssue(result, LoadPlanIssueType.OFFLINE_TRUCK));
        assertTrue(result.getBins().isEmpty(), "离线车不得进入任何方案");
    }

    // ==================== 用例 7：批次内预留不重复占车（occupied 标记）====================

    @Test
    public void testOccupiedTruckExcluded() {
        LoadCargoItem item = item("A", 1, bd("100"), bd("1"));
        LoadVehicleCandidate occupied = truck(1L, bd("1000"), bd("5"));
        occupied.setOccupied(true);

        LoadPlanResult result = engine.solve(List.of(item), List.of(occupied), config, NOW);

        assertTrue(hasIssue(result, LoadPlanIssueType.TRUCK_OCCUPIED));
        assertTrue(result.getBins().isEmpty());
    }

    // ==================== 用例 8：发车过早 ====================

    @Test
    public void testDepartureTooSoonExcluded() {
        LoadCargoItem item = item("A", 1, bd("100"), bd("1"));
        LoadVehicleCandidate soon = truck(1L, bd("1000"), bd("5"));
        soon.setDepartureTime(NOW.plusMinutes(10));

        LoadPlanResult result = engine.solve(List.of(item), List.of(soon), config, NOW);

        assertTrue(hasIssue(result, LoadPlanIssueType.DEPARTURE_TOO_SOON));
        assertTrue(result.getBins().isEmpty());
    }

    // ==================== 用例 9：装载状态分档 ====================

    @Test
    public void testLoadingStatusThresholds() {
        assertEquals(1, LoadCapacityCalculator.resolveLoadingStatus(bd("0"), 90));
        assertEquals(2, LoadCapacityCalculator.resolveLoadingStatus(bd("30"), 90));
        assertEquals(2, LoadCapacityCalculator.resolveLoadingStatus(bd("89.99"), 90));
        assertEquals(3, LoadCapacityCalculator.resolveLoadingStatus(bd("90"), 90));
        assertEquals(3, LoadCapacityCalculator.resolveLoadingStatus(bd("100"), 90));
    }

    @Test
    public void testUtilizationCalculatedOnRawCapacity() {
        // 车 1000/5，货 600/3：利用率 60%/60%，半载；展示利用率按原始准载值而非折算值
        LoadCargoItem item = item("A", 1, bd("600"), bd("3"));
        LoadVehicleCandidate truck = truck(1L, bd("1000"), bd("5"));

        LoadPlanResult result = engine.solve(List.of(item), List.of(truck), config, NOW);

        LoadPlanResult plan = result;
        assertNotNull(plan.getBins().get(0));
        assertEquals(0, bd("60.00").compareTo(plan.getBins().get(0).getWeightUtilization()));
        assertEquals(0, bd("60.00").compareTo(plan.getBins().get(0).getVolumeUtilization()));
        assertEquals(2, plan.getBins().get(0).getLoadingStatus());
    }

    // ==================== 用例 10：相同输入输出稳定 ====================

    @Test
    public void testDeterministicOutput() {
        List<LoadCargoItem> items = List.of(
                item("A", 2, bd("400"), bd("2")),
                item("B", 1, bd("600"), bd("3")),
                item("C", 3, bd("300"), bd("1.5")));
        List<LoadVehicleCandidate> trucks = List.of(
                truck(1L, bd("1000"), bd("5")),
                truck(2L, bd("1000"), bd("5")));

        LoadPlanResult first = engine.solve(items, trucks, config, NOW);
        LoadPlanResult second = engine.solve(items, trucks, config, NOW);

        assertTrue(first.isFeasible(), () -> "issues=" + first.getIssues());
        assertEquals(first.getBins().size(), second.getBins().size());
        assertEquals(first.getIssues().size(), second.getIssues().size());
        for (int i = 0; i < first.getBins().size(); i++) {
            assertEquals(first.getBins().get(i).getVehicle().getTruckId(),
                    second.getBins().get(i).getVehicle().getTruckId());
            assertEquals(first.getBins().get(i).getPlannedWeight(),
                    second.getBins().get(i).getPlannedWeight());
        }
    }

    // ==================== 辅助 ====================

    private static BigDecimal bd(String value) {
        return new BigDecimal(value);
    }

    private static boolean hasIssue(LoadPlanResult result, LoadPlanIssueType type) {
        return result.getIssues().stream().anyMatch(i -> i.getType() == type);
    }

    private static LoadCargoItem item(String orderId, int quantity, BigDecimal weight, BigDecimal volume) {
        return LoadCargoItem.builder()
                .orderId(orderId)
                .quantity(quantity)
                .weight(weight)
                .volume(volume)
                .build();
    }

    private static LoadVehicleCandidate truck(Long truckId, BigDecimal allowableLoad, BigDecimal allowableVolume) {
        return LoadVehicleCandidate.builder()
                .truckId(truckId)
                .tripsId(100L + truckId)
                .driverId(200L + truckId)
                .transportLineId(10L)
                .departureTime(DEPARTURE)
                .allowableLoad(allowableLoad)
                .allowableVolume(allowableVolume)
                .truckStatus(1)
                .onlineStatus(1)
                .driverStatus(1)
                .occupied(false)
                .build();
    }
}
