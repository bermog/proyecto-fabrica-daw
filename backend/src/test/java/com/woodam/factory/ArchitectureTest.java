package com.woodam.factory;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

/** Dependencias entre módulos y ciclos, con Spring Modulith (ADR-06). */
class ArchitectureTest {

    @Test
    void losModulosRespetanSusDependencias() {
        ApplicationModules.of(FabricaApplication.class).verify();
    }
}
