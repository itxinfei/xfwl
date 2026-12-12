package com.itxinfei.logistics.service;

import com.baomidou.mybatisplus.spring.service.IService;
import com.itxinfei.logistics.entity.OrderClassifyOrderEntity;

/**
 * 订单分类关联订单
 */
public interface IOrderClassifyOrderService extends IService<OrderClassifyOrderEntity> {

    /**
     * 按订单ID（itxinfei-logistics-oms String 边界）查分类ID
     */
    Long getClassifyId(String orderId);
}
