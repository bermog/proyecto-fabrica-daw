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
            Provincia almeria = almeria();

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
            Provincia almeria = almeria();

            Municipio municipio =
                    Municipio.reconstitute(40L, new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), almeria);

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
            Comunidad aragon = Comunidad.reconstitute(2L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón"));
            Provincia almeria = almeria();
            Provincia huesca =
                    Provincia.reconstitute(22L, new ProvinciaCodigo("22"), new TerritorioNombre("Huesca"), aragon);
            Municipio municipio =
                    Municipio.reconstitute(40L, new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), almeria);

            municipio.update(new MunicipioCodigo("22001"), new TerritorioNombre("Abiego"), huesca);

            assertThat(municipio.getId()).isEqualTo(40L);
            assertThat(municipio.getCodigo()).isEqualTo(new MunicipioCodigo("22001"));
            assertThat(municipio.getNombre()).isEqualTo(new TerritorioNombre("Abiego"));
            assertThat(municipio.getProvincia()).isSameAs(huesca);
        }
    }

    private static Comunidad andalucia() {
        return Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
    }

    private static Provincia almeria() {
        return Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia());
    }
}
