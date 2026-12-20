package com.hg.factory.territorios.internal.application.usecase.impl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.hg.factory.shared.exception.DomainValidationException;
import com.hg.factory.territorios.internal.application.mapper.ProvinciaUseCaseMapper;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaUpdateCommand;
import com.hg.factory.territorios.internal.domain.exception.ComunidadNotFoundException;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.domain.service.ProvinciaService;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ProvinciaUseCaseImplTest {

    @Mock
    private ProvinciaService service;

    @Mock
    private ProvinciaUseCaseMapper mapper;

    @Nested
    @DisplayName("create")
    class Create {

        @Test
        @DisplayName("Without codigo, passes a null codigo to the service")
        void withoutCodigoPassesNullCodigo() {
            ProvinciaUseCaseImpl useCase = new ProvinciaUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            ProvinciaResult result = new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía"));
            when(service.create(null, new TerritorioNombre("Almería"), 1L)).thenReturn(provincia);
            when(mapper.toResult(provincia)).thenReturn(result);

            ProvinciaResult created = useCase.create(new ProvinciaCreateCommand(null, "Almería", 1L));

            assertThat(created).isSameAs(result);
            verify(service).create(null, new TerritorioNombre("Almería"), 1L);
        }

        @Test
        @DisplayName("With codigo, passes the codigo as a value object to the service")
        void withCodigoPassesCodigoValueObject() {
            ProvinciaUseCaseImpl useCase = new ProvinciaUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            ProvinciaResult result = new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía"));
            when(service.create(new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), 1L)).thenReturn(provincia);
            when(mapper.toResult(provincia)).thenReturn(result);

            ProvinciaResult created = useCase.create(new ProvinciaCreateCommand("04", "Almería", 1L));

            assertThat(created).isSameAs(result);
            verify(service).create(new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), 1L);
        }

        @Test
        @DisplayName("With an invalid codigo throws DomainValidationException and does not call the service")
        void withInvalidCodigoThrowsAndDoesNotCallService() {
            ProvinciaUseCaseImpl useCase = new ProvinciaUseCaseImpl(service, mapper);

            assertThatThrownBy(() -> useCase.create(new ProvinciaCreateCommand("4", "Almería", 1L)))
                    .isInstanceOf(DomainValidationException.class)
                    .hasMessage("El código de la provincia tiene que tener 2 dígitos")
                    .hasFieldOrPropertyWithValue("code", "INVALID_DATA");
            verifyNoInteractions(service);
        }

        @Test
        @DisplayName("With an invalid nombre throws DomainValidationException and does not call the service")
        void withInvalidNombreThrowsAndDoesNotCallService() {
            ProvinciaUseCaseImpl useCase = new ProvinciaUseCaseImpl(service, mapper);

            assertThatThrownBy(() -> useCase.create(new ProvinciaCreateCommand("04", " ", 1L)))
                    .isInstanceOf(DomainValidationException.class)
                    .hasMessage("El nombre es obligatorio y tiene como máximo 100 caracteres")
                    .hasFieldOrPropertyWithValue("code", "INVALID_DATA");
            verifyNoInteractions(service);
        }

        @Test
        @DisplayName("An exception of the service comes out unchanged")
        void serviceExceptionComesOutUnchanged() {
            ProvinciaUseCaseImpl useCase = new ProvinciaUseCaseImpl(service, mapper);
            ComunidadNotFoundException notFound = new ComunidadNotFoundException(99L);
            when(service.create(new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), 99L)).thenThrow(notFound);

            assertThatThrownBy(() -> useCase.create(new ProvinciaCreateCommand("04", "Almería", 99L))).isSameAs(notFound);
            verifyNoInteractions(mapper);
        }
    }

    @Nested
    @DisplayName("update")
    class Update {

        @Test
        @DisplayName("With a null codigo throws DomainValidationException and does not call the service")
        void withNullCodigoThrowsAndDoesNotCallService() {
            ProvinciaUseCaseImpl useCase = new ProvinciaUseCaseImpl(service, mapper);

            assertThatThrownBy(() -> useCase.update(4L, new ProvinciaUpdateCommand(null, "Almería", 1L)))
                    .isInstanceOf(DomainValidationException.class)
                    .hasMessage("El código de la provincia tiene que tener 2 dígitos")
                    .hasFieldOrPropertyWithValue("code", "INVALID_DATA");
            verifyNoInteractions(service);
        }

        @Test
        @DisplayName("Passes the id, the value objects and the id of the comunidad to the service")
        void passesIdValueObjectsAndComunidadId() {
            ProvinciaUseCaseImpl useCase = new ProvinciaUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(2L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón"));
            Provincia provincia = Provincia.reconstitute(4L, new ProvinciaCodigo("22"), new TerritorioNombre("Huesca"), comunidad);
            ProvinciaResult result = new ProvinciaResult(4L, "22", "Huesca", new ComunidadResult(2L, "02", "Aragón"));
            when(service.update(4L, new ProvinciaCodigo("22"), new TerritorioNombre("Huesca"), 2L)).thenReturn(provincia);
            when(mapper.toResult(provincia)).thenReturn(result);

            ProvinciaResult updated = useCase.update(4L, new ProvinciaUpdateCommand("22", "Huesca", 2L));

            assertThat(updated).isSameAs(result);
            verify(service).update(4L, new ProvinciaCodigo("22"), new TerritorioNombre("Huesca"), 2L);
        }
    }

    @Nested
    @DisplayName("get")
    class Get {

        @Test
        @DisplayName("Returns what the mapper gives for the provincia of the service")
        void returnsMappedProvincia() {
            ProvinciaUseCaseImpl useCase = new ProvinciaUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            ProvinciaResult result = new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía"));
            when(service.get(4L)).thenReturn(provincia);
            when(mapper.toResult(provincia)).thenReturn(result);

            assertThat(useCase.get(4L)).isSameAs(result);
        }
    }

    @Nested
    @DisplayName("list")
    class ListAll {

        @Test
        @DisplayName("Returns what the mapper gives for the provincias of the service")
        void returnsMappedProvincias() {
            ProvinciaUseCaseImpl useCase = new ProvinciaUseCaseImpl(service, mapper);
            Comunidad andalucia = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Comunidad aragon = Comunidad.reconstitute(2L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón"));
            List<Provincia> provincias = List.of(
                    Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), andalucia),
                    Provincia.reconstitute(22L, new ProvinciaCodigo("22"), new TerritorioNombre("Huesca"), aragon));
            List<ProvinciaResult> results = List.of(
                    new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía")),
                    new ProvinciaResult(22L, "22", "Huesca", new ComunidadResult(2L, "02", "Aragón")));
            when(service.list()).thenReturn(provincias);
            when(mapper.toResults(provincias)).thenReturn(results);

            assertThat(useCase.list()).isSameAs(results);
        }
    }

    @Nested
    @DisplayName("listByComunidad")
    class ListByComunidad {

        @Test
        @DisplayName("Returns what the mapper gives for the provincias of the comunidad")
        void returnsMappedProvincias() {
            ProvinciaUseCaseImpl useCase = new ProvinciaUseCaseImpl(service, mapper);
            Comunidad aragon = Comunidad.reconstitute(2L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón"));
            List<Provincia> provincias = List.of(
                    Provincia.reconstitute(22L, new ProvinciaCodigo("22"), new TerritorioNombre("Huesca"), aragon),
                    Provincia.reconstitute(44L, new ProvinciaCodigo("44"), new TerritorioNombre("Teruel"), aragon));
            List<ProvinciaResult> results = List.of(
                    new ProvinciaResult(22L, "22", "Huesca", new ComunidadResult(2L, "02", "Aragón")),
                    new ProvinciaResult(44L, "44", "Teruel", new ComunidadResult(2L, "02", "Aragón")));
            when(service.listByComunidad(2L)).thenReturn(provincias);
            when(mapper.toResults(provincias)).thenReturn(results);

            assertThat(useCase.listByComunidad(2L)).isSameAs(results);
        }
    }

    @Nested
    @DisplayName("delete")
    class Delete {

        @Test
        @DisplayName("Delegates to the service")
        void delegatesToService() {
            ProvinciaUseCaseImpl useCase = new ProvinciaUseCaseImpl(service, mapper);

            useCase.delete(4L);

            verify(service).delete(4L);
        }
    }
}
