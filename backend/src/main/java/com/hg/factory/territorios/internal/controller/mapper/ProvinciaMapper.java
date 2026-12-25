package com.hg.factory.territorios.internal.controller.mapper;

import com.hg.factory.shared.mapper.MapStructConfig;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaUpdateCommand;
import com.hg.factory.territorios.internal.controller.dto.ProvinciaCreateRequest;
import com.hg.factory.territorios.internal.controller.dto.ProvinciaResponse;
import com.hg.factory.territorios.internal.controller.dto.ProvinciaUpdateRequest;

import org.mapstruct.Mapper;

import java.util.List;

@Mapper(config = MapStructConfig.class)
public interface ProvinciaMapper {

    ProvinciaCreateCommand toCommand(ProvinciaCreateRequest request);

    ProvinciaUpdateCommand toCommand(ProvinciaUpdateRequest request);

    ProvinciaResponse toResponse(ProvinciaResult result);

    List<ProvinciaResponse> toResponses(List<ProvinciaResult> results);
}
