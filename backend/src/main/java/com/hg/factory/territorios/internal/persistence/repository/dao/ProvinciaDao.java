package com.hg.factory.territorios.internal.persistence.repository.dao;

import com.hg.factory.territorios.internal.persistence.entity.ProvinciaEntity;

import java.util.List;
import java.util.Optional;

public interface ProvinciaDao {

    List<ProvinciaEntity> findAll();

    List<ProvinciaEntity> findByComunidad(Long comunidadId);

    Optional<ProvinciaEntity> findById(Long id);

    boolean existsById(Long id);

    boolean existsByComunidad(Long comunidadId);

    Optional<String> findLastCodigo();

    ProvinciaEntity getReference(Long id);

    ProvinciaEntity save(ProvinciaEntity entity);

    void deleteById(Long id);
}
