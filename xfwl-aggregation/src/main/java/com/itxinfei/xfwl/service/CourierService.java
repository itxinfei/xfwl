package com.itxinfei.xfwl.service;

import com.itxinfei.xfwl.DTO.AppCourierQueryDTO;
import com.itxinfei.xfwl.DTO.TaskPickupDispatchDTO;
import com.itxinfei.xfwl.common.utils.PageResponse;

public interface CourierService {
    PageResponse<TaskPickupDispatchDTO> findByPage(AppCourierQueryDTO dto);
}
