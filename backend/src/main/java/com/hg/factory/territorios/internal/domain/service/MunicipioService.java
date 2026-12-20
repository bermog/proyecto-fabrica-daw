package com.hg.factory.territorios.internal.domain.service;

import com.hg.factory.shared.domain.Pagina;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;

public interface MunicipioService {

    Pagina<Municipio> list(int page, int size);

    Pagina<Municipio> listByProvincia(Long provinciaId, int page, int size);

    Pagina<Municipio> listByComunidad(Long comunidadId, int page, int size);

    Municipio get(Long id);

    Municipio create(MunicipioCodigo codigo, TerritorioNombre nombre, Long provinciaId);

    Municipio update(Long id, MunicipioCodigo codigo, TerritorioNombre nombre, Long provinciaId);

    void delete(Long id);
}
