package com.itxinfei.xfwl.service;
import com.baomidou.mybatisplus.spring.service.IService;
import com.itxinfei.xfwl.entity.OrderClassifyEntity;
import java.util.List;

/**
 * 订单分类
 */
public interface IOrderClassifyService extends IService<OrderClassifyEntity> {
    List<OrderClassifyEntity> findByJobLogId(Long id);
}
