package com.hg.factory.territorios.internal.domain.model;

import static org.assertj.core.api.Assertions.assertThat;

import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

class ComunidadTest {

    @Nested
    @DisplayName("create")
    class Create {

        @Test
        @DisplayName("Leaves the id null and keeps the codigo and the nombre")
        void keepsCodigoAndNombreWithoutId() {
            Comunidad comunidad = Comunidad.create(new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));

            assertThat(comunidad.getId()).isNull();
            assertThat(comunidad.getCodigo()).isEqualTo(new ComunidadCodigo("01"));
            assertThat(comunidad.getNombre()).isEqualTo(new TerritorioNombre("Andalucía"));
        }
    }

    @Nested
    @DisplayName("reconstitute")
    class Reconstitute {

        @Test
        @DisplayName("Also keeps the id")
        void keepsId() {
            Comunidad comunidad =
                    Comunidad.reconstitute(7L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));

            assertThat(comunidad.getId()).isEqualTo(7L);
            assertThat(comunidad.getCodigo()).isEqualTo(new ComunidadCodigo("01"));
            assertThat(comunidad.getNombre()).isEqualTo(new TerritorioNombre("Andalucía"));
        }
    }

    @Nested
    @DisplayName("update")
    class Update {

        @Test
        @DisplayName("Changes the codigo and the nombre and keeps the id")
        void changesCodigoAndNombreAndKeepsId() {
            Comunidad comunidad =
                    Comunidad.reconstitute(7L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));

            comunidad.update(new ComunidadCodigo("02"), new TerritorioNombre("Aragón"));

            assertThat(comunidad.getId()).isEqualTo(7L);
            assertThat(comunidad.getCodigo()).isEqualTo(new ComunidadCodigo("02"));
            assertThat(comunidad.getNombre()).isEqualTo(new TerritorioNombre("Aragón"));
        }
    }
}
