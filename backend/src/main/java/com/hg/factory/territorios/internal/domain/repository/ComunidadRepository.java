package com.hg.factory.territorios.internal.domain.repository;

import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;

import java.util.List;
import java.util.Optional;

public interface ComunidadRepository {

    List<Comunidad> list();

    Optional<Comunidad> find(Long id);

    boolean exists(Long id);

    Optional<ComunidadCodigo> findLastCodigo();

    Comunidad save(Comunidad comunidad);

    void delete(Long id);
}
