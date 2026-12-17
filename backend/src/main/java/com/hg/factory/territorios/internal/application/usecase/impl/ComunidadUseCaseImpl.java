package com.hg.factory.territorios.internal.application.usecase.impl;

import com.hg.factory.territorios.internal.application.mapper.ComunidadUseCaseMapper;
import com.hg.factory.territorios.internal.application.usecase.ComunidadUseCase;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadUpdateCommand;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.domain.service.ComunidadService;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ComunidadUseCaseImpl implements ComunidadUseCase {

    private final ComunidadService service;
    private final ComunidadUseCaseMapper mapper;

    public ComunidadUseCaseImpl(ComunidadService service, ComunidadUseCaseMapper mapper) {
        this.service = service;
        this.mapper = mapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ComunidadResult> list() {
        return mapper.toResults(service.list());
    }

    @Override
    @Transactional(readOnly = true)
    public ComunidadResult get(Long id) {
        return mapper.toResult(service.get(id));
    }

    @Override
    public ComunidadResult create(ComunidadCreateCommand command) {
        ComunidadCodigo codigo = command.codigo() == null ? null : new ComunidadCodigo(command.codigo());
        return mapper.toResult(service.create(
                codigo,
                new TerritorioNombre(command.nombre())));
    }

    @Override
    public ComunidadResult update(Long id, ComunidadUpdateCommand command) {
        return mapper.toResult(service.update(
                id,
                new ComunidadCodigo(command.codigo()),
                new TerritorioNombre(command.nombre())));
    }

    @Override
    public void delete(Long id) {
        service.delete(id);
    }
}
