package com.hg.factory.territorios.internal.application.mapper;

import com.hg.factory.shared.domain.Pagina;
import com.hg.factory.shared.mapper.MapStructConfig;
import com.hg.factory.territorios.dto.MunicipioSummary;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPaginaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import java.util.List;
import org.mapstruct.Mapper;

@Mapper(config = MapStructConfig.class)
public interface MunicipioUseCaseMapper {

    MunicipioResult toResult(Municipio municipio);

    List<MunicipioResult> toResults(List<Municipio> municipios);

    MunicipioSummary toSummary(MunicipioResult result);

    default MunicipioPaginaResult toPaginaResult(Pagina<Municipio> pagina) {
        return new MunicipioPaginaResult(
                toResults(pagina.contenido()),
                pagina.numero(),
                pagina.tamano(),
                pagina.totalElementos(),
                pagina.totalPaginas());
    }
}
