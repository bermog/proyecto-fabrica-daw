package com.hg.factory.territorios.internal.persistence.repository.impl;

import com.hg.factory.territorios.internal.domain.exception.CodigoAlreadyExistsException;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.repository.ProvinciaRepository;
import com.hg.factory.territorios.internal.persistence.entity.ProvinciaEntity;
import com.hg.factory.territorios.internal.persistence.mapper.ProvinciaEntityMapper;
import com.hg.factory.territorios.internal.persistence.repository.dao.ComunidadDao;
import com.hg.factory.territorios.internal.persistence.repository.dao.ProvinciaDao;

import org.hibernate.exception.ConstraintViolationException;
import org.hibernate.exception.ConstraintViolationException.ConstraintKind;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class ProvinciaRepositoryImpl implements ProvinciaRepository {

    private final ProvinciaDao dao;
    private final ComunidadDao comunidadDao;
    private final ProvinciaEntityMapper mapper;

    public ProvinciaRepositoryImpl(ProvinciaDao dao, ComunidadDao comunidadDao, ProvinciaEntityMapper mapper) {
        this.dao = dao;
        this.comunidadDao = comunidadDao;
        this.mapper = mapper;
    }

    @Override
    public List<Provincia> list() {
        return mapper.toModels(dao.findAll());
    }

    @Override
    public List<Provincia> listByComunidad(Long comunidadId) {
        return mapper.toModels(dao.findByComunidad(comunidadId));
    }

    @Override
    public Optional<Provincia> find(Long id) {
        return dao.findById(id).map(mapper::toModel);
    }

    @Override
    public boolean exists(Long id) {
        return dao.existsById(id);
    }

    @Override
    public boolean existsInComunidad(Long comunidadId) {
        return dao.existsByComunidad(comunidadId);
    }

    @Override
    public Optional<ProvinciaCodigo> findLastCodigo() {
        return dao.findLastCodigo().map(ProvinciaCodigo::new);
    }

    @Override
    public Provincia save(Provincia provincia) {
        ProvinciaEntity entity;
        if (provincia.getId() == null) {
            entity = mapper.toEntity(provincia);
        } else {
            entity = dao.findById(provincia.getId()).orElseThrow();
            mapper.update(provincia, entity);
        }
        entity.setComunidad(comunidadDao.getReference(provincia.getComunidad().getId()));
        try {
            return mapper.toModel(dao.save(entity));
        } catch (DataIntegrityViolationException ex) {
            if (isUniqueViolation(ex)) {
                throw new CodigoAlreadyExistsException("la provincia", provincia.getCodigo().valor());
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
