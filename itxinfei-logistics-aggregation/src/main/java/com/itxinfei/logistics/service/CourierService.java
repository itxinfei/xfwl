package com.itxinfei.logistics.service;

import com.itxinfei.logistics.DTO.AppCourierQueryDTO;
import com.itxinfei.logistics.DTO.TaskPickupDispatchDTO;
import com.itxinfei.logistics.common.utils.PageResponse;

/**
 * 快递员取派件任务聚合查询服务。
 */
public interface CourierService {

    /**
     * 按快递员维度分页查询取/派件任务。
     *
     * @param dto 查询条件（courierId/status/taskType/keyword/date + 分页）
     * @return 分页结果
     */
    PageResponse<TaskPickupDispatchDTO> findByPage(AppCourierQueryDTO dto);
}
