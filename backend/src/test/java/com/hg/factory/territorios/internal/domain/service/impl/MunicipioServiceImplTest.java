package com.hg.factory.territorios.internal.domain.service.impl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hg.factory.territorios.internal.domain.exception.CodigoExhaustedException;
import com.hg.factory.territorios.internal.domain.exception.MunicipioNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.ProvinciaNotFoundException;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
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
class MunicipioServiceImplTest {

    @Mock
    private MunicipioRepository municipioRepository;

    @Mock
    private ProvinciaRepository provinciaRepository;

    @Nested
    @DisplayName("listByProvincia")
    class ListByProvincia {

        @Test
        @DisplayName("A provincia that does not exist throws ProvinciaNotFoundException and does not list")
        void missingProvinciaThrowsNotFoundAndDoesNotList() {
            MunicipioServiceImpl service = new MunicipioServiceImpl(municipioRepository, provinciaRepository);
            when(provinciaRepository.exists(99L)).thenReturn(false);

            assertThatThrownBy(() -> service.listByProvincia(99L, 0, 20))
                    .isInstanceOf(ProvinciaNotFoundException.class)
                    .hasMessage("No existe la provincia con id 99");
            verify(municipioRepository, never()).listByProvincia(anyLong(), anyInt(), anyInt());
        }
    }

    @Nested
    @DisplayName("get")
    class Get {

        @Test
        @DisplayName("A municipio that does not exist throws MunicipioNotFoundException")
        void missingMunicipioThrowsNotFound() {
            MunicipioServiceImpl service = new MunicipioServiceImpl(municipioRepository, provinciaRepository);
            when(municipioRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.get(99L))
                    .isInstanceOf(MunicipioNotFoundException.class)
                    .hasMessage("No existe el municipio con id 99");
        }
    }

    @Nested
    @DisplayName("create")
    class Create {

        @Test
        @DisplayName("In a provincia that does not exist throws ProvinciaNotFoundException and does not save")
        void inMissingProvinciaThrowsNotFoundAndDoesNotSave() {
            MunicipioServiceImpl service = new MunicipioServiceImpl(municipioRepository, provinciaRepository);
            when(provinciaRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.create(new MunicipioCodigo("28001"), new TerritorioNombre("Acebeda, La"), 99L))
                    .isInstanceOf(ProvinciaNotFoundException.class)
                    .hasMessage("No existe la provincia con id 99");
            verify(municipioRepository, never()).save(any());
        }

        @Test
        @DisplayName("Without codigo, in a provincia 28 without municipios, takes 28001")
        void withoutCodigoInProvinciaWithoutMunicipiosTakesFirstOfProvincia() {
            MunicipioServiceImpl service = new MunicipioServiceImpl(municipioRepository, provinciaRepository);
            Comunidad madridComunidad = Comunidad.reconstitute(13L, new ComunidadCodigo("13"), new TerritorioNombre("Comunidad de Madrid"));
            Provincia madrid = Provincia.reconstitute(28L, new ProvinciaCodigo("28"), new TerritorioNombre("Madrid"), madridComunidad);
            when(provinciaRepository.find(28L)).thenReturn(Optional.of(madrid));
            when(municipioRepository.findLastCodigoInProvincia(28L)).thenReturn(Optional.empty());
            when(municipioRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

            Municipio municipio = service.create(null, new TerritorioNombre("Acebeda, La"), 28L);

            assertThat(municipio.getCodigo()).isEqualTo(new MunicipioCodigo("28001"));
            assertThat(municipio.getProvincia()).isSameAs(madrid);
        }

        @Test
        @DisplayName("Without codigo, takes the next after the last saved in the provincia")
        void withoutCodigoTakesNextAfterLastSavedInProvincia() {
            MunicipioServiceImpl service = new MunicipioServiceImpl(municipioRepository, provinciaRepository);
            Comunidad madridComunidad = Comunidad.reconstitute(13L, new ComunidadCodigo("13"), new TerritorioNombre("Comunidad de Madrid"));
            Provincia madrid = Provincia.reconstitute(28L, new ProvinciaCodigo("28"), new TerritorioNombre("Madrid"), madridComunidad);
            when(provinciaRepository.find(28L)).thenReturn(Optional.of(madrid));
            when(municipioRepository.findLastCodigoInProvincia(28L)).thenReturn(Optional.of(new MunicipioCodigo("28009")));
            when(municipioRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

            Municipio municipio = service.create(null, new TerritorioNombre("Alcobendas"), 28L);

            assertThat(municipio.getCodigo()).isEqualTo(new MunicipioCodigo("28010"));
        }

        @Test
        @DisplayName("Without codigo, after the last codigo 28999 throws CodigoExhaustedException and does not save")
        void withoutCodigoAfterLastCodigoThrowsExhaustedAndDoesNotSave() {
            MunicipioServiceImpl service = new MunicipioServiceImpl(municipioRepository, provinciaRepository);
            Comunidad madridComunidad = Comunidad.reconstitute(13L, new ComunidadCodigo("13"), new TerritorioNombre("Comunidad de Madrid"));
            Provincia madrid = Provincia.reconstitute(28L, new ProvinciaCodigo("28"), new TerritorioNombre("Madrid"), madridComunidad);
            when(provinciaRepository.find(28L)).thenReturn(Optional.of(madrid));
            when(municipioRepository.findLastCodigoInProvincia(28L)).thenReturn(Optional.of(new MunicipioCodigo("28999")));

            assertThatThrownBy(() -> service.create(null, new TerritorioNombre("Nuevo"), 28L))
                    .isInstanceOf(CodigoExhaustedException.class)
                    .hasMessage("No hay un código después de 28999: indica un código libre");
            verify(municipioRepository, never()).save(any());
        }
    }

    @Nested
    @DisplayName("update")
    class Update {

        @Test
        @DisplayName("A municipio that does not exist throws MunicipioNotFoundException and does not save")
        void missingMunicipioThrowsNotFoundAndDoesNotSave() {
            MunicipioServiceImpl service = new MunicipioServiceImpl(municipioRepository, provinciaRepository);
            when(municipioRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.update(99L, new MunicipioCodigo("28001"), new TerritorioNombre("Acebeda, La"), 28L))
                    .isInstanceOf(MunicipioNotFoundException.class)
                    .hasMessage("No existe el municipio con id 99");
            verify(municipioRepository, never()).save(any());
        }

        @Test
        @DisplayName("To a provincia that does not exist throws ProvinciaNotFoundException and does not save")
        void toMissingProvinciaThrowsNotFoundAndDoesNotSave() {
            MunicipioServiceImpl service = new MunicipioServiceImpl(municipioRepository, provinciaRepository);
            Comunidad madridComunidad = Comunidad.reconstitute(13L, new ComunidadCodigo("13"), new TerritorioNombre("Comunidad de Madrid"));
            Provincia madrid = Provincia.reconstitute(28L, new ProvinciaCodigo("28"), new TerritorioNombre("Madrid"), madridComunidad);
            Municipio municipio = Municipio.reconstitute(1L, new MunicipioCodigo("28001"), new TerritorioNombre("Acebeda, La"), madrid);
            when(municipioRepository.find(1L)).thenReturn(Optional.of(municipio));
            when(provinciaRepository.find(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> service.update(1L, new MunicipioCodigo("28001"), new TerritorioNombre("Acebeda, La"), 99L))
                    .isInstanceOf(ProvinciaNotFoundException.class)
                    .hasMessage("No existe la provincia con id 99");
            verify(municipioRepository, never()).save(any());
        }

        @Test
        @DisplayName("To another provincia changes the provincia and saves the municipio")
        void toAnotherProvinciaChangesProvinciaAndSaves() {
            MunicipioServiceImpl service = new MunicipioServiceImpl(municipioRepository, provinciaRepository);
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia almeria = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia);
            Provincia cadiz = Provincia.reconstitute(11L, new ProvinciaCodigo("11"), new TerritorioNombre("Cádiz"), andalucia);
            Municipio municipio = Municipio.reconstitute(40L, new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), almeria);
            when(municipioRepository.find(40L)).thenReturn(Optional.of(municipio));
            when(provinciaRepository.find(11L)).thenReturn(Optional.of(cadiz));
            when(municipioRepository.save(municipio)).thenReturn(municipio);

            Municipio updated = service.update(40L, new MunicipioCodigo("11001"), new TerritorioNombre("Alcalá de los Gazules"), 11L);

            assertThat(updated.getId()).isEqualTo(40L);
            assertThat(updated.getCodigo()).isEqualTo(new MunicipioCodigo("11001"));
            assertThat(updated.getNombre()).isEqualTo(new TerritorioNombre("Alcalá de los Gazules"));
            assertThat(updated.getProvincia()).isSameAs(cadiz);
            verify(municipioRepository).save(municipio);
        }
    }

    @Nested
    @DisplayName("delete")
    class Delete {

        @Test
        @DisplayName("A municipio that does not exist throws MunicipioNotFoundException and does not delete")
        void missingMunicipioThrowsNotFoundAndDoesNotDelete() {
            MunicipioServiceImpl service = new MunicipioServiceImpl(municipioRepository, provinciaRepository);
            when(municipioRepository.exists(99L)).thenReturn(false);

            assertThatThrownBy(() -> service.delete(99L))
                    .isInstanceOf(MunicipioNotFoundException.class)
                    .hasMessage("No existe el municipio con id 99");
            verify(municipioRepository, never()).delete(anyLong());
        }

        @Test
        @DisplayName("An existing municipio is deleted")
        void existingMunicipioIsDeleted() {
            MunicipioServiceImpl service = new MunicipioServiceImpl(municipioRepository, provinciaRepository);
            when(municipioRepository.exists(40L)).thenReturn(true);

            service.delete(40L);

            verify(municipioRepository).delete(40L);
        }
    }
}
