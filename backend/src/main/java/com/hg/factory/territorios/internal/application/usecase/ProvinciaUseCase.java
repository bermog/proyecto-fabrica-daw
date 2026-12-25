package com.hg.factory.territorios.internal.application.usecase;

import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaUpdateCommand;

import java.util.List;

public interface ProvinciaUseCase {

    List<ProvinciaResult> list();

    List<ProvinciaResult> listByComunidad(Long comunidadId);

    ProvinciaResult get(Long id);

    ProvinciaResult create(ProvinciaCreateCommand command);

    ProvinciaResult update(Long id, ProvinciaUpdateCommand command);

    void delete(Long id);
}
