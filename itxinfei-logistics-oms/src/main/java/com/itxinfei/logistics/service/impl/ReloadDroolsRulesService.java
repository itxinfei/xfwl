package com.itxinfei.logistics.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.itxinfei.logistics.entity.ChargeRule;
import com.itxinfei.logistics.mapper.ChargeRuleMapper;
import org.kie.api.KieServices;
import org.kie.api.builder.KieBuilder;
import org.kie.api.builder.KieFileSystem;
import org.kie.api.builder.KieRepository;
import org.kie.api.builder.Message;
import org.kie.api.builder.Results;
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
     * 显式限定 tenant_id=0（平台级规则），不依赖多租户插件——管理端请求头带 tenantId=1 时
     * 若交给插件补条件会查不到规则，导致重载把容器置空。
     *
     * @return 计费规则列表
     */
    public List<ChargeRule> loadRules() {
        QueryWrapper<ChargeRule> wrapper = new QueryWrapper<>();
        wrapper.eq("tenant_id", 0L);
        wrapper.eq("rule_key", "tms");
        return chargeRuleMapper.selectList(wrapper);
    }

    /**
     * 重新创建KieContainer对象
     *
     * @return true=容器重建成功；false=规则为空或脚本编译失败
     */
    public boolean reload() {
        List<ChargeRule> ruleList = loadRules();
        // 规则表为空时 KieBuilder 不会产出任何 KieModule，newKieContainer 会抛
        // "Cannot find KieModule: org.default:artifact:1.0.0" 并中断启动。
        // 计费规则缺失属于可降级场景（仅影响自动计费），不应阻断服务启动。
        // 语义：规则被清空 = 用户明确停用计费规则，容器置空（不沿用旧规则）。
        if (ruleList == null || ruleList.isEmpty()) {
            log.warn("未查到 rule_key=tms 的计费规则（oms_charge_rule 为空），跳过 Drools 容器加载，服务继续启动");
            this.kieContainer = null;
            return false;
        }
        KieContainer newContainer;
        try {
            synchronized (reloadLock) {
                newContainer = this.loadContainerFromString(ruleList);
            }
        } catch (RuntimeException e) {
            // 脚本编译失败（语法错、引用不存在的类等）：保留上一版可用容器继续计费，
            // 避免把一次误保存放大成"自动计费整体降级"；管理端据返回值提示用户修正。
            log.error("计费规则编译失败，保留上一版规则容器继续服务: {}", e.getMessage());
            return false;
        }
        this.kieContainer = newContainer;
        log.info("计费规则加载成功: rule_key=tms 共 {} 条，Drools 容器已就绪", ruleList.size());
        return true;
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

        // buildAll 不会抛异常，只把问题塞进 Results；不检查会拿到 KieRepository 里上一次的
        // 默认 release，表现为"改了脚本却仍按旧规则计价"或"语法错也报成功"。必须显式判定。
        Results results = kb.getResults();
        if (results.hasMessages(Message.Level.ERROR)) {
            StringBuilder detail = new StringBuilder();
            for (Message message : results.getMessages(Message.Level.ERROR)) {
                detail.append(message.getText()).append(';');
            }
            throw new IllegalStateException("DRL 编译失败: " + detail);
        }

        KieContainer kieContainer = ks.newKieContainer(kr.getDefaultReleaseId());

        return kieContainer;
    }
}
