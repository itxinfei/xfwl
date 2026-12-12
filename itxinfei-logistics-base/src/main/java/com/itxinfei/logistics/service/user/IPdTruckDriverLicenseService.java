package com.itxinfei.logistics.service.user;

import com.baomidou.mybatisplus.spring.service.IService;
import com.itxinfei.logistics.entity.user.XfTruckDriverLicense;

import java.util.List;

/**
 * 司机驾驶证 服务类
 */
public interface IPdTruckDriverLicenseService extends IService<XfTruckDriverLicense> {

    /**
     * 保存司机驾驶证信息
     */
    XfTruckDriverLicense saveTruckDriverLicense(XfTruckDriverLicense xfTruckDriverLicense);

    /**
     * 按司机id获取驾驶证信息
     *
     * @param driverId 司机 base_truck_driver.id
     */
    XfTruckDriverLicense findOne(Long driverId);

    /**
     * 按司机ID批量查驾驶证（CMP-02 配载禁派装配用）
     *
     * @param driverIds 司机 base_truck_driver.id 列表
     * @return 驾驶证列表（无匹配返回空列表）
     */
    List<XfTruckDriverLicense> listByDriverIds(List<Long> driverIds);
}
