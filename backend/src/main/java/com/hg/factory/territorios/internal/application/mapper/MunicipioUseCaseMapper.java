package com.hg.factory.territorios.internal.application.mapper;

import com.hg.factory.shared.domain.Page;
import com.hg.factory.shared.mapper.MapStructConfig;
import com.hg.factory.territorios.dto.MunicipioSummary;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPageResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.domain.model.Municipio;

import org.mapstruct.Mapper;

import java.util.List;

@Mapper(config = MapStructConfig.class)
public interface MunicipioUseCaseMapper {

    MunicipioResult toResult(Municipio municipio);

    List<MunicipioResult> toResults(List<Municipio> municipios);

    MunicipioSummary toSummary(MunicipioResult result);

    default MunicipioPageResult toPageResult(Page<Municipio> page) {
        return new MunicipioPageResult(
                toResults(page.content()), page.number(), page.size(), page.totalElements(), page.totalPages());
    }
}
