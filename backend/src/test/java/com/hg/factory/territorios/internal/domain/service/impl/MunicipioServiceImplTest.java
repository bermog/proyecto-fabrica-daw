package com.hg.factory.territorios.internal.domain.service.impl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hg.factory.shared.domain.Page;
import com.hg.factory.territorios.internal.domain.exception.CodigoExhaustedException;
import com.hg.factory.territorios.internal.domain.exception.ComunidadNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.MunicipioNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.ProvinciaNotFoundException;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.domain.repository.ComunidadRepository;
import com.hg.factory.territorios.internal.domain.repository.MunicipioRepository;
import com.hg.factory.territorios.internal.domain.repository.ProvinciaRepository;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

@ExtendWith(MockitoExtension.class)
class MunicipioServiceImplTest {

    @Mock private MunicipioRepository municipioRepository;

    @Mock private ProvinciaRepository provinciaRepository;

    @Mock private ComunidadRepository comunidadRepository;

    @Nested
    @DisplayName("listByProvincia")
    class ListByProvincia {

        @Test
        @DisplayName("A provincia that does not exist throws ProvinciaNotFoundException and does not list")
        void missingProvinciaThrowsNotFoundAndDoesNotList() {
            MunicipioServiceImpl service =
                    new MunicipioServiceImpl(municipioRepository, provinciaRepository, comunidadRepository);
            when(provinciaRepository.exists(99L)).thenReturn(false);

            assertThatThrownBy(() -> service.listByProvincia(99L, 0, 20))
                    .isInstanceOf(ProvinciaNotFoundException.class)
                    .hasMessage("No existe la provincia con id 99")
                    .hasFieldOrPropertyWithValue("code", "PROVINCIA_NOT_FOUND");
            verify(municipioRepository, never()).listByProvincia(anyLong(), anyInt(), anyInt());
        }
    }

    @Nested
    @DisplayName("listByComunidad")
    class ListByComunidad {

        @Test
        @DisplayName("Returns the page of the comunidad")
        void returnsPageOfComunidad() {
            MunicipioServiceImpl service =
                    new MunicipioServiceImpl(municipioRepository, provinciaRepository, comunidadRepository);
            Page<Municipio> page = new Page<>(List.of(), 0, 20, 0L, 0);
            when(comunidadRepository.exists(7L)).thenReturn(true);
            when(municipioRepository.listByComunidad(7L, 0, 20)).thenReturn(page);

            assertThat(service.listByComunidad(7L, 0, 20)).isSameAs(page);
        }

        @Test
        @DisplayName("A comunidad that does not exist throws ComunidadNotFoundException and does not list")
        void missingComunidadThrowsNotFoundAndDoesNotList() {
            MunicipioServiceImpl service =
                    new MunicipioServiceImpl(municipioRepository, provinciaRepository, comunidadRepository);
            when(comunidadRepository.exists(99L)).thenReturn(false);

            assertThatThrownBy(() -> service.listByComunidad(99L, 0, 20))
                    .isInstanceOf(ComunidadNotFoundException.class);
            verify(municipioRepository, never()).listByComunidad(anyLong(), anyInt(), anyInt());
        }
    }

    @Nested
    @DisplayName("get")
    class Get {

        @Test
        @DisplayName("A municipio that does not exist throws MunicipioNotFoundException")
        void missingMunicipioThrowsNotFound() {
            MunicipioServiceImpl service =
                    new MunicipioServiceImpl(municipioRepository, provinciaRepository, comunidadRepository);
            when(municipioRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.get(99L))
                    .isInstanceOf(MunicipioNotFoundException.class)
                    .hasMessage("No existe el municipio con id 99")
                    .hasFieldOrPropertyWithValue("code", "MUNICIPIO_NOT_FOUND");
        }
    }

    @Nested
    @DisplayName("create")
    class Create {

        @Test
        @DisplayName("In a provincia that does not exist throws ProvinciaNotFoundException and does not save")
        void inMissingProvinciaThrowsNotFoundAndDoesNotSave() {
            MunicipioServiceImpl service =
                    new MunicipioServiceImpl(municipioRepository, provinciaRepository, comunidadRepository);
            when(provinciaRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.create(new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), 99L))
                    .isInstanceOf(ProvinciaNotFoundException.class)
                    .hasMessage("No existe la provincia con id 99")
                    .hasFieldOrPropertyWithValue("code", "PROVINCIA_NOT_FOUND");
            verify(municipioRepository, never()).save(any());
        }

        @Test
        @DisplayName("Without codigo, in a provincia 04 without municipios, takes 04001")
        void withoutCodigoInProvinciaWithoutMunicipiosTakesFirstOfProvincia() {
            MunicipioServiceImpl service =
                    new MunicipioServiceImpl(municipioRepository, provinciaRepository, comunidadRepository);
            Provincia almeria = almeria();
            when(provinciaRepository.find(4L)).thenReturn(Optional.of(almeria));
            when(municipioRepository.findLastCodigoInProvincia(4L)).thenReturn(Optional.empty());
            when(municipioRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

            Municipio municipio = service.create(null, new TerritorioNombre("Abla"), 4L);

            assertThat(municipio.getCodigo()).isEqualTo(new MunicipioCodigo("04001"));
            assertThat(municipio.getProvincia()).isSameAs(almeria);
        }

        @Test
        @DisplayName("Without codigo, takes the next after the last saved in the provincia")
        void withoutCodigoTakesNextAfterLastSavedInProvincia() {
            MunicipioServiceImpl service =
                    new MunicipioServiceImpl(municipioRepository, provinciaRepository, comunidadRepository);
            when(provinciaRepository.find(4L)).thenReturn(Optional.of(almeria()));
            when(municipioRepository.findLastCodigoInProvincia(4L))
                    .thenReturn(Optional.of(new MunicipioCodigo("04009")));
            when(municipioRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

            Municipio municipio = service.create(null, new TerritorioNombre("Abrucena"), 4L);

            assertThat(municipio.getCodigo()).isEqualTo(new MunicipioCodigo("04010"));
        }

        @Test
        @DisplayName("Without codigo, after the last codigo 04999 throws CodigoExhaustedException and does not save")
        void withoutCodigoAfterLastCodigoThrowsExhaustedAndDoesNotSave() {
            MunicipioServiceImpl service =
                    new MunicipioServiceImpl(municipioRepository, provinciaRepository, comunidadRepository);
            when(provinciaRepository.find(4L)).thenReturn(Optional.of(almeria()));
            when(municipioRepository.findLastCodigoInProvincia(4L))
                    .thenReturn(Optional.of(new MunicipioCodigo("04999")));

            assertThatThrownBy(() -> service.create(null, new TerritorioNombre("Nuevo"), 4L))
                    .isInstanceOf(CodigoExhaustedException.class)
                    .hasMessage("No hay un código después de 04999: indica un código libre")
                    .hasFieldOrPropertyWithValue("code", "CODIGO_EXHAUSTED");
            verify(municipioRepository, never()).save(any());
        }
    }

    @Nested
    @DisplayName("update")
    class Update {

        @Test
        @DisplayName("A municipio that does not exist throws MunicipioNotFoundException and does not save")
        void missingMunicipioThrowsNotFoundAndDoesNotSave() {
            MunicipioServiceImpl service =
                    new MunicipioServiceImpl(municipioRepository, provinciaRepository, comunidadRepository);
            when(municipioRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(
                            () -> service.update(99L, new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), 4L))
                    .isInstanceOf(MunicipioNotFoundException.class)
                    .hasMessage("No existe el municipio con id 99")
                    .hasFieldOrPropertyWithValue("code", "MUNICIPIO_NOT_FOUND");
            verify(municipioRepository, never()).save(any());
        }

        @Test
        @DisplayName("To a provincia that does not exist throws ProvinciaNotFoundException and does not save")
        void toMissingProvinciaThrowsNotFoundAndDoesNotSave() {
            MunicipioServiceImpl service =
                    new MunicipioServiceImpl(municipioRepository, provinciaRepository, comunidadRepository);
            when(municipioRepository.find(40L)).thenReturn(Optional.of(abla()));
            when(provinciaRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(
                            () -> service.update(40L, new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), 99L))
                    .isInstanceOf(ProvinciaNotFoundException.class)
                    .hasMessage("No existe la provincia con id 99")
                    .hasFieldOrPropertyWithValue("code", "PROVINCIA_NOT_FOUND");
            verify(municipioRepository, never()).save(any());
        }

        @Test
        @DisplayName("To another provincia changes the provincia and saves the municipio")
        void toAnotherProvinciaChangesProvinciaAndSaves() {
            MunicipioServiceImpl service =
                    new MunicipioServiceImpl(municipioRepository, provinciaRepository, comunidadRepository);
            Comunidad aragon = Comunidad.reconstitute(2L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón"));
            Provincia huesca =
                    Provincia.reconstitute(22L, new ProvinciaCodigo("22"), new TerritorioNombre("Huesca"), aragon);
            Municipio municipio = abla();
            when(municipioRepository.find(40L)).thenReturn(Optional.of(municipio));
            when(provinciaRepository.find(22L)).thenReturn(Optional.of(huesca));
            when(municipioRepository.save(municipio)).thenReturn(municipio);

            Municipio updated = service.update(40L, new MunicipioCodigo("22001"), new TerritorioNombre("Abiego"), 22L);

            assertThat(updated.getId()).isEqualTo(40L);
            assertThat(updated.getCodigo()).isEqualTo(new MunicipioCodigo("22001"));
            assertThat(updated.getNombre()).isEqualTo(new TerritorioNombre("Abiego"));
            assertThat(updated.getProvincia()).isSameAs(huesca);
            verify(municipioRepository).save(municipio);
        }
    }

    @Nested
    @DisplayName("delete")
    class Delete {

        @Test
        @DisplayName("A municipio that does not exist throws MunicipioNotFoundException and does not delete")
        void missingMunicipioThrowsNotFoundAndDoesNotDelete() {
            MunicipioServiceImpl service =
                    new MunicipioServiceImpl(municipioRepository, provinciaRepository, comunidadRepository);
            when(municipioRepository.exists(99L)).thenReturn(false);

            assertThatThrownBy(() -> service.delete(99L))
                    .isInstanceOf(MunicipioNotFoundException.class)
                    .hasMessage("No existe el municipio con id 99")
                    .hasFieldOrPropertyWithValue("code", "MUNICIPIO_NOT_FOUND");
            verify(municipioRepository, never()).delete(anyLong());
        }

        @Test
        @DisplayName("An existing municipio is deleted")
        void existingMunicipioIsDeleted() {
            MunicipioServiceImpl service =
                    new MunicipioServiceImpl(municipioRepository, provinciaRepository, comunidadRepository);
            when(municipioRepository.exists(40L)).thenReturn(true);

            service.delete(40L);

            verify(municipioRepository).delete(40L);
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
}
