package com.itxinfei.xfwl.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.itxinfei.xfwl.entity.ScheduleJobEntity;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.stereotype.Component;

/**
 * 定时任务  Mapper 接口
 */
@Component
@Mapper
public interface ScheduleJobMapper extends BaseMapper<ScheduleJobEntity> {

}
