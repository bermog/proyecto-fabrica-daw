package com.hg.factory.territorios.internal.application.usecase;

import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPaginaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioUpdateCommand;

public interface MunicipioUseCase {

    MunicipioPaginaResult list(int page, int size);

    MunicipioPaginaResult listByProvincia(Long provinciaId, int page, int size);

    MunicipioPaginaResult listByComunidad(Long comunidadId, int page, int size);

    MunicipioResult get(Long id);

    MunicipioResult create(MunicipioCreateCommand command);

    MunicipioResult update(Long id, MunicipioUpdateCommand command);

    void delete(Long id);
}
