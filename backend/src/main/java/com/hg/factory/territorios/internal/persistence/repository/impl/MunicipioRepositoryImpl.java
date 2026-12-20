package com.hg.factory.territorios.internal.persistence.repository.impl;

import com.hg.factory.shared.domain.Pagina;
import com.hg.factory.territorios.internal.domain.exception.CodigoAlreadyExistsException;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.repository.MunicipioRepository;
import com.hg.factory.territorios.internal.persistence.entity.MunicipioEntity;
import com.hg.factory.territorios.internal.persistence.mapper.MunicipioEntityMapper;
import com.hg.factory.territorios.internal.persistence.repository.dao.MunicipioDao;
import com.hg.factory.territorios.internal.persistence.repository.dao.ProvinciaDao;
import java.util.Optional;
import org.hibernate.exception.ConstraintViolationException;
import org.hibernate.exception.ConstraintViolationException.ConstraintKind;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Repository;

@Repository
public class MunicipioRepositoryImpl implements MunicipioRepository {

    private final MunicipioDao dao;
    private final ProvinciaDao provinciaDao;
    private final MunicipioEntityMapper mapper;

    public MunicipioRepositoryImpl(
            MunicipioDao dao,
            ProvinciaDao provinciaDao,
            MunicipioEntityMapper mapper) {
        this.dao = dao;
        this.provinciaDao = provinciaDao;
        this.mapper = mapper;
    }

    @Override
    public Pagina<Municipio> list(int page, int size) {
        return mapper.toPagina(dao.findPage(page, size), page, size, dao.count());
    }

    @Override
    public Pagina<Municipio> listByProvincia(Long provinciaId, int page, int size) {
        return mapper.toPagina(
                dao.findPageByProvincia(provinciaId, page, size),
                page,
                size,
                dao.countByProvincia(provinciaId));
    }

    @Override
    public Pagina<Municipio> listByComunidad(Long comunidadId, int page, int size) {
        return mapper.toPagina(
                dao.findPageByComunidad(comunidadId, page, size),
                page,
                size,
                dao.countByComunidad(comunidadId));
    }

    @Override
    public Optional<Municipio> find(Long id) {
        return dao.findById(id).map(mapper::toModel);
    }

    @Override
    public boolean exists(Long id) {
        return dao.existsById(id);
    }

    @Override
    public boolean existsInProvincia(Long provinciaId) {
        return dao.existsByProvincia(provinciaId);
    }

    @Override
    public Optional<MunicipioCodigo> findLastCodigoInProvincia(Long provinciaId) {
        return dao.findLastCodigoByProvincia(provinciaId).map(MunicipioCodigo::new);
    }

    @Override
    public Municipio save(Municipio municipio) {
        MunicipioEntity entity;
        if (municipio.getId() == null) {
            entity = mapper.toEntity(municipio);
        } else {
            entity = dao.findById(municipio.getId()).orElseThrow();
            mapper.update(municipio, entity);
        }
        entity.setProvincia(provinciaDao.getReference(municipio.getProvincia().getId()));
        try {
            return mapper.toModel(dao.save(entity));
        } catch (DataIntegrityViolationException ex) {
            if (ex.getCause() instanceof ConstraintViolationException cause
                    && cause.getKind() == ConstraintKind.UNIQUE) {
                throw new CodigoAlreadyExistsException("el municipio", municipio.getCodigo().valor());
            }
            throw ex;
        }
    }

    @Override
    public void delete(Long id) {
        dao.deleteById(id);
    }
}
