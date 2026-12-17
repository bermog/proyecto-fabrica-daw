package com.hg.factory.territorios;

import com.hg.factory.territorios.dto.ComunidadSummary;
import com.hg.factory.territorios.dto.MunicipioSummary;
import com.hg.factory.territorios.dto.ProvinciaSummary;

/**
 * API pública del módulo de territorios hacia otros módulos. Cada método lanza {@code NotFoundException} si el id
 * no existe.
 */
public interface TerritoriosModule {

    ComunidadSummary getComunidad(Long id);

    ProvinciaSummary getProvincia(Long id);

    MunicipioSummary getMunicipio(Long id);
}
