package com.hg.factory.territorios.internal.application.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import com.hg.factory.shared.domain.Page;
import com.hg.factory.territorios.dto.ComunidadSummary;
import com.hg.factory.territorios.dto.MunicipioSummary;
import com.hg.factory.territorios.dto.ProvinciaSummary;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPageResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.util.List;

class MunicipioUseCaseMapperTest {

    @Nested
    @DisplayName("toResult")
    class ToResult {

        @Test
        @DisplayName("Carries the provincia with its comunidad")
        void carriesProvinciaWithComunidad() {
            MunicipioUseCaseMapper mapper = new MunicipioUseCaseMapperImpl();
            Municipio abla = abla();

            MunicipioResult result = mapper.toResult(abla);

            assertThat(result).isEqualTo(ablaResult());
        }
    }

    @Nested
    @DisplayName("toSummary")
    class ToSummary {

        @Test
        @DisplayName("Carries the summary of the provincia with its comunidad")
        void carriesProvinciaSummaryWithComunidad() {
            MunicipioUseCaseMapper mapper = new MunicipioUseCaseMapperImpl();
            MunicipioResult result = ablaResult();

            MunicipioSummary summary = mapper.toSummary(result);

            assertThat(summary)
                    .isEqualTo(
                            new MunicipioSummary(
                                    40L,
                                    "04001",
                                    "Abla",
                                    new ProvinciaSummary(
                                            4L, "04", "Almería", new ComunidadSummary(1L, "01", "Andalucía"))));
        }
    }

    @Nested
    @DisplayName("toPageResult")
    class ToPageResult {

        @Test
        @DisplayName("Copies the page and turns each municipio into a MunicipioResult with its provincia")
        void copiesPageAndMapsMunicipios() {
            MunicipioUseCaseMapper mapper = new MunicipioUseCaseMapperImpl();
            Provincia almeria = almeria();
            Municipio abla = abla();
            Municipio abrucena =
                    Municipio.reconstitute(
                            41L, new MunicipioCodigo("04002"), new TerritorioNombre("Abrucena"), almeria);
            Page<Municipio> page = new Page<>(List.of(abla, abrucena), 1, 2, 5, 3);

            MunicipioPageResult result = mapper.toPageResult(page);

            assertThat(result.number()).isEqualTo(1);
            assertThat(result.size()).isEqualTo(2);
            assertThat(result.totalElements()).isEqualTo(5);
            assertThat(result.totalPages()).isEqualTo(3);
            assertThat(result.content())
                    .containsExactly(ablaResult(), new MunicipioResult(41L, "04002", "Abrucena", almeriaResult()));
        }
    }

    private static Comunidad andalucia() {
        return Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
    }

    private static Provincia almeria() {
        return Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia());
    }

    private static Municipio abla() {
        return Municipio.reconstitute(40L, new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), almeria());
    }

    private static ComunidadResult andaluciaResult() {
        return new ComunidadResult(1L, "01", "Andalucía");
    }

    private static ProvinciaResult almeriaResult() {
        return new ProvinciaResult(4L, "04", "Almería", andaluciaResult());
    }

    private static MunicipioResult ablaResult() {
        return new MunicipioResult(40L, "04001", "Abla", almeriaResult());
    }
}
