package com.itxinfei.xfwl.service.impl;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itxinfei.xfwl.DTO.AppCourierQueryDTO;
import com.itxinfei.xfwl.DTO.TaskPickupDispatchDTO;
import com.itxinfei.xfwl.common.utils.PageResponse;
import com.itxinfei.xfwl.mapper.CourierMapper;
import com.itxinfei.xfwl.service.CourierService;
import com.itxinfei.xfwl.support.PageResponses;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class CourierServiceImpl implements CourierService {

    @Autowired
    private CourierMapper courierMapper;

    @Override
    public PageResponse<TaskPickupDispatchDTO> findByPage(AppCourierQueryDTO dto) {
        int page = PageResponses.page(dto.getPage());
        int pageSize = PageResponses.pageSize(dto.getPageSize());
        IPage<TaskPickupDispatchDTO> iPage = new Page<>(page, pageSize);
        courierMapper.findByPage(iPage, dto);
        return PageResponses.of(iPage, page, pageSize);
    }
}
