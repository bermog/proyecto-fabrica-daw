package com.hg.factory.territorios.internal.persistence.repository.dao;

import com.hg.factory.territorios.internal.persistence.entity.ComunidadEntity;

import java.util.List;
import java.util.Optional;

public interface ComunidadDao {

    List<ComunidadEntity> findAll();

    Optional<ComunidadEntity> findById(Long id);

    boolean existsById(Long id);

    Optional<String> findLastCodigo();

    ComunidadEntity getReference(Long id);

    ComunidadEntity save(ComunidadEntity entity);

    void deleteById(Long id);
}
