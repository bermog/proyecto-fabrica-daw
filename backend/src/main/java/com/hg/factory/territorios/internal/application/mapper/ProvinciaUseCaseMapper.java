package com.hg.factory.territorios.internal.application.mapper;

import com.hg.factory.shared.mapper.MapStructConfig;
import com.hg.factory.territorios.dto.ProvinciaSummary;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import java.util.List;
import org.mapstruct.Mapper;

@Mapper(config = MapStructConfig.class)
public interface ProvinciaUseCaseMapper {

    ProvinciaResult toResult(Provincia provincia);

    List<ProvinciaResult> toResults(List<Provincia> provincias);

    ProvinciaSummary toSummary(ProvinciaResult result);
}
