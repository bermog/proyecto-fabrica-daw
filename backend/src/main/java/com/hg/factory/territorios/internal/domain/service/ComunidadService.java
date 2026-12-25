package com.hg.factory.territorios.internal.domain.service;

import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;

import java.util.List;

public interface ComunidadService {

    List<Comunidad> list();

    Comunidad get(Long id);

    Comunidad create(ComunidadCodigo codigo, TerritorioNombre nombre);

    Comunidad update(Long id, ComunidadCodigo codigo, TerritorioNombre nombre);

    void delete(Long id);
}
