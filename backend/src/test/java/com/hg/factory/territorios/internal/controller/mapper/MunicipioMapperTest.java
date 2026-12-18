package com.hg.factory.territorios.internal.controller.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.controller.dto.MunicipioResponse;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

class MunicipioMapperTest {

    @Nested
    @DisplayName("toResponse")
    class ToResponse {

        @Test
        @DisplayName("Carries the provincia embedded, with the comunidad of the provincia")
        void carriesProvinciaEmbeddedWithComunidad() {
            MunicipioMapper mapper = new MunicipioMapperImpl();
            MunicipioResult result = new MunicipioResult(40L, "04001", "Abla",
                    new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía")));

            MunicipioResponse response = mapper.toResponse(result);

            assertThat(response.getId()).isEqualTo(40L);
            assertThat(response.getCodigo()).isEqualTo("04001");
            assertThat(response.getNombre()).isEqualTo("Abla");
            assertThat(response.getProvincia().getId()).isEqualTo(4L);
            assertThat(response.getProvincia().getNombre()).isEqualTo("Almería");
            assertThat(response.getProvincia().getComunidad().getId()).isEqualTo(1L);
            assertThat(response.getProvincia().getComunidad().getNombre()).isEqualTo("Andalucía");
        }
    }
}
