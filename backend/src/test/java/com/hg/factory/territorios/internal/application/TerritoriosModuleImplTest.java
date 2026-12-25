package com.hg.factory.territorios.internal.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.hg.factory.territorios.dto.ComunidadSummary;
import com.hg.factory.territorios.dto.MunicipioSummary;
import com.hg.factory.territorios.dto.ProvinciaSummary;
import com.hg.factory.territorios.internal.application.mapper.ComunidadUseCaseMapper;
import com.hg.factory.territorios.internal.application.mapper.MunicipioUseCaseMapper;
import com.hg.factory.territorios.internal.application.mapper.ProvinciaUseCaseMapper;
import com.hg.factory.territorios.internal.application.usecase.ComunidadUseCase;
import com.hg.factory.territorios.internal.application.usecase.MunicipioUseCase;
import com.hg.factory.territorios.internal.application.usecase.ProvinciaUseCase;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.domain.exception.ComunidadNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.MunicipioNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.ProvinciaNotFoundException;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TerritoriosModuleImplTest {

    @Mock private ComunidadUseCase comunidadUseCase;

    @Mock private ProvinciaUseCase provinciaUseCase;

    @Mock private MunicipioUseCase municipioUseCase;

    @Mock private ComunidadUseCaseMapper comunidadMapper;

    @Mock private ProvinciaUseCaseMapper provinciaMapper;

    @Mock private MunicipioUseCaseMapper municipioMapper;

    @Nested
    @DisplayName("getComunidad")
    class GetComunidad {

        @Test
        @DisplayName("Returns what the mapper gives for the comunidad of the use case")
        void returnsMappedComunidad() {
            TerritoriosModuleImpl module =
                    new TerritoriosModuleImpl(
                            comunidadUseCase,
                            provinciaUseCase,
                            municipioUseCase,
                            comunidadMapper,
                            provinciaMapper,
                            municipioMapper);
            ComunidadResult result = andaluciaResult();
            ComunidadSummary summary = andaluciaSummary();
            when(comunidadUseCase.get(1L)).thenReturn(result);
            when(comunidadMapper.toSummary(result)).thenReturn(summary);

            assertThat(module.getComunidad(1L)).isSameAs(summary);
        }

        @Test
        @DisplayName("A ComunidadNotFoundException of the use case comes out unchanged")
        void comunidadNotFoundComesOutUnchanged() {
            TerritoriosModuleImpl module =
                    new TerritoriosModuleImpl(
                            comunidadUseCase,
                            provinciaUseCase,
                            municipioUseCase,
                            comunidadMapper,
                            provinciaMapper,
                            municipioMapper);
            ComunidadNotFoundException notFound = new ComunidadNotFoundException(99L);
            when(comunidadUseCase.get(99L)).thenThrow(notFound);

            assertThatThrownBy(() -> module.getComunidad(99L)).isSameAs(notFound);
            verifyNoInteractions(comunidadMapper);
        }
    }

    @Nested
    @DisplayName("getProvincia")
    class GetProvincia {

        @Test
        @DisplayName("Returns what the mapper gives for the provincia of the use case")
        void returnsMappedProvincia() {
            TerritoriosModuleImpl module =
                    new TerritoriosModuleImpl(
                            comunidadUseCase,
                            provinciaUseCase,
                            municipioUseCase,
                            comunidadMapper,
                            provinciaMapper,
                            municipioMapper);
            ProvinciaResult result = almeriaResult();
            ProvinciaSummary summary = almeriaSummary();
            when(provinciaUseCase.get(4L)).thenReturn(result);
            when(provinciaMapper.toSummary(result)).thenReturn(summary);

            assertThat(module.getProvincia(4L)).isSameAs(summary);
        }

        @Test
        @DisplayName("A ProvinciaNotFoundException of the use case comes out unchanged")
        void provinciaNotFoundComesOutUnchanged() {
            TerritoriosModuleImpl module =
                    new TerritoriosModuleImpl(
                            comunidadUseCase,
                            provinciaUseCase,
                            municipioUseCase,
                            comunidadMapper,
                            provinciaMapper,
                            municipioMapper);
            ProvinciaNotFoundException notFound = new ProvinciaNotFoundException(99L);
            when(provinciaUseCase.get(99L)).thenThrow(notFound);

            assertThatThrownBy(() -> module.getProvincia(99L)).isSameAs(notFound);
            verifyNoInteractions(provinciaMapper);
        }
    }

    @Nested
    @DisplayName("getMunicipio")
    class GetMunicipio {

        @Test
        @DisplayName("Returns what the mapper gives for the municipio of the use case")
        void returnsMappedMunicipio() {
            TerritoriosModuleImpl module =
                    new TerritoriosModuleImpl(
                            comunidadUseCase,
                            provinciaUseCase,
                            municipioUseCase,
                            comunidadMapper,
                            provinciaMapper,
                            municipioMapper);
            MunicipioResult result = new MunicipioResult(3L, "04013", "Almería", almeriaResult());
            MunicipioSummary summary = new MunicipioSummary(3L, "04013", "Almería", almeriaSummary());
            when(municipioUseCase.get(3L)).thenReturn(result);
            when(municipioMapper.toSummary(result)).thenReturn(summary);

            assertThat(module.getMunicipio(3L)).isSameAs(summary);
        }

        @Test
        @DisplayName("A MunicipioNotFoundException of the use case comes out unchanged")
        void municipioNotFoundComesOutUnchanged() {
            TerritoriosModuleImpl module =
                    new TerritoriosModuleImpl(
                            comunidadUseCase,
                            provinciaUseCase,
                            municipioUseCase,
                            comunidadMapper,
                            provinciaMapper,
                            municipioMapper);
            MunicipioNotFoundException notFound = new MunicipioNotFoundException(99L);
            when(municipioUseCase.get(99L)).thenThrow(notFound);

            assertThatThrownBy(() -> module.getMunicipio(99L)).isSameAs(notFound);
            verifyNoInteractions(municipioMapper);
        }
    }

    private static ComunidadResult andaluciaResult() {
        return new ComunidadResult(1L, "01", "Andalucía");
    }

    private static ComunidadSummary andaluciaSummary() {
        return new ComunidadSummary(1L, "01", "Andalucía");
    }

    private static ProvinciaResult almeriaResult() {
        return new ProvinciaResult(4L, "04", "Almería", andaluciaResult());
    }

    private static ProvinciaSummary almeriaSummary() {
        return new ProvinciaSummary(4L, "04", "Almería", andaluciaSummary());
    }
}
