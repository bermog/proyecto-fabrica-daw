package com.hg.factory.territorios.internal.domain.repository;

import com.hg.factory.shared.domain.Page;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;

import java.util.Optional;

public interface MunicipioRepository {

    Page<Municipio> list(int page, int size);

    Page<Municipio> listByProvincia(Long provinciaId, int page, int size);

    Page<Municipio> listByComunidad(Long comunidadId, int page, int size);

    Optional<Municipio> find(Long id);

    boolean exists(Long id);

    boolean existsInProvincia(Long provinciaId);

    Optional<MunicipioCodigo> findLastCodigoInProvincia(Long provinciaId);

    Municipio save(Municipio municipio);

    void delete(Long id);
}
