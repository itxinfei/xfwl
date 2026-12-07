package com.itxinfei.xfwl.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.itxinfei.xfwl.entity.ChargeRule;
import com.itxinfei.xfwl.mapper.ChargeRuleMapper;
import org.kie.api.KieServices;
import org.kie.api.builder.KieBuilder;
import org.kie.api.builder.KieFileSystem;
import org.kie.api.builder.KieRepository;
import org.kie.api.runtime.KieContainer;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 重新加载数据库中的规则，创建Drools相关对象
 */
@Service
public class ReloadDroolsRulesService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(ReloadDroolsRulesService.class);

    @Autowired
    private ChargeRuleMapper chargeRuleMapper;

    // 使用volatile保证可见性，使用AtomicReference保证原子性
    private volatile KieContainer kieContainer;
    private final Object reloadLock = new Object();

    /**
     * 查询系统计费规则（rule_key='tms'）。
     * 启动/调用时租户回落0，多租户插件自动补 tenant_id=0，恰好加载系统默认规则。
     *
     * @return 计费规则列表
     */
    public List<ChargeRule> loadRules() {
        QueryWrapper<ChargeRule> wrapper = new QueryWrapper<>();
        wrapper.eq("rule_key", "tms");
        return chargeRuleMapper.selectList(wrapper);
    }

    /**
     * 重新创建KieContainer对象
     */
    public void reload() {
        List<ChargeRule> ruleList = loadRules();
        // 规则表为空时 KieBuilder 不会产出任何 KieModule，newKieContainer 会抛
        // "Cannot find KieModule: org.default:artifact:1.0.0" 并中断启动。
        // 计费规则缺失属于可降级场景（仅影响自动计费），不应阻断服务启动。
        if (ruleList == null || ruleList.isEmpty()) {
            log.warn("未查到 rule_key=tms 的计费规则（oms_charge_rule 为空），跳过 Drools 容器加载，服务继续启动");
            this.kieContainer = null;
            return;
        }
        KieContainer newContainer;
        try {
            synchronized (reloadLock) {
                newContainer = this.loadContainerFromString(ruleList);
            }
        } catch (RuntimeException e) {
            // 库里规则脚本编译失败（如仍引用已改名的旧包）时 KieBuilder 产不出 KieModule。
            // 规则不可用只影响自动计价，OrderServiceImpl 已对 container==null 做降级，不应拖垮启动。
            log.error("计费规则编译失败，Drools 容器置空，服务继续启动: {}", e.getMessage());
            this.kieContainer = null;
            return;
        }
        this.kieContainer = newContainer;
        log.info("计费规则加载成功: rule_key=tms 共 {} 条，Drools 容器已就绪", ruleList.size());
    }

    /**
     * 获取KieContainer实例，如果尚未加载则返回null
     */
    public KieContainer getKieContainer() {
        return kieContainer;
    }

    /**
     * 根据规则内容创建KieContainer对象
     *
     * @param ruleList 计费规则列表
     * @return KieContainer
     */
    public KieContainer loadContainerFromString(List<ChargeRule> ruleList) {
        KieServices ks = KieServices.Factory.get();
        KieRepository kr = ks.getRepository();
        KieFileSystem kfs = ks.newKieFileSystem();//文件系统

        for (ChargeRule rule : ruleList) {
            String drl = rule.getContent();
            kfs.write("src/main/resources/" + drl.hashCode() + ".drl", drl);
        }

        KieBuilder kb = ks.newKieBuilder(kfs);
        kb.buildAll();

        KieContainer kieContainer = ks.newKieContainer(kr.getDefaultReleaseId());

        return kieContainer;
    }
}
