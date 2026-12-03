package com.itxinfei.xfwl.optimizer.api.dto;

import com.itxinfei.xfwl.optimizer.domain.EngineName;

import java.util.List;

public record EnginesResponse(
        EngineName defaultEngine,
        List<EngineInfoDto> engines
) {
}
