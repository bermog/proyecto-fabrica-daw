package com.hg.factory.territorios.internal.application.usecase.impl;

import com.hg.factory.territorios.internal.application.mapper.MunicipioUseCaseMapper;
import com.hg.factory.territorios.internal.application.usecase.MunicipioUseCase;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPaginaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioUpdateCommand;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.domain.service.MunicipioService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class MunicipioUseCaseImpl implements MunicipioUseCase {

    private final MunicipioService service;
    private final MunicipioUseCaseMapper mapper;

    public MunicipioUseCaseImpl(MunicipioService service, MunicipioUseCaseMapper mapper) {
        this.service = service;
        this.mapper = mapper;
    }

    @Override
    @Transactional(readOnly = true)
    public MunicipioPaginaResult list(int page, int size) {
        return mapper.toPaginaResult(service.list(page, size));
    }

    @Override
    @Transactional(readOnly = true)
    public MunicipioPaginaResult listByProvincia(Long provinciaId, int page, int size) {
        return mapper.toPaginaResult(service.listByProvincia(provinciaId, page, size));
    }

    @Override
    @Transactional(readOnly = true)
    public MunicipioPaginaResult listByComunidad(Long comunidadId, int page, int size) {
        return mapper.toPaginaResult(service.listByComunidad(comunidadId, page, size));
    }

    @Override
    @Transactional(readOnly = true)
    public MunicipioResult get(Long id) {
        return mapper.toResult(service.get(id));
    }

    @Override
    public MunicipioResult create(MunicipioCreateCommand command) {
        MunicipioCodigo codigo = command.codigo() == null ? null : new MunicipioCodigo(command.codigo());
        return mapper.toResult(service.create(
                codigo,
                new TerritorioNombre(command.nombre()),
                command.provinciaId()));
    }

    @Override
    public MunicipioResult update(Long id, MunicipioUpdateCommand command) {
        return mapper.toResult(service.update(
                id,
                new MunicipioCodigo(command.codigo()),
                new TerritorioNombre(command.nombre()),
                command.provinciaId()));
    }

    @Override
    public void delete(Long id) {
        service.delete(id);
    }
}
