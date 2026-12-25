package com.hg.factory.territorios.internal.domain.service;

import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;

import java.util.List;

public interface ProvinciaService {

    List<Provincia> list();

    List<Provincia> listByComunidad(Long comunidadId);

    Provincia get(Long id);

    Provincia create(ProvinciaCodigo codigo, TerritorioNombre nombre, Long comunidadId);

    Provincia update(Long id, ProvinciaCodigo codigo, TerritorioNombre nombre, Long comunidadId);

    void delete(Long id);
}
