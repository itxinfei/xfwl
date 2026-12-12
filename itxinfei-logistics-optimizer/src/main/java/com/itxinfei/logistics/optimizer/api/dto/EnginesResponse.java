package com.itxinfei.logistics.optimizer.api.dto;

import com.itxinfei.logistics.optimizer.domain.EngineName;

import java.util.List;

public record EnginesResponse(
        EngineName defaultEngine,
        List<EngineInfoDto> engines
) {
}
