package com.itxinfei.logistics.optimizer.engine.ortools;

import com.itxinfei.logistics.optimizer.OptimizerTestFixtures;
import com.itxinfei.logistics.optimizer.config.OptimizerProperties;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class OrToolsRuntimeProbeTest {

    @Test
    void shouldBeDisabledByDefaultAndNeverLoadNativeLibraries() {
        OptimizerProperties properties = OptimizerTestFixtures.properties();
        OrToolsRuntimeProbe probe = new OrToolsRuntimeProbe(properties);

        OrToolsRuntimeProbe.ProbeResult result = probe.probe();

        assertThat(probe.isEnabled()).isFalse();
        assertThat(result.status()).isEqualTo(OrToolsRuntimeProbe.ProbeStatus.DISABLED);
        assertThat(result.available()).isFalse();
    }
}
