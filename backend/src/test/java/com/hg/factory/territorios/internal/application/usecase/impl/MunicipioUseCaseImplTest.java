package com.hg.factory.territorios.internal.application.usecase.impl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.hg.factory.shared.domain.Pagina;
import com.hg.factory.shared.exception.DomainValidationException;
import com.hg.factory.territorios.internal.application.mapper.MunicipioUseCaseMapper;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPaginaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioUpdateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.domain.exception.ProvinciaNotFoundException;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.domain.service.MunicipioService;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class MunicipioUseCaseImplTest {

    @Mock
    private MunicipioService service;

    @Mock
    private MunicipioUseCaseMapper mapper;

    @Nested
    @DisplayName("create")
    class Create {

        @Test
        @DisplayName("Without codigo, passes a null codigo to the service")
        void withoutCodigoPassesNullCodigo() {
            MunicipioUseCaseImpl useCase = new MunicipioUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            Municipio municipio = Municipio.reconstitute(10L, new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), provincia);
            MunicipioResult result = new MunicipioResult(10L, "04001", "Abla", new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía")));
            when(service.create(null, new TerritorioNombre("Abla"), 4L)).thenReturn(municipio);
            when(mapper.toResult(municipio)).thenReturn(result);

            MunicipioResult created = useCase.create(new MunicipioCreateCommand(null, "Abla", 4L));

            assertThat(created).isSameAs(result);
            verify(service).create(null, new TerritorioNombre("Abla"), 4L);
        }

        @Test
        @DisplayName("With codigo, passes the codigo as a value object to the service")
        void withCodigoPassesCodigoValueObject() {
            MunicipioUseCaseImpl useCase = new MunicipioUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            Municipio municipio = Municipio.reconstitute(10L, new MunicipioCodigo("04002"), new TerritorioNombre("Abrucena"), provincia);
            MunicipioResult result = new MunicipioResult(10L, "04002", "Abrucena", new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía")));
            when(service.create(new MunicipioCodigo("04002"), new TerritorioNombre("Abrucena"), 4L)).thenReturn(municipio);
            when(mapper.toResult(municipio)).thenReturn(result);

            MunicipioResult created = useCase.create(new MunicipioCreateCommand("04002", "Abrucena", 4L));

            assertThat(created).isSameAs(result);
            verify(service).create(new MunicipioCodigo("04002"), new TerritorioNombre("Abrucena"), 4L);
        }

        @Test
        @DisplayName("With an invalid codigo throws DomainValidationException and does not call the service")
        void withInvalidCodigoThrowsAndDoesNotCallService() {
            MunicipioUseCaseImpl useCase = new MunicipioUseCaseImpl(service, mapper);

            assertThatThrownBy(() -> useCase.create(new MunicipioCreateCommand("0400", "Abla", 4L)))
                    .isInstanceOf(DomainValidationException.class)
                    .hasMessage("El código del municipio tiene que tener 5 dígitos")
                    .hasFieldOrPropertyWithValue("code", "INVALID_DATA");
            verifyNoInteractions(service);
        }

        @Test
        @DisplayName("With an invalid nombre throws DomainValidationException and does not call the service")
        void withInvalidNombreThrowsAndDoesNotCallService() {
            MunicipioUseCaseImpl useCase = new MunicipioUseCaseImpl(service, mapper);

            assertThatThrownBy(() -> useCase.create(new MunicipioCreateCommand("04001", " ", 4L)))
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
            MunicipioUseCaseImpl useCase = new MunicipioUseCaseImpl(service, mapper);

            assertThatThrownBy(() -> useCase.update(10L, new MunicipioUpdateCommand(null, "Abla", 4L)))
                    .isInstanceOf(DomainValidationException.class)
                    .hasMessage("El código del municipio tiene que tener 5 dígitos")
                    .hasFieldOrPropertyWithValue("code", "INVALID_DATA");
            verifyNoInteractions(service);
        }

        @Test
        @DisplayName("Passes the id, the value objects and the id of the provincia to the service")
        void passesIdValueObjectsAndProvinciaId() {
            MunicipioUseCaseImpl useCase = new MunicipioUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(2L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón"));
            Provincia provincia = Provincia.reconstitute(22L, new ProvinciaCodigo("22"), new TerritorioNombre("Huesca"), comunidad);
            Municipio municipio = Municipio.reconstitute(10L, new MunicipioCodigo("22125"), new TerritorioNombre("Huesca"), provincia);
            MunicipioResult result = new MunicipioResult(10L, "22125", "Huesca", new ProvinciaResult(22L, "22", "Huesca", new ComunidadResult(2L, "02", "Aragón")));
            when(service.update(10L, new MunicipioCodigo("22125"), new TerritorioNombre("Huesca"), 22L)).thenReturn(municipio);
            when(mapper.toResult(municipio)).thenReturn(result);

            MunicipioResult updated = useCase.update(10L, new MunicipioUpdateCommand("22125", "Huesca", 22L));

            assertThat(updated).isSameAs(result);
            verify(service).update(10L, new MunicipioCodigo("22125"), new TerritorioNombre("Huesca"), 22L);
        }
    }

    @Nested
    @DisplayName("get")
    class Get {

        @Test
        @DisplayName("Returns what the mapper gives for the municipio of the service")
        void returnsMappedMunicipio() {
            MunicipioUseCaseImpl useCase = new MunicipioUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            Municipio municipio = Municipio.reconstitute(10L, new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), provincia);
            MunicipioResult result = new MunicipioResult(10L, "04001", "Abla", new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía")));
            when(service.get(10L)).thenReturn(municipio);
            when(mapper.toResult(municipio)).thenReturn(result);

            assertThat(useCase.get(10L)).isSameAs(result);
        }
    }

    @Nested
    @DisplayName("list")
    class ListAll {

        @Test
        @DisplayName("Returns what the mapper gives for the pagina of municipios of the service")
        void returnsMappedPagina() {
            MunicipioUseCaseImpl useCase = new MunicipioUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            Municipio municipio = Municipio.reconstitute(10L, new MunicipioCodigo("04001"), new TerritorioNombre("Abla"), provincia);
            Pagina<Municipio> pagina = new Pagina<>(List.of(municipio), 0, 20, 1L, 1);
            MunicipioPaginaResult result = new MunicipioPaginaResult(
                    List.of(new MunicipioResult(10L, "04001", "Abla", new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía")))), 0, 20, 1L, 1);
            when(service.list(0, 20)).thenReturn(pagina);
            when(mapper.toPaginaResult(pagina)).thenReturn(result);

            assertThat(useCase.list(0, 20)).isSameAs(result);
        }
    }

    @Nested
    @DisplayName("listByComunidad")
    class ListByComunidad {

        @Test
        @DisplayName("Returns what the mapper gives for the pagina of municipios of the comunidad")
        void returnsMappedPagina() {
            MunicipioUseCaseImpl useCase = new MunicipioUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            Municipio municipio = Municipio.reconstitute(11L, new MunicipioCodigo("04002"), new TerritorioNombre("Abrucena"), provincia);
            Pagina<Municipio> pagina = new Pagina<>(List.of(municipio), 1, 1, 2L, 2);
            MunicipioPaginaResult result = new MunicipioPaginaResult(
                    List.of(new MunicipioResult(11L, "04002", "Abrucena", new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía")))), 1, 1, 2L, 2);
            when(service.listByComunidad(1L, 1, 1)).thenReturn(pagina);
            when(mapper.toPaginaResult(pagina)).thenReturn(result);

            assertThat(useCase.listByComunidad(1L, 1, 1)).isSameAs(result);
        }
    }

    @Nested
    @DisplayName("listByProvincia")
    class ListByProvincia {

        @Test
        @DisplayName("Returns what the mapper gives for the pagina of municipios of the provincia")
        void returnsMappedPagina() {
            MunicipioUseCaseImpl useCase = new MunicipioUseCaseImpl(service, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(4L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            Municipio municipio = Municipio.reconstitute(11L, new MunicipioCodigo("04002"), new TerritorioNombre("Abrucena"), provincia);
            Pagina<Municipio> pagina = new Pagina<>(List.of(municipio), 1, 1, 2L, 2);
            MunicipioPaginaResult result = new MunicipioPaginaResult(
                    List.of(new MunicipioResult(11L, "04002", "Abrucena", new ProvinciaResult(4L, "04", "Almería", new ComunidadResult(1L, "01", "Andalucía")))), 1, 1, 2L, 2);
            when(service.listByProvincia(4L, 1, 1)).thenReturn(pagina);
            when(mapper.toPaginaResult(pagina)).thenReturn(result);

            assertThat(useCase.listByProvincia(4L, 1, 1)).isSameAs(result);
        }

        @Test
        @DisplayName("An exception of the service comes out unchanged")
        void serviceExceptionComesOutUnchanged() {
            MunicipioUseCaseImpl useCase = new MunicipioUseCaseImpl(service, mapper);
            ProvinciaNotFoundException notFound = new ProvinciaNotFoundException(99L);
            when(service.listByProvincia(99L, 0, 20)).thenThrow(notFound);

            assertThatThrownBy(() -> useCase.listByProvincia(99L, 0, 20)).isSameAs(notFound);
            verifyNoInteractions(mapper);
        }
    }

    @Nested
    @DisplayName("delete")
    class Delete {

        @Test
        @DisplayName("Delegates to the service")
        void delegatesToService() {
            MunicipioUseCaseImpl useCase = new MunicipioUseCaseImpl(service, mapper);

            useCase.delete(10L);

            verify(service).delete(10L);
        }
    }
}
