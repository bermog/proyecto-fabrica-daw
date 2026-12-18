package com.hg.factory.territorios.internal.application.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import com.hg.factory.shared.domain.Pagina;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPaginaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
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
    @DisplayName("toPaginaResult")
    class ToPaginaResult {

        @Test
        @DisplayName("Copies the pagina and turns each municipio into a MunicipioResult with provinciaId")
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
                    new MunicipioResult(40L, "04001", "Abla", 4L),
                    new MunicipioResult(41L, "04002", "Abrucena", 4L));
        }
    }
}
