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
import com.hg.factory.territorios.internal.domain.exception.ProvinciaNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.TerritorioHasChildrenException;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.domain.repository.ComunidadRepository;
import com.hg.factory.territorios.internal.domain.repository.MunicipioRepository;
import com.hg.factory.territorios.internal.domain.repository.ProvinciaRepository;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ProvinciaServiceImplTest {

    @Mock
    private ProvinciaRepository provinciaRepository;

    @Mock
    private ComunidadRepository comunidadRepository;

    @Mock
    private MunicipioRepository municipioRepository;

    @Nested
    @DisplayName("listByComunidad")
    class ListByComunidad {

        @Test
        @DisplayName("A comunidad that does not exist throws ComunidadNotFoundException and does not list")
        void missingComunidadThrowsNotFoundAndDoesNotList() {
            ProvinciaServiceImpl service = new ProvinciaServiceImpl(provinciaRepository, comunidadRepository, municipioRepository);
            when(comunidadRepository.exists(99L)).thenReturn(false);

            assertThatThrownBy(() -> service.listByComunidad(99L))
                    .isInstanceOf(ComunidadNotFoundException.class)
                    .hasMessage("No existe la comunidad autónoma con id 99")
                    .hasFieldOrPropertyWithValue("code", "COMUNIDAD_NOT_FOUND");
            verify(provinciaRepository, never()).listByComunidad(anyLong());
        }
    }

    @Nested
    @DisplayName("get")
    class Get {

        @Test
        @DisplayName("A provincia that does not exist throws ProvinciaNotFoundException")
        void missingProvinciaThrowsNotFound() {
            ProvinciaServiceImpl service = new ProvinciaServiceImpl(provinciaRepository, comunidadRepository, municipioRepository);
            when(provinciaRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.get(99L))
                    .isInstanceOf(ProvinciaNotFoundException.class)
                    .hasMessage("No existe la provincia con id 99")
                    .hasFieldOrPropertyWithValue("code", "PROVINCIA_NOT_FOUND");
        }
    }

    @Nested
    @DisplayName("create")
    class Create {

        @Test
        @DisplayName("In a comunidad that does not exist throws ComunidadNotFoundException and does not save")
        void inMissingComunidadThrowsNotFoundAndDoesNotSave() {
            ProvinciaServiceImpl service = new ProvinciaServiceImpl(provinciaRepository, comunidadRepository, municipioRepository);
            when(comunidadRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.create(new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), 99L))
                    .isInstanceOf(ComunidadNotFoundException.class)
                    .hasMessage("No existe la comunidad autónoma con id 99")
                    .hasFieldOrPropertyWithValue("code", "COMUNIDAD_NOT_FOUND");
            verify(provinciaRepository, never()).save(any());
        }

        @Test
        @DisplayName("Without codigo and without saved provincias, takes 01 in the comunidad")
        void withoutCodigoAndWithoutProvinciasTakesFirst() {
            ProvinciaServiceImpl service = new ProvinciaServiceImpl(provinciaRepository, comunidadRepository, municipioRepository);
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            when(comunidadRepository.find(1L)).thenReturn(Optional.of(andalucia));
            when(provinciaRepository.findLastCodigo()).thenReturn(Optional.empty());
            when(provinciaRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

            Provincia provincia = service.create(null, new TerritorioNombre("Álava"), 1L);

            assertThat(provincia.getCodigo()).isEqualTo(new ProvinciaCodigo("01"));
            assertThat(provincia.getComunidad()).isSameAs(andalucia);
        }

        @Test
        @DisplayName("Without codigo, takes the next after the last saved")
        void withoutCodigoTakesNextAfterLastSaved() {
            ProvinciaServiceImpl service = new ProvinciaServiceImpl(provinciaRepository, comunidadRepository, municipioRepository);
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            when(comunidadRepository.find(1L)).thenReturn(Optional.of(andalucia));
            when(provinciaRepository.findLastCodigo()).thenReturn(Optional.of(new ProvinciaCodigo("05")));
            when(provinciaRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

            Provincia provincia = service.create(null, new TerritorioNombre("Badajoz"), 1L);

            assertThat(provincia.getCodigo()).isEqualTo(new ProvinciaCodigo("06"));
        }

        @Test
        @DisplayName("Without codigo, after the last codigo 99 throws CodigoExhaustedException and does not save")
        void withoutCodigoAfterLastCodigoThrowsExhaustedAndDoesNotSave() {
            ProvinciaServiceImpl service = new ProvinciaServiceImpl(provinciaRepository, comunidadRepository, municipioRepository);
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            when(comunidadRepository.find(1L)).thenReturn(Optional.of(andalucia));
            when(provinciaRepository.findLastCodigo()).thenReturn(Optional.of(new ProvinciaCodigo("99")));

            assertThatThrownBy(() -> service.create(null, new TerritorioNombre("Nueva"), 1L))
                    .isInstanceOf(CodigoExhaustedException.class)
                    .hasMessage("No hay un código después de 99: indica un código libre")
                    .hasFieldOrPropertyWithValue("code", "CODIGO_EXHAUSTED");
            verify(provinciaRepository, never()).save(any());
        }
    }

    @Nested
    @DisplayName("update")
    class Update {

        @Test
        @DisplayName("A provincia that does not exist throws ProvinciaNotFoundException and does not save")
        void missingProvinciaThrowsNotFoundAndDoesNotSave() {
            ProvinciaServiceImpl service = new ProvinciaServiceImpl(provinciaRepository, comunidadRepository, municipioRepository);
            when(provinciaRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.update(99L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), 1L))
                    .isInstanceOf(ProvinciaNotFoundException.class)
                    .hasMessage("No existe la provincia con id 99")
                    .hasFieldOrPropertyWithValue("code", "PROVINCIA_NOT_FOUND");
            verify(provinciaRepository, never()).save(any());
        }

        @Test
        @DisplayName("To a comunidad that does not exist throws ComunidadNotFoundException and does not save")
        void toMissingComunidadThrowsNotFoundAndDoesNotSave() {
            ProvinciaServiceImpl service = new ProvinciaServiceImpl(provinciaRepository, comunidadRepository, municipioRepository);
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia almeria = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia);
            when(provinciaRepository.find(4L)).thenReturn(Optional.of(almeria));
            when(comunidadRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.update(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), 99L))
                    .isInstanceOf(ComunidadNotFoundException.class)
                    .hasMessage("No existe la comunidad autónoma con id 99")
                    .hasFieldOrPropertyWithValue("code", "COMUNIDAD_NOT_FOUND");
            verify(provinciaRepository, never()).save(any());
        }

        @Test
        @DisplayName("To another comunidad changes the comunidad and saves the provincia")
        void toAnotherComunidadChangesComunidadAndSaves() {
            ProvinciaServiceImpl service = new ProvinciaServiceImpl(provinciaRepository, comunidadRepository, municipioRepository);
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Comunidad aragon = Comunidad.reconstitute(2L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón"));
            Provincia provincia = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia);
            when(provinciaRepository.find(4L)).thenReturn(Optional.of(provincia));
            when(comunidadRepository.find(2L)).thenReturn(Optional.of(aragon));
            when(provinciaRepository.save(provincia)).thenReturn(provincia);

            Provincia updated = service.update(4L, new ProvinciaCodigo("22"), new TerritorioNombre("Huesca"), 2L);

            assertThat(updated.getId()).isEqualTo(4L);
            assertThat(updated.getCodigo()).isEqualTo(new ProvinciaCodigo("22"));
            assertThat(updated.getNombre()).isEqualTo(new TerritorioNombre("Huesca"));
            assertThat(updated.getComunidad()).isSameAs(aragon);
            verify(provinciaRepository).save(provincia);
        }
    }

    @Nested
    @DisplayName("delete")
    class Delete {

        @Test
        @DisplayName("A provincia that does not exist throws ProvinciaNotFoundException and does not delete")
        void missingProvinciaThrowsNotFoundAndDoesNotDelete() {
            ProvinciaServiceImpl service = new ProvinciaServiceImpl(provinciaRepository, comunidadRepository, municipioRepository);
            when(provinciaRepository.exists(99L)).thenReturn(false);

            assertThatThrownBy(() -> service.delete(99L))
                    .isInstanceOf(ProvinciaNotFoundException.class)
                    .hasMessage("No existe la provincia con id 99")
                    .hasFieldOrPropertyWithValue("code", "PROVINCIA_NOT_FOUND");
            verify(provinciaRepository, never()).delete(anyLong());
        }

        @Test
        @DisplayName("A provincia with municipios cannot be deleted")
        void provinciaWithMunicipiosCannotBeDeleted() {
            ProvinciaServiceImpl service = new ProvinciaServiceImpl(provinciaRepository, comunidadRepository, municipioRepository);
            when(provinciaRepository.exists(4L)).thenReturn(true);
            when(municipioRepository.existsInProvincia(4L)).thenReturn(true);

            assertThatThrownBy(() -> service.delete(4L))
                    .isInstanceOf(TerritorioHasChildrenException.class)
                    .hasMessage("La provincia tiene municipios")
                    .hasFieldOrPropertyWithValue("code", "TERRITORIO_HAS_CHILDREN");
            verify(provinciaRepository, never()).delete(anyLong());
        }

        @Test
        @DisplayName("A provincia without municipios is deleted")
        void provinciaWithoutMunicipiosIsDeleted() {
            ProvinciaServiceImpl service = new ProvinciaServiceImpl(provinciaRepository, comunidadRepository, municipioRepository);
            when(provinciaRepository.exists(4L)).thenReturn(true);
            when(municipioRepository.existsInProvincia(4L)).thenReturn(false);

            service.delete(4L);

            verify(provinciaRepository).delete(4L);
        }
    }
}
