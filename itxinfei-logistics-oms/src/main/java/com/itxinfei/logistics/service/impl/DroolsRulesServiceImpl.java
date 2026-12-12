package com.itxinfei.logistics.service.impl;

import com.itxinfei.logistics.entity.fact.AddressRule;
import com.itxinfei.logistics.service.DroolsRulesService;

import java.math.BigDecimal;
import java.math.RoundingMode;

import lombok.extern.slf4j.Slf4j;

@Slf4j
public class DroolsRulesServiceImpl implements DroolsRulesService {
    /**
     * 根据条件计算订单价格
     * @param addressRule
     * @return
     */
    public String calcFee(AddressRule addressRule) {
        //货物总重量
        // 用 BigDecimal.valueOf(double)：它走 Double.toString，保留“用户看到的十进制值”；
        // 直接 new BigDecimal(double) 会把 6.1 展开成 6.09999…，运费输出一长串小数。
        BigDecimal totalWeight = BigDecimal.valueOf(addressRule.getTotalWeight());
        //首重
        BigDecimal firstWeight = BigDecimal.valueOf(addressRule.getFirstWeight());
        //首重价格
        BigDecimal firstFee = BigDecimal.valueOf(addressRule.getFirstFee());
        //续重价格
        BigDecimal continuedFee = BigDecimal.valueOf(addressRule.getContinuedFee());

        //超过首重部分重量=总重量-首重
        BigDecimal lost = totalWeight.subtract(firstWeight);//3.5
        //只保留整数部分
        lost = lost.setScale(0, RoundingMode.DOWN);
        // stripTrailingZeros：整数价格输出 "44" 而不是 "44.0"；toPlainString 避免科学计数法
        return continuedFee.multiply(lost).add(firstFee)
                .stripTrailingZeros().toPlainString();
    }

    public static void main(String[] args) {
        AddressRule addressRule = new AddressRule();
        addressRule.setTotalWeight(5.3);
        addressRule.setFirstWeight(1);
        addressRule.setFirstFee(20);
        addressRule.setContinuedFee(6);
        String s = new DroolsRulesServiceImpl().calcFee(addressRule);
        log.debug(s);
    }
}
