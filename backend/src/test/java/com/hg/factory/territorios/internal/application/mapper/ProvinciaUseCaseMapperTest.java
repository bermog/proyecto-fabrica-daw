package com.hg.factory.territorios.internal.application.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import com.hg.factory.territorios.dto.ComunidadSummary;
import com.hg.factory.territorios.dto.ProvinciaSummary;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

class ProvinciaUseCaseMapperTest {

    @Nested
    @DisplayName("toResult")
    class ToResult {

        @Test
        @DisplayName("Carries the whole comunidad")
        void carriesWholeComunidad() {
            ProvinciaUseCaseMapper mapper = new ProvinciaUseCaseMapperImpl();
            Comunidad andalucia =
                    Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia almeria =
                    Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia);

            ProvinciaResult result = mapper.toResult(almeria);

            assertThat(result).isEqualTo(almeriaResult());
        }
    }

    @Nested
    @DisplayName("toSummary")
    class ToSummary {

        @Test
        @DisplayName("Carries the summary of the comunidad")
        void carriesComunidadSummary() {
            ProvinciaUseCaseMapper mapper = new ProvinciaUseCaseMapperImpl();
            ProvinciaResult result = almeriaResult();

            ProvinciaSummary summary = mapper.toSummary(result);

            assertThat(summary)
                    .isEqualTo(new ProvinciaSummary(4L, "04", "Almería", new ComunidadSummary(1L, "01", "Andalucía")));
        }
    }

    private static ProvinciaResult almeriaResult() {
        return new ProvinciaResult(4L, "04", "Almería", andaluciaResult());
    }

    private static ComunidadResult andaluciaResult() {
        return new ComunidadResult(1L, "01", "Andalucía");
    }
}
