package com.itxinfei.xfwl.service.impl;

import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.itxinfei.xfwl.entity.OrderLocation;
import com.itxinfei.xfwl.mapper.OrderLocationMapper;
import com.itxinfei.xfwl.service.IOrderLocationService;
import org.springframework.stereotype.Service;

/**
 * 位置信息服务实现
 */
@Service
public class OrderLocationServiceImpl extends ServiceImpl<OrderLocationMapper, OrderLocation> implements IOrderLocationService {

}