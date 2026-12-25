package com.hg.factory.territorios.internal.application;

import com.hg.factory.territorios.TerritoriosModule;
import com.hg.factory.territorios.dto.ComunidadSummary;
import com.hg.factory.territorios.dto.MunicipioSummary;
import com.hg.factory.territorios.dto.ProvinciaSummary;
import com.hg.factory.territorios.internal.application.mapper.ComunidadUseCaseMapper;
import com.hg.factory.territorios.internal.application.mapper.MunicipioUseCaseMapper;
import com.hg.factory.territorios.internal.application.mapper.ProvinciaUseCaseMapper;
import com.hg.factory.territorios.internal.application.usecase.ComunidadUseCase;
import com.hg.factory.territorios.internal.application.usecase.MunicipioUseCase;
import com.hg.factory.territorios.internal.application.usecase.ProvinciaUseCase;

import org.springframework.stereotype.Service;

@Service
public class TerritoriosModuleImpl implements TerritoriosModule {

    private final ComunidadUseCase comunidadUseCase;
    private final ProvinciaUseCase provinciaUseCase;
    private final MunicipioUseCase municipioUseCase;
    private final ComunidadUseCaseMapper comunidadMapper;
    private final ProvinciaUseCaseMapper provinciaMapper;
    private final MunicipioUseCaseMapper municipioMapper;

    public TerritoriosModuleImpl(
            ComunidadUseCase comunidadUseCase,
            ProvinciaUseCase provinciaUseCase,
            MunicipioUseCase municipioUseCase,
            ComunidadUseCaseMapper comunidadMapper,
            ProvinciaUseCaseMapper provinciaMapper,
            MunicipioUseCaseMapper municipioMapper) {
        this.comunidadUseCase = comunidadUseCase;
        this.provinciaUseCase = provinciaUseCase;
        this.municipioUseCase = municipioUseCase;
        this.comunidadMapper = comunidadMapper;
        this.provinciaMapper = provinciaMapper;
        this.municipioMapper = municipioMapper;
    }

    @Override
    public ComunidadSummary getComunidad(Long id) {
        return comunidadMapper.toSummary(comunidadUseCase.get(id));
    }

    @Override
    public ProvinciaSummary getProvincia(Long id) {
        return provinciaMapper.toSummary(provinciaUseCase.get(id));
    }

    @Override
    public MunicipioSummary getMunicipio(Long id) {
        return municipioMapper.toSummary(municipioUseCase.get(id));
    }
}
