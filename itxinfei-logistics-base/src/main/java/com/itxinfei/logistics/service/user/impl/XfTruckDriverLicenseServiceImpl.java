package com.itxinfei.logistics.service.user.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.itxinfei.logistics.entity.user.XfTruckDriverLicense;
import com.itxinfei.logistics.mapper.user.XfTruckDriverLicenseMapper;
import com.itxinfei.logistics.service.user.IPdTruckDriverLicenseService;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;

/**
 * 司机驾驶证 服务实现类
 */
@Service
public class XfTruckDriverLicenseServiceImpl
        extends ServiceImpl<XfTruckDriverLicenseMapper, XfTruckDriverLicense>
        implements IPdTruckDriverLicenseService {

    @Override
    public XfTruckDriverLicense saveTruckDriverLicense(XfTruckDriverLicense xfTruckDriverLicense) {
        XfTruckDriverLicense existing = baseMapper.selectOne(new LambdaQueryWrapper<XfTruckDriverLicense>()
                .eq(XfTruckDriverLicense::getDriverId, xfTruckDriverLicense.getDriverId()));
        if (existing != null) {
            xfTruckDriverLicense.setId(existing.getId());
        }
        saveOrUpdate(xfTruckDriverLicense);
        return xfTruckDriverLicense;
    }

    @Override
    public XfTruckDriverLicense findOne(Long driverId) {
        if (driverId == null) {
            return null;
        }
        return getOne(new LambdaQueryWrapper<XfTruckDriverLicense>()
                .eq(XfTruckDriverLicense::getDriverId, driverId));
    }

    @Override
    public List<XfTruckDriverLicense> listByDriverIds(List<Long> driverIds) {
        if (driverIds == null || driverIds.isEmpty()) {
            return Collections.emptyList();
        }
        return list(new LambdaQueryWrapper<XfTruckDriverLicense>()
                .in(XfTruckDriverLicense::getDriverId, driverIds));
    }
}
