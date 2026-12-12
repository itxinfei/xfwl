package com.itxinfei.logistics.service.impl;

import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.itxinfei.logistics.entity.FreightDetail;
import com.itxinfei.logistics.mapper.FreightDetailMapper;
import com.itxinfei.logistics.service.IFreightDetailService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * 运费明细 Service 实现
 */
@Slf4j
@Service
public class FreightDetailServiceImpl extends ServiceImpl<FreightDetailMapper, FreightDetail>
        implements IFreightDetailService {
}
