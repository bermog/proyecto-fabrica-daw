package com.hg.factory.territorios.internal.domain.model;

import static org.assertj.core.api.Assertions.assertThat;

import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

class MunicipioTest {

    @Nested
    @DisplayName("create")
    class Create {

        @Test
        @DisplayName("Leaves the id null and keeps the codigo, the nombre and the provincia")
        void keepsCodigoNombreAndProvinciaWithoutId() {
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia almeria = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia);

            Municipio municipio = Municipio.create(new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), almeria);

            assertThat(municipio.getId()).isNull();
            assertThat(municipio.getCodigo()).isEqualTo(new MunicipioCodigo("04001"));
            assertThat(municipio.getNombre()).isEqualTo(new TerritorioNombre("Abla"));
            assertThat(municipio.getProvincia()).isSameAs(almeria);
        }
    }

    @Nested
    @DisplayName("reconstitute")
    class Reconstitute {

        @Test
        @DisplayName("Also keeps the id")
        void keepsId() {
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia almeria = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia);

            Municipio municipio = Municipio.reconstitute(40L, new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), almeria);

            assertThat(municipio.getId()).isEqualTo(40L);
            assertThat(municipio.getCodigo()).isEqualTo(new MunicipioCodigo("04001"));
            assertThat(municipio.getNombre()).isEqualTo(new TerritorioNombre("Abla"));
            assertThat(municipio.getProvincia()).isSameAs(almeria);
        }
    }

    @Nested
    @DisplayName("update")
    class Update {

        @Test
        @DisplayName("Changes the codigo, the nombre and the provincia and keeps the id")
        void changesCodigoNombreAndProvinciaAndKeepsId() {
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia almeria = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia);
            Provincia cadiz = Provincia.reconstitute(11L, new ProvinciaCodigo("11"), new TerritorioNombre("Cádiz"), andalucia);
            Municipio municipio = Municipio.reconstitute(40L, new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), almeria);

            municipio.update(new MunicipioCodigo("11001"), new TerritorioNombre("Alcalá de los Gazules"), cadiz);

            assertThat(municipio.getId()).isEqualTo(40L);
            assertThat(municipio.getCodigo()).isEqualTo(new MunicipioCodigo("11001"));
            assertThat(municipio.getNombre()).isEqualTo(new TerritorioNombre("Alcalá de los Gazules"));
            assertThat(municipio.getProvincia()).isSameAs(cadiz);
        }
    }
}
