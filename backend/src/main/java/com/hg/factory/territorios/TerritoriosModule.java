package com.hg.factory.territorios;

import com.hg.factory.territorios.dto.ComunidadSummary;
import com.hg.factory.territorios.dto.MunicipioSummary;
import com.hg.factory.territorios.dto.ProvinciaSummary;

public interface TerritoriosModule {

    ComunidadSummary getComunidad(Long id);

    ProvinciaSummary getProvincia(Long id);

    MunicipioSummary getMunicipio(Long id);
}
