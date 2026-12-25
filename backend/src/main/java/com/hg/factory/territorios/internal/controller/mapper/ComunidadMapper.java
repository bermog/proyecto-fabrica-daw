package com.hg.factory.territorios.internal.controller.mapper;

import com.hg.factory.shared.mapper.MapStructConfig;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadUpdateCommand;
import com.hg.factory.territorios.internal.controller.dto.ComunidadCreateRequest;
import com.hg.factory.territorios.internal.controller.dto.ComunidadResponse;
import com.hg.factory.territorios.internal.controller.dto.ComunidadUpdateRequest;

import org.mapstruct.Mapper;

import java.util.List;

@Mapper(config = MapStructConfig.class)
public interface ComunidadMapper {

    ComunidadCreateCommand toCommand(ComunidadCreateRequest request);

    ComunidadUpdateCommand toCommand(ComunidadUpdateRequest request);

    ComunidadResponse toResponse(ComunidadResult result);

    List<ComunidadResponse> toResponses(List<ComunidadResult> results);
}
