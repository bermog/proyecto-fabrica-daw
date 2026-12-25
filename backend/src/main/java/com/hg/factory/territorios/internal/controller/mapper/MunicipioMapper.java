package com.hg.factory.territorios.internal.controller.mapper;

import com.hg.factory.shared.mapper.MapStructConfig;
import com.hg.factory.shared.response.Pagination;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPageResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioUpdateCommand;
import com.hg.factory.territorios.internal.controller.dto.MunicipioCreateRequest;
import com.hg.factory.territorios.internal.controller.dto.MunicipioResponse;
import com.hg.factory.territorios.internal.controller.dto.MunicipioUpdateRequest;

import org.mapstruct.Mapper;

import java.util.List;

@Mapper(config = MapStructConfig.class)
public interface MunicipioMapper {

    MunicipioCreateCommand toCommand(MunicipioCreateRequest request);

    MunicipioUpdateCommand toCommand(MunicipioUpdateRequest request);

    MunicipioResponse toResponse(MunicipioResult result);

    List<MunicipioResponse> toResponses(List<MunicipioResult> results);

    Pagination toPagination(MunicipioPageResult page);
}
