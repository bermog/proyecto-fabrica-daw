package com.hg.factory.territorios.internal.application.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import com.hg.factory.shared.domain.Pagina;
import com.hg.factory.territorios.dto.ComunidadSummary;
import com.hg.factory.territorios.dto.MunicipioSummary;
import com.hg.factory.territorios.dto.ProvinciaSummary;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPaginaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

class MunicipioUseCaseMapperTest {

    @Nested
    @DisplayName("toResult")
    class ToResult {

        @Test
        @DisplayName("Carries the provincia with its comunidad")
        void carriesProvinciaWithComunidad() {
            MunicipioUseCaseMapper mapper = new MunicipioUseCaseMapperImpl();
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia almeria = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia);
            Municipio abla = Municipio.reconstitute(40L, new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), almeria);

            MunicipioResult result = mapper.toResult(abla);

            assertThat(result).isEqualTo(new MunicipioResult(40L, "04001", "Abla",
                    new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía"))));
        }
    }

    @Nested
    @DisplayName("toSummary")
    class ToSummary {

        @Test
        @DisplayName("Carries the summary of the provincia with its comunidad")
        void carriesProvinciaSummaryWithComunidad() {
            MunicipioUseCaseMapper mapper = new MunicipioUseCaseMapperImpl();
            MunicipioResult result = new MunicipioResult(40L, "04001", "Abla",
                    new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía")));

            MunicipioSummary summary = mapper.toSummary(result);

            assertThat(summary).isEqualTo(new MunicipioSummary(40L, "04001", "Abla",
                    new ProvinciaSummary(4L, "04", "Almería", new ComunidadSummary(1L, "01", "Andalucía"))));
        }
    }

    @Nested
    @DisplayName("toPaginaResult")
    class ToPaginaResult {

        @Test
        @DisplayName("Copies the pagina and turns each municipio into a MunicipioResult with its provincia")
        void copiesPaginaAndMapsMunicipios() {
            MunicipioUseCaseMapper mapper = new MunicipioUseCaseMapperImpl();
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia almeria = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia);
            Municipio abla = Municipio.reconstitute(40L, new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), almeria);
            Municipio abrucena = Municipio.reconstitute(41L, new MunicipioCodigo("04002"), new TerritorioNombre("Abrucena"), almeria);
            Pagina<Municipio> pagina = new Pagina<>(List.of(abla, abrucena), 1, 2, 5, 3);

            MunicipioPaginaResult result = mapper.toPaginaResult(pagina);

            assertThat(result.numero()).isEqualTo(1);
            assertThat(result.tamano()).isEqualTo(2);
            assertThat(result.totalElementos()).isEqualTo(5);
            assertThat(result.totalPaginas()).isEqualTo(3);
            assertThat(result.contenido()).containsExactly(
                    new MunicipioResult(40L, "04001", "Abla", new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía"))),
                    new MunicipioResult(41L, "04002", "Abrucena", new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía"))));
        }
    }
}
