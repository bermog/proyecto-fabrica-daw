package com.hg.factory.territorios.internal.domain.repository;

import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;

import java.util.List;
import java.util.Optional;

public interface ProvinciaRepository {

    List<Provincia> list();

    List<Provincia> listByComunidad(Long comunidadId);

    Optional<Provincia> find(Long id);

    boolean exists(Long id);

    boolean existsInComunidad(Long comunidadId);

    Optional<ProvinciaCodigo> findLastCodigo();

    Provincia save(Provincia provincia);

    void delete(Long id);
}
