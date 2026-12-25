package com.hg.factory.territorios.internal.domain.service;

import com.hg.factory.shared.domain.Page;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;

public interface MunicipioService {

    Page<Municipio> list(int page, int size);

    Page<Municipio> listByProvincia(Long provinciaId, int page, int size);

    Page<Municipio> listByComunidad(Long comunidadId, int page, int size);

    Municipio get(Long id);

    Municipio create(MunicipioCodigo codigo, TerritorioNombre nombre, Long provinciaId);

    Municipio update(Long id, MunicipioCodigo codigo, TerritorioNombre nombre, Long provinciaId);

    void delete(Long id);
}
