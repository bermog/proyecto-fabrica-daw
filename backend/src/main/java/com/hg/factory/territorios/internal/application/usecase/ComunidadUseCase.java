package com.hg.factory.territorios.internal.application.usecase;

import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadUpdateCommand;

import java.util.List;

public interface ComunidadUseCase {

    List<ComunidadResult> list();

    ComunidadResult get(Long id);

    ComunidadResult create(ComunidadCreateCommand command);

    ComunidadResult update(Long id, ComunidadUpdateCommand command);

    void delete(Long id);
}
