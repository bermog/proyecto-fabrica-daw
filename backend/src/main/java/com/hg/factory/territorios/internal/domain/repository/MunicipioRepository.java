package com.hg.factory.territorios.internal.domain.repository;

import com.hg.factory.shared.domain.Pagina;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import java.util.Optional;

public interface MunicipioRepository {

    Pagina<Municipio> list(int page, int size);

    Pagina<Municipio> listByProvincia(Long provinciaId, int page, int size);

    Pagina<Municipio> listByComunidad(Long comunidadId, int page, int size);

    Optional<Municipio> find(Long id);

    boolean exists(Long id);

    boolean existsInProvincia(Long provinciaId);

    Optional<MunicipioCodigo> findLastCodigoInProvincia(Long provinciaId);

    Municipio save(Municipio municipio);

    void delete(Long id);
}
