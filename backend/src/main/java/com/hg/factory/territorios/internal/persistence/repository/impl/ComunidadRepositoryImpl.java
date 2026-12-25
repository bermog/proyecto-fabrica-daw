package com.hg.factory.territorios.internal.persistence.repository.impl;

import com.hg.factory.territorios.internal.domain.exception.CodigoAlreadyExistsException;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.repository.ComunidadRepository;
import com.hg.factory.territorios.internal.persistence.entity.ComunidadEntity;
import com.hg.factory.territorios.internal.persistence.mapper.ComunidadEntityMapper;
import com.hg.factory.territorios.internal.persistence.repository.dao.ComunidadDao;

import org.hibernate.exception.ConstraintViolationException;
import org.hibernate.exception.ConstraintViolationException.ConstraintKind;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class ComunidadRepositoryImpl implements ComunidadRepository {

    private final ComunidadDao dao;
    private final ComunidadEntityMapper mapper;

    public ComunidadRepositoryImpl(ComunidadDao dao, ComunidadEntityMapper mapper) {
        this.dao = dao;
        this.mapper = mapper;
    }

    @Override
    public List<Comunidad> list() {
        return mapper.toModels(dao.findAll());
    }

    @Override
    public Optional<Comunidad> find(Long id) {
        return dao.findById(id).map(mapper::toModel);
    }

    @Override
    public boolean exists(Long id) {
        return dao.existsById(id);
    }

    @Override
    public Optional<ComunidadCodigo> findLastCodigo() {
        return dao.findLastCodigo().map(ComunidadCodigo::new);
    }

    @Override
    public Comunidad save(Comunidad comunidad) {
        ComunidadEntity entity;
        if (comunidad.getId() == null) {
            entity = mapper.toEntity(comunidad);
        } else {
            entity = dao.findById(comunidad.getId()).orElseThrow();
            mapper.update(comunidad, entity);
        }
        try {
            return mapper.toModel(dao.save(entity));
        } catch (DataIntegrityViolationException ex) {
            if (isUniqueViolation(ex)) {
                throw new CodigoAlreadyExistsException("la comunidad autónoma", comunidad.getCodigo().valor());
            }
            throw ex;
        }
    }

    @Override
    public void delete(Long id) {
        dao.deleteById(id);
    }

    private static boolean isUniqueViolation(DataIntegrityViolationException ex) {
        return ex.getCause() instanceof ConstraintViolationException cause && cause.getKind() == ConstraintKind.UNIQUE;
    }
}
