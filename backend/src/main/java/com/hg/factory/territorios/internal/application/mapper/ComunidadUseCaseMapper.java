package com.hg.factory.territorios.internal.application.mapper;

import com.hg.factory.shared.mapper.MapStructConfig;
import com.hg.factory.territorios.dto.ComunidadSummary;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.domain.model.Comunidad;

import org.mapstruct.Mapper;

import java.util.List;

@Mapper(config = MapStructConfig.class)
public interface ComunidadUseCaseMapper {

    ComunidadResult toResult(Comunidad comunidad);

    List<ComunidadResult> toResults(List<Comunidad> comunidades);

    ComunidadSummary toSummary(ComunidadResult result);
}
