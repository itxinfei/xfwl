package com.itxinfei.xfwl.service.impl;

import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import com.itxinfei.xfwl.entity.LocationRecordArchive;
import com.itxinfei.xfwl.mapper.LocationRecordArchiveMapper;
import com.itxinfei.xfwl.service.ILocationRecordArchiveService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * GPS轨迹归档 Service 实现
 */
@Slf4j
@Service
public class LocationRecordArchiveServiceImpl extends ServiceImpl<LocationRecordArchiveMapper, LocationRecordArchive>
        implements ILocationRecordArchiveService {
}
