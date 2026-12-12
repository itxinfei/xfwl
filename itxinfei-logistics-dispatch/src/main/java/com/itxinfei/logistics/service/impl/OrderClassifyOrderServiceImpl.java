package com.itxinfei.logistics.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.itxinfei.logistics.entity.OrderClassifyOrderEntity;
import com.itxinfei.logistics.mapper.OrderClassifyOrderMapper;
import com.itxinfei.logistics.service.IOrderClassifyOrderService;
import com.itxinfei.logistics.utils.IdConvert;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
public class OrderClassifyOrderServiceImpl extends ServiceImpl<OrderClassifyOrderMapper, OrderClassifyOrderEntity> implements IOrderClassifyOrderService {
    @Override
    public Long getClassifyId(String orderId) {
        LambdaQueryWrapper<OrderClassifyOrderEntity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OrderClassifyOrderEntity::getOrderId, IdConvert.toLong(orderId));

        // 中转场景同一订单可能存在多条分类记录：selectOne 多行会抛异常并中断整轮调度，
        // 改为取列表、多条时告警并取首条，脏数据留待人工清理（《76》D12）
        List<OrderClassifyOrderEntity> list = this.baseMapper.selectList(wrapper);
        if (list.isEmpty()) {
            return null;
        }
        if (list.size() > 1) {
            log.warn("[中转反查] 订单[{}]命中{}条分类记录，取首条[classifyId={}]继续，其余待人工核查",
                    orderId, list.size(), list.get(0).getClassifyId());
        }
        return list.get(0).getClassifyId();
    }
}
