package com.itxinfei.logistics.feign.fallback;

import com.itxinfei.logistics.DTO.AreaDTO;
import com.itxinfei.logistics.feign.AreaFeign;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

/**
 * 行政区划 Feign 熔断降级
 */
@Slf4j
@Component
public class AreaFeignFallback implements AreaFeign {

    @Override
    public AreaDTO get(Long id) {
        log.warn("远程调用 itxinfei-logistics-auth 失败: AreaFeign.get({}), 返回null", id);
        return null;
    }

    @Override
    public List<AreaDTO> findAll(Long parentId, List<Long> ids) {
        log.warn("远程调用 itxinfei-logistics-auth 失败: AreaFeign.findAll, 返回空列表");
        return Collections.emptyList();
    }

    @Override
    public AreaDTO getByCode(String code) {
        log.warn("远程调用 itxinfei-logistics-auth 失败: AreaFeign.getByCode({}), 返回null", code);
        return null;
    }
}
