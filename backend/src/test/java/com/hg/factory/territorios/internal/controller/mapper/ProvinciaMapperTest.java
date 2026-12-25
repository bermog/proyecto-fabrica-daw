package com.hg.factory.territorios.internal.controller.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.controller.dto.ProvinciaResponse;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

class ProvinciaMapperTest {

    @Nested
    @DisplayName("toResponse")
    class ToResponse {

        @Test
        @DisplayName("Carries the comunidad embedded")
        void carriesComunidadEmbedded() {
            ProvinciaMapper mapper = new ProvinciaMapperImpl();
            ProvinciaResult result =
                    new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía"));

            ProvinciaResponse response = mapper.toResponse(result);

            assertThat(response.getId()).isEqualTo(4L);
            assertThat(response.getCodigo()).isEqualTo("04");
            assertThat(response.getNombre()).isEqualTo("Almería");
            assertThat(response.getComunidad().getId()).isEqualTo(1L);
            assertThat(response.getComunidad().getCodigo()).isEqualTo("01");
            assertThat(response.getComunidad().getNombre()).isEqualTo("Andalucía");
        }
    }
}
