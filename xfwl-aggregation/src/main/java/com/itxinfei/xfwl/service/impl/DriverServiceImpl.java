package com.itxinfei.xfwl.service.impl;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.itxinfei.xfwl.DTO.AppDriverQueryDTO;
import com.itxinfei.xfwl.DTO.DriverJobDTO;
import com.itxinfei.xfwl.common.utils.PageResponse;
import com.itxinfei.xfwl.mapper.DriverMapper;
import com.itxinfei.xfwl.service.DriverService;
import com.itxinfei.xfwl.support.PageResponses;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class DriverServiceImpl implements DriverService {

    @Autowired
    private DriverMapper driverMapper;

    @Override
    public PageResponse<DriverJobDTO> findByPage(AppDriverQueryDTO dto) {
        int page = PageResponses.page(dto.getPage());
        int pageSize = PageResponses.pageSize(dto.getPageSize());
        IPage<DriverJobDTO> iPage = new Page<>(page, pageSize);
        driverMapper.findByPage(iPage, dto);
        return PageResponses.of(iPage, page, pageSize);
    }
}
