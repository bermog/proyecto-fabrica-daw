package com.hg.factory.territorios.internal.application.usecase.impl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.hg.factory.shared.exception.DomainValidationException;
import com.hg.factory.territorios.internal.application.mapper.ComunidadUseCaseMapper;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadUpdateCommand;
import com.hg.factory.territorios.internal.domain.exception.ComunidadNotFoundException;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.domain.service.ComunidadService;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ComunidadUseCaseImplTest {

    @Mock
    private ComunidadService service;

    @Mock
    private ComunidadUseCaseMapper mapper;

    @Nested
    @DisplayName("create")
    class Create {

        @Test
        @DisplayName("Without codigo, passes a null codigo to the service")
        void withoutCodigoPassesNullCodigo() {
            ComunidadUseCaseImpl useCase = new ComunidadUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            ComunidadResult result = new ComunidadResult(1L, "01", "Andalucía");
            when(service.create(null, new TerritorioNombre("Andalucía"))).thenReturn(comunidad);
            when(mapper.toResult(comunidad)).thenReturn(result);

            ComunidadResult created = useCase.create(new ComunidadCreateCommand(null, "Andalucía"));

            assertThat(created).isSameAs(result);
            verify(service).create(null, new TerritorioNombre("Andalucía"));
        }

        @Test
        @DisplayName("With codigo, passes the codigo as a value object to the service")
        void withCodigoPassesCodigoValueObject() {
            ComunidadUseCaseImpl useCase = new ComunidadUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("12"), new TerritorioNombre("Galicia"));
            ComunidadResult result = new ComunidadResult(1L, "12", "Galicia");
            when(service.create(new ComunidadCodigo("12"), new TerritorioNombre("Galicia"))).thenReturn(comunidad);
            when(mapper.toResult(comunidad)).thenReturn(result);

            ComunidadResult created = useCase.create(new ComunidadCreateCommand("12", "Galicia"));

            assertThat(created).isSameAs(result);
            verify(service).create(new ComunidadCodigo("12"), new TerritorioNombre("Galicia"));
        }

        @Test
        @DisplayName("With an invalid codigo throws DomainValidationException and does not call the service")
        void withInvalidCodigoThrowsAndDoesNotCallService() {
            ComunidadUseCaseImpl useCase = new ComunidadUseCaseImpl(service, mapper);

            assertThatThrownBy(() -> useCase.create(new ComunidadCreateCommand("1", "Galicia")))
                    .isInstanceOf(DomainValidationException.class)
                    .hasMessage("El código de la comunidad autónoma tiene que tener 2 dígitos")
                    .hasFieldOrPropertyWithValue("code", "INVALID_DATA");
            verifyNoInteractions(service);
        }

        @Test
        @DisplayName("With an invalid nombre throws DomainValidationException and does not call the service")
        void withInvalidNombreThrowsAndDoesNotCallService() {
            ComunidadUseCaseImpl useCase = new ComunidadUseCaseImpl(service, mapper);

            assertThatThrownBy(() -> useCase.create(new ComunidadCreateCommand("12", " ")))
                    .isInstanceOf(DomainValidationException.class)
                    .hasMessage("El nombre es obligatorio y tiene como máximo 100 caracteres")
                    .hasFieldOrPropertyWithValue("code", "INVALID_DATA");
            verifyNoInteractions(service);
        }
    }

    @Nested
    @DisplayName("update")
    class Update {

        @Test
        @DisplayName("With a null codigo throws DomainValidationException and does not call the service")
        void withNullCodigoThrowsAndDoesNotCallService() {
            ComunidadUseCaseImpl useCase = new ComunidadUseCaseImpl(service, mapper);

            assertThatThrownBy(() -> useCase.update(1L, new ComunidadUpdateCommand(null, "Aragón")))
                    .isInstanceOf(DomainValidationException.class)
                    .hasMessage("El código de la comunidad autónoma tiene que tener 2 dígitos")
                    .hasFieldOrPropertyWithValue("code", "INVALID_DATA");
            verifyNoInteractions(service);
        }

        @Test
        @DisplayName("Passes the id and the value objects to the service")
        void passesIdAndValueObjects() {
            ComunidadUseCaseImpl useCase = new ComunidadUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón"));
            ComunidadResult result = new ComunidadResult(1L, "02", "Aragón");
            when(service.update(1L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón"))).thenReturn(comunidad);
            when(mapper.toResult(comunidad)).thenReturn(result);

            ComunidadResult updated = useCase.update(1L, new ComunidadUpdateCommand("02", "Aragón"));

            assertThat(updated).isSameAs(result);
            verify(service).update(1L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón"));
        }
    }

    @Nested
    @DisplayName("get")
    class Get {

        @Test
        @DisplayName("Returns what the mapper gives for the comunidad of the service")
        void returnsMappedComunidad() {
            ComunidadUseCaseImpl useCase = new ComunidadUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            ComunidadResult result = new ComunidadResult(1L, "01", "Andalucía");
            when(service.get(1L)).thenReturn(comunidad);
            when(mapper.toResult(comunidad)).thenReturn(result);

            assertThat(useCase.get(1L)).isSameAs(result);
        }

        @Test
        @DisplayName("An exception of the service comes out unchanged")
        void serviceExceptionComesOutUnchanged() {
            ComunidadUseCaseImpl useCase = new ComunidadUseCaseImpl(service, mapper);
            ComunidadNotFoundException notFound = new ComunidadNotFoundException(99L);
            when(service.get(99L)).thenThrow(notFound);

            assertThatThrownBy(() -> useCase.get(99L)).isSameAs(notFound);
            verifyNoInteractions(mapper);
        }
    }

    @Nested
    @DisplayName("list")
    class ListAll {

        @Test
        @DisplayName("Returns what the mapper gives for the comunidades of the service")
        void returnsMappedComunidades() {
            ComunidadUseCaseImpl useCase = new ComunidadUseCaseImpl(service, mapper);
            List<Comunidad> comunidades = List.of(
                    Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía")),
                    Comunidad.reconstitute(2L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón")));
            List<ComunidadResult> results = List.of(
                    new ComunidadResult(1L, "01", "Andalucía"),
                    new ComunidadResult(2L, "02", "Aragón"));
            when(service.list()).thenReturn(comunidades);
            when(mapper.toResults(comunidades)).thenReturn(results);

            assertThat(useCase.list()).isSameAs(results);
        }
    }

    @Nested
    @DisplayName("delete")
    class Delete {

        @Test
        @DisplayName("Delegates to the service")
        void delegatesToService() {
            ComunidadUseCaseImpl useCase = new ComunidadUseCaseImpl(service, mapper);

            useCase.delete(1L);

            verify(service).delete(1L);
        }
    }
}
