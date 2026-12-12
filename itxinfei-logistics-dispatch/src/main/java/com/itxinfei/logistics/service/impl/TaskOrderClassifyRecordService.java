package com.itxinfei.logistics.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.itxinfei.logistics.DTO.OrderClassifyGroupDTO;
import com.itxinfei.logistics.entity.OrderClassifyEntity;
import com.itxinfei.logistics.entity.OrderClassifyOrderEntity;
import com.itxinfei.logistics.service.IOrderClassifyOrderService;
import com.itxinfei.logistics.service.IOrderClassifyService;
import com.itxinfei.logistics.utils.IdConvert;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * 订单分类结果落库（独立事务边界）。
 *
 * <p>从 {@link TaskOrderClassifyServiceImpl} 抽出的 {@code saveRecord}：原方法为 private 且由同类调用，
 * Spring AOP 代理不生效，{@code @Transactional} 形同虚设——分类主表与明细不再具备原子性，
 * 中途失败会留下无明细的脏主表，导致中转订单永久走异常分支（《76》D10）。
 * 抽为独立 Bean 后统一经容器代理调用，事务恢复生效。</p>
 */
@Slf4j
@Service
public class TaskOrderClassifyRecordService {

    @Autowired
    private IOrderClassifyService orderClassifyService;
    @Autowired
    private IOrderClassifyOrderService orderClassifyOrderService;

    /**
     * 保存订单分类结果（独立事务，仅此处持有数据库事务，不再包裹任何远程/外网调用）
     * @param orderClassifyGroupDTOS 分类分组
     * @param jobId 调度任务id
     * @param logId 调度日志id
     */
    @Transactional(rollbackFor = Exception.class)
    public void saveRecord(List<OrderClassifyGroupDTO> orderClassifyGroupDTOS, Long jobId, Long logId) {
        orderClassifyGroupDTOS.forEach(item -> {
            if (item.isNew()) {
                log.info("新订单 保存分组信息");
                OrderClassifyEntity entity = new OrderClassifyEntity();
                entity.setClassify(item.getKey());
                entity.setJobId(jobId);
                entity.setJobLogId(logId);
                if (!entity.getClassify().equals("ERROR")) {
                    entity.setStartOrgId(item.getStartOrgId());
                    entity.setEndOrgId(item.getEndOrgId());
                }
                entity.setTotal(item.getOrders().size());

                // 先保存主表，由 MyBatis-Plus 回填雪花ID，再构造关联明细
                orderClassifyService.save(entity);
                item.setId(entity.getId());

                List<OrderClassifyOrderEntity> orderClassifyOrders = item.getOrders().stream().map((orderId) -> {
                    OrderClassifyOrderEntity orderClassifyOrderEntity = new OrderClassifyOrderEntity();
                    // 订单ID为 itxinfei-logistics-oms String 边界，落库 BIGINT 前转换
                    orderClassifyOrderEntity.setOrderId(IdConvert.toLong(orderId));
                    orderClassifyOrderEntity.setClassifyId(entity.getId());
                    return orderClassifyOrderEntity;
                }).collect(Collectors.toList());

                orderClassifyOrderService.saveBatch(orderClassifyOrders);
            } else {
                log.info("中转订单，查询分组信息");
                List<String> orderIds = new ArrayList<>(item.getOrders());
                log.info("当前分组的订单id：{}", orderIds);
                LambdaQueryWrapper<OrderClassifyOrderEntity> wrapper = new LambdaQueryWrapper<>();
                wrapper.in(OrderClassifyOrderEntity::getOrderId, IdConvert.toLongList(orderIds));
                List<OrderClassifyOrderEntity> orderClassifyOrders = orderClassifyOrderService.list(wrapper);
                // 不出意外只会查到一个订单分类id
                Set<Long> orderClassifyIds = orderClassifyOrders.stream().map(OrderClassifyOrderEntity::getClassifyId).collect(Collectors.toSet());
                log.info("查询订单分组id:{}", orderClassifyIds);
                if (CollectionUtils.isEmpty(orderClassifyIds)) {
                    log.error("中转订单异常:{}", orderIds);
                    // 修改点：原 continue 位于 forEach 的 lambda 内（非循环），改为 return 跳过当前元素
                    return;
                }
                item.setId(orderClassifyIds.iterator().next());
            }
        });
    }
}
