package com.hg.factory.territorios.internal.domain.model;

import static org.assertj.core.api.Assertions.assertThat;

import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

class ProvinciaTest {

    @Nested
    @DisplayName("create")
    class Create {

        @Test
        @DisplayName("Leaves the id null and keeps the codigo, the nombre and the comunidad")
        void keepsCodigoNombreAndComunidadWithoutId() {
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));

            Provincia provincia = Provincia.create(new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia);

            assertThat(provincia.getId()).isNull();
            assertThat(provincia.getCodigo()).isEqualTo(new ProvinciaCodigo("04"));
            assertThat(provincia.getNombre()).isEqualTo(new TerritorioNombre("Almería"));
            assertThat(provincia.getComunidad()).isSameAs(andalucia);
        }
    }

    @Nested
    @DisplayName("reconstitute")
    class Reconstitute {

        @Test
        @DisplayName("Also keeps the id")
        void keepsId() {
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));

            Provincia provincia = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia);

            assertThat(provincia.getId()).isEqualTo(4L);
            assertThat(provincia.getCodigo()).isEqualTo(new ProvinciaCodigo("04"));
            assertThat(provincia.getNombre()).isEqualTo(new TerritorioNombre("Almería"));
            assertThat(provincia.getComunidad()).isSameAs(andalucia);
        }
    }

    @Nested
    @DisplayName("update")
    class Update {

        @Test
        @DisplayName("Changes the codigo, the nombre and the comunidad and keeps the id")
        void changesCodigoNombreAndComunidadAndKeepsId() {
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Comunidad aragon = Comunidad.reconstitute(2L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón"));
            Provincia provincia = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia);

            provincia.update(new ProvinciaCodigo("22"), new TerritorioNombre("Huesca"), aragon);

            assertThat(provincia.getId()).isEqualTo(4L);
            assertThat(provincia.getCodigo()).isEqualTo(new ProvinciaCodigo("22"));
            assertThat(provincia.getNombre()).isEqualTo(new TerritorioNombre("Huesca"));
            assertThat(provincia.getComunidad()).isSameAs(aragon);
        }
    }
}
