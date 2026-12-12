package com.itxinfei.logistics.rules;

import com.itxinfei.logistics.entity.fact.AddressRule;
import com.itxinfei.logistics.service.impl.DroolsRulesServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * {@link DroolsRulesServiceImpl#calcFee} 单测（《65》Layer 1 · 计费核心算术）。
 *
 * <p>计价口径由两条规则共同决定：DRL 负责选档（首重价/续重单价），本方法负责
 * 「续重 = (总重 − 首重) 向下取整 × 续重单价 + 首重价」。这里把取整方向与
 * 小数价格的计算精度一起钉住——后者历史上用 {@code new BigDecimal(double)}
 * 会把 6.1 展开成 6.0999999999999996447…，运费直接输出一长串小数。</p>
 */
class DroolsRulesServiceImplTest {

    private final DroolsRulesServiceImpl service = new DroolsRulesServiceImpl();

    private static AddressRule rule(double totalWeight, double firstWeight,
                                    double firstFee, double continuedFee) {
        AddressRule r = new AddressRule();
        r.setTotalWeight(totalWeight);
        r.setFirstWeight(firstWeight);
        r.setFirstFee(firstFee);
        r.setContinuedFee(continuedFee);
        return r;
    }

    @Test
    @DisplayName("整数公斤：首重价 + 续重单价 × 整公斤数")
    void testIntegerKilograms() {
        assertEquals("44", service.calcFee(rule(5.0, 1.0, 20.0, 6.0)), "5kg：20 + 4×6");
        assertEquals("20", service.calcFee(rule(1.0, 1.0, 20.0, 6.0)), "恰为首重：只有首重价");
    }

    @Test
    @DisplayName("零头重量不计费：续重公斤数向下取整")
    void testFractionalWeightIsRoundedDown() {
        // 2.9kg 与 2.0kg 同价：1.9 与 1.0 都向下取整为 1
        assertEquals("26", service.calcFee(rule(2.9, 1.0, 20.0, 6.0)));
        assertEquals("26", service.calcFee(rule(2.0, 1.0, 20.0, 6.0)));
        // 3.999kg 仍未满第 3 个续重公斤
        assertEquals("32", service.calcFee(rule(3.999, 1.0, 20.0, 6.0)));
        assertEquals(service.calcFee(rule(2.9, 1.0, 20.0, 6.0)),
                service.calcFee(rule(2.0, 1.0, 20.0, 6.0)), "同区间的零头不应产生差价");
    }

    @Test
    @DisplayName("不足首重的零头：续重为 0，只收首重价")
    void testBelowFirstWeight() {
        assertEquals("20", service.calcFee(rule(0.5, 1.0, 20.0, 6.0)));
        assertEquals("20", service.calcFee(rule(0.999, 1.0, 20.0, 6.0)));
    }

    @Test
    @DisplayName("小数价格必须精确：不得出现二进制浮点展开的长小数")
    void testDecimalPricePrecision() {
        // 3.5kg：续重 2.5 → 向下取整 2；2 × 6.1 + 20.5 = 32.7
        assertEquals("32.7", service.calcFee(rule(3.5, 1.0, 20.5, 6.1)));
        // 1.5kg：续重 0.5 → 0；仅首重价
        assertEquals("20.5", service.calcFee(rule(1.5, 1.0, 20.5, 6.1)));
        // 7.25kg：续重 6.25 → 6；6 × 0.1 + 20 = 20.6
        assertEquals("20.6", service.calcFee(rule(7.25, 1.0, 20.0, 0.1)));
    }

    @Test
    @DisplayName("自定义首重：首重重量与首重价均可配置")
    void testCustomizableFirstWeight() {
        assertEquals("15", service.calcFee(rule(3.0, 2.0, 10.0, 5.0)), "3kg：首重 2kg=10，续重 1kg×5 → 15");
        assertEquals("25", service.calcFee(rule(5.5, 2.0, 10.0, 5.0)), "5.5kg：续重 3.5→3，10+15");
    }
}
