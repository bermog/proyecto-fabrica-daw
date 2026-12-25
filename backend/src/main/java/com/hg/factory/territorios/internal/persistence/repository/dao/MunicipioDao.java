package com.hg.factory.territorios.internal.persistence.repository.dao;

import com.hg.factory.territorios.internal.persistence.entity.MunicipioEntity;

import java.util.List;
import java.util.Optional;

public interface MunicipioDao {

    List<MunicipioEntity> findPage(int page, int size);

    long count();

    List<MunicipioEntity> findPageByProvincia(Long provinciaId, int page, int size);

    long countByProvincia(Long provinciaId);

    List<MunicipioEntity> findPageByComunidad(Long comunidadId, int page, int size);

    long countByComunidad(Long comunidadId);

    Optional<MunicipioEntity> findById(Long id);

    boolean existsById(Long id);

    boolean existsByProvincia(Long provinciaId);

    Optional<String> findLastCodigoByProvincia(Long provinciaId);

    MunicipioEntity save(MunicipioEntity entity);

    void deleteById(Long id);
}
