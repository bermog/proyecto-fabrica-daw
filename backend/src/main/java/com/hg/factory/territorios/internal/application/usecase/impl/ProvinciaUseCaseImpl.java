package com.hg.factory.territorios.internal.application.usecase.impl;

import com.hg.factory.territorios.internal.application.mapper.ProvinciaUseCaseMapper;
import com.hg.factory.territorios.internal.application.usecase.ProvinciaUseCase;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaUpdateCommand;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.domain.service.ProvinciaService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProvinciaUseCaseImpl implements ProvinciaUseCase {

    private final ProvinciaService service;
    private final ProvinciaUseCaseMapper mapper;

    public ProvinciaUseCaseImpl(ProvinciaService service, ProvinciaUseCaseMapper mapper) {
        this.service = service;
        this.mapper = mapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProvinciaResult> list() {
        return mapper.toResults(service.list());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProvinciaResult> listByComunidad(Long comunidadId) {
        return mapper.toResults(service.listByComunidad(comunidadId));
    }

    @Override
    @Transactional(readOnly = true)
    public ProvinciaResult get(Long id) {
        return mapper.toResult(service.get(id));
    }

    @Override
    public ProvinciaResult create(ProvinciaCreateCommand command) {
        ProvinciaCodigo codigo = command.codigo() == null ? null : new ProvinciaCodigo(command.codigo());
        return mapper.toResult(service.create(codigo, new TerritorioNombre(command.nombre()), command.comunidadId()));
    }

    @Override
    public ProvinciaResult update(Long id, ProvinciaUpdateCommand command) {
        return mapper.toResult(
                service.update(
                        id,
                        new ProvinciaCodigo(command.codigo()),
                        new TerritorioNombre(command.nombre()),
                        command.comunidadId()));
    }

    @Override
    public void delete(Long id) {
        service.delete(id);
    }
}
