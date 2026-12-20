package com.hg.factory.territorios.internal.controller.mapper;

import com.hg.factory.shared.mapper.MapStructConfig;
import com.hg.factory.shared.response.Pagination;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPaginaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioUpdateCommand;
import com.hg.factory.territorios.internal.controller.dto.MunicipioCreateRequest;
import com.hg.factory.territorios.internal.controller.dto.MunicipioResponse;
import com.hg.factory.territorios.internal.controller.dto.MunicipioUpdateRequest;
import java.util.List;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(config = MapStructConfig.class)
public interface MunicipioMapper {

    MunicipioCreateCommand toCommand(MunicipioCreateRequest request);

    MunicipioUpdateCommand toCommand(MunicipioUpdateRequest request);

    MunicipioResponse toResponse(MunicipioResult result);

    List<MunicipioResponse> toResponses(List<MunicipioResult> results);

    @Mapping(target = "number", source = "numero")
    @Mapping(target = "size", source = "tamano")
    @Mapping(target = "totalElements", source = "totalElementos")
    @Mapping(target = "totalPages", source = "totalPaginas")
    Pagination toPagination(MunicipioPaginaResult pagina);
}
