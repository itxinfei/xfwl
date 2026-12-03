package com.itxinfei.xfwl.service;

import com.itxinfei.xfwl.DTO.AppDriverQueryDTO;
import com.itxinfei.xfwl.DTO.DriverJobDTO;
import com.itxinfei.xfwl.common.utils.PageResponse;

public interface DriverService {
    PageResponse<DriverJobDTO> findByPage(AppDriverQueryDTO dto);
}
