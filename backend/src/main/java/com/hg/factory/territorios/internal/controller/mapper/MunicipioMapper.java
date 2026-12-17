package com.hg.factory.territorios.internal.controller.mapper;

import com.hg.factory.shared.mapper.MapStructConfig;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPaginaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioUpdateCommand;
import com.hg.factory.territorios.internal.controller.dto.MunicipioCreateRequest;
import com.hg.factory.territorios.internal.controller.dto.MunicipioPaginaResponse;
import com.hg.factory.territorios.internal.controller.dto.MunicipioResponse;
import com.hg.factory.territorios.internal.controller.dto.MunicipioUpdateRequest;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(config = MapStructConfig.class)
public interface MunicipioMapper {

    MunicipioCreateCommand toCommand(MunicipioCreateRequest request);

    MunicipioUpdateCommand toCommand(MunicipioUpdateRequest request);

    MunicipioResponse toResponse(MunicipioResult result);

    @Mapping(target = "content", source = "contenido")
    @Mapping(target = "page.size", source = "tamano")
    @Mapping(target = "page.number", source = "numero")
    @Mapping(target = "page.totalElements", source = "totalElementos")
    @Mapping(target = "page.totalPages", source = "totalPaginas")
    MunicipioPaginaResponse toPaginaResponse(MunicipioPaginaResult pagina);
}
