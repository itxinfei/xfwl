/**
 * 作者：心飞为你飞
 * 主页：https://gitee.com/itxinfei
 * 仓库：https://gitee.com/itxinfei/logistics
 * 描述：EMS 发运交接留痕 Mapper
 */
package com.itxinfei.logistics.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.itxinfei.logistics.entity.EmsHandoverRecord;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface EmsHandoverRecordMapper extends BaseMapper<EmsHandoverRecord> {
}
