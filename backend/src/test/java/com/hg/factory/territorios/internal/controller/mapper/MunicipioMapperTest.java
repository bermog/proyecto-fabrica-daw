package com.hg.factory.territorios.internal.controller.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import com.hg.factory.shared.response.Pagination;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPageResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.controller.dto.MunicipioResponse;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.util.List;

class MunicipioMapperTest {

    @Nested
    @DisplayName("toResponse")
    class ToResponse {

        @Test
        @DisplayName("Carries the provincia embedded, with the comunidad of the provincia")
        void carriesProvinciaEmbeddedWithComunidad() {
            MunicipioMapper mapper = new MunicipioMapperImpl();
            MunicipioResult result = new MunicipioResult(40L, "04001", "Abla", almeriaResult());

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
            ProvinciaResult provincia = almeriaResult();

            List<MunicipioResponse> responses =
                    mapper.toResponses(
                            List.of(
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

            Pagination pagination = mapper.toPagination(new MunicipioPageResult(List.of(), 2, 10, 45L, 5));

            assertThat(pagination).isEqualTo(new Pagination(2, 10, 45L, 5));
        }
    }

    private static ProvinciaResult almeriaResult() {
        return new ProvinciaResult(4L, "04", "Almería", andaluciaResult());
    }

    private static ComunidadResult andaluciaResult() {
        return new ComunidadResult(1L, "01", "Andalucía");
    }
}
