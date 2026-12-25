package com.hg.factory.territorios.internal.domain.service.impl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hg.factory.territorios.internal.domain.exception.CodigoExhaustedException;
import com.hg.factory.territorios.internal.domain.exception.ComunidadNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.TerritorioHasChildrenException;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.domain.repository.ComunidadRepository;
import com.hg.factory.territorios.internal.domain.repository.ProvinciaRepository;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

@ExtendWith(MockitoExtension.class)
class ComunidadServiceImplTest {

    @Mock private ComunidadRepository comunidadRepository;

    @Mock private ProvinciaRepository provinciaRepository;

    @Nested
    @DisplayName("get")
    class Get {

        @Test
        @DisplayName("A comunidad that does not exist throws ComunidadNotFoundException")
        void missingComunidadThrowsNotFound() {
            ComunidadServiceImpl service = new ComunidadServiceImpl(comunidadRepository, provinciaRepository);
            when(comunidadRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.get(99L))
                    .isInstanceOf(ComunidadNotFoundException.class)
                    .hasMessage("No existe la comunidad autónoma con id 99")
                    .hasFieldOrPropertyWithValue("code", "COMUNIDAD_NOT_FOUND");
        }
    }

    @Nested
    @DisplayName("create")
    class Create {

        @Test
        @DisplayName("With codigo, saves that codigo")
        void withCodigoSavesThatCodigo() {
            ComunidadServiceImpl service = new ComunidadServiceImpl(comunidadRepository, provinciaRepository);
            when(comunidadRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

            Comunidad comunidad = service.create(new ComunidadCodigo("12"), new TerritorioNombre("Galicia"));

            assertThat(comunidad.getCodigo()).isEqualTo(new ComunidadCodigo("12"));
            assertThat(comunidad.getNombre()).isEqualTo(new TerritorioNombre("Galicia"));
            verify(comunidadRepository, never()).findLastCodigo();
        }

        @Test
        @DisplayName("Without codigo and without saved comunidades, takes 01")
        void withoutCodigoAndWithoutComunidadesTakesFirst() {
            ComunidadServiceImpl service = new ComunidadServiceImpl(comunidadRepository, provinciaRepository);
            when(comunidadRepository.findLastCodigo()).thenReturn(Optional.empty());
            when(comunidadRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

            Comunidad comunidad = service.create(null, new TerritorioNombre("Andalucía"));

            assertThat(comunidad.getCodigo()).isEqualTo(new ComunidadCodigo("01"));
        }

        @Test
        @DisplayName("Without codigo, takes the next after the last saved")
        void withoutCodigoTakesNextAfterLastSaved() {
            ComunidadServiceImpl service = new ComunidadServiceImpl(comunidadRepository, provinciaRepository);
            when(comunidadRepository.findLastCodigo()).thenReturn(Optional.of(new ComunidadCodigo("05")));
            when(comunidadRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

            Comunidad comunidad = service.create(null, new TerritorioNombre("Canarias"));

            assertThat(comunidad.getCodigo()).isEqualTo(new ComunidadCodigo("06"));
        }

        @Test
        @DisplayName("Without codigo, after the last codigo 99 throws CodigoExhaustedException and does not save")
        void withoutCodigoAfterLastCodigoThrowsExhaustedAndDoesNotSave() {
            ComunidadServiceImpl service = new ComunidadServiceImpl(comunidadRepository, provinciaRepository);
            when(comunidadRepository.findLastCodigo()).thenReturn(Optional.of(new ComunidadCodigo("99")));

            assertThatThrownBy(() -> service.create(null, new TerritorioNombre("Nueva")))
                    .isInstanceOf(CodigoExhaustedException.class)
                    .hasMessage("No hay un código después de 99: indica un código libre")
                    .hasFieldOrPropertyWithValue("code", "CODIGO_EXHAUSTED");
            verify(comunidadRepository, never()).save(any());
        }
    }

    @Nested
    @DisplayName("update")
    class Update {

        @Test
        @DisplayName("A comunidad that does not exist throws ComunidadNotFoundException and does not save")
        void missingComunidadThrowsNotFoundAndDoesNotSave() {
            ComunidadServiceImpl service = new ComunidadServiceImpl(comunidadRepository, provinciaRepository);
            when(comunidadRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.update(99L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón")))
                    .isInstanceOf(ComunidadNotFoundException.class)
                    .hasMessage("No existe la comunidad autónoma con id 99")
                    .hasFieldOrPropertyWithValue("code", "COMUNIDAD_NOT_FOUND");
            verify(comunidadRepository, never()).save(any());
        }

        @Test
        @DisplayName("Changes the codigo and the nombre and saves the comunidad")
        void changesCodigoAndNombreAndSaves() {
            ComunidadServiceImpl service = new ComunidadServiceImpl(comunidadRepository, provinciaRepository);
            Comunidad comunidad =
                    Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            when(comunidadRepository.find(1L)).thenReturn(Optional.of(comunidad));
            when(comunidadRepository.save(comunidad)).thenReturn(comunidad);

            Comunidad updated = service.update(1L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón"));

            assertThat(updated.getId()).isEqualTo(1L);
            assertThat(updated.getCodigo()).isEqualTo(new ComunidadCodigo("02"));
            assertThat(updated.getNombre()).isEqualTo(new TerritorioNombre("Aragón"));
            verify(comunidadRepository).save(comunidad);
        }
    }

    @Nested
    @DisplayName("delete")
    class Delete {

        @Test
        @DisplayName("A comunidad that does not exist throws ComunidadNotFoundException and does not delete")
        void missingComunidadThrowsNotFoundAndDoesNotDelete() {
            ComunidadServiceImpl service = new ComunidadServiceImpl(comunidadRepository, provinciaRepository);
            when(comunidadRepository.exists(99L)).thenReturn(false);

            assertThatThrownBy(() -> service.delete(99L))
                    .isInstanceOf(ComunidadNotFoundException.class)
                    .hasMessage("No existe la comunidad autónoma con id 99")
                    .hasFieldOrPropertyWithValue("code", "COMUNIDAD_NOT_FOUND");
            verify(comunidadRepository, never()).delete(anyLong());
        }

        @Test
        @DisplayName("A comunidad with provincias cannot be deleted")
        void comunidadWithProvinciasCannotBeDeleted() {
            ComunidadServiceImpl service = new ComunidadServiceImpl(comunidadRepository, provinciaRepository);
            when(comunidadRepository.exists(1L)).thenReturn(true);
            when(provinciaRepository.existsInComunidad(1L)).thenReturn(true);

            assertThatThrownBy(() -> service.delete(1L))
                    .isInstanceOf(TerritorioHasChildrenException.class)
                    .hasMessage("La comunidad autónoma tiene provincias")
                    .hasFieldOrPropertyWithValue("code", "TERRITORIO_HAS_CHILDREN");
            verify(comunidadRepository, never()).delete(anyLong());
        }

        @Test
        @DisplayName("A comunidad without provincias is deleted")
        void comunidadWithoutProvinciasIsDeleted() {
            ComunidadServiceImpl service = new ComunidadServiceImpl(comunidadRepository, provinciaRepository);
            when(comunidadRepository.exists(1L)).thenReturn(true);
            when(provinciaRepository.existsInComunidad(1L)).thenReturn(false);

            service.delete(1L);

            verify(comunidadRepository).delete(1L);
        }
    }
}
