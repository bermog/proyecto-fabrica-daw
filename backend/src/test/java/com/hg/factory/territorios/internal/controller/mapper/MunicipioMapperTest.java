package com.hg.factory.territorios.internal.controller.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import com.hg.factory.shared.response.Pagination;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPaginaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.controller.dto.MunicipioResponse;
import java.util.List;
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

    @Nested
    @DisplayName("toResponses")
    class ToResponses {

        @Test
        @DisplayName("Maps each municipio of the list")
        void mapsEachMunicipio() {
            MunicipioMapper mapper = new MunicipioMapperImpl();
            ProvinciaResult provincia = new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía"));

            List<MunicipioResponse> responses = mapper.toResponses(List.of(
                    new MunicipioResult(40L, "04001", "Abla", provincia),
                    new MunicipioResult(41L, "04002", "Abrucena", provincia)));

            assertThat(responses).extracting(MunicipioResponse::getNombre).containsExactly("Abla", "Abrucena");
        }
    }

    @Nested
    @DisplayName("toPagination")
    class ToPagination {

        @Test
        @DisplayName("Renames the page fields to number, size, totalElements and totalPages")
        void renamesPageFields() {
            MunicipioMapper mapper = new MunicipioMapperImpl();

            Pagination pagination = mapper.toPagination(new MunicipioPaginaResult(List.of(), 2, 10, 45L, 5));

            assertThat(pagination).isEqualTo(new Pagination(2, 10, 45L, 5));
        }
    }
}
