package com.hg.factory.territorios.internal.domain.exception;

import com.hg.factory.shared.exception.NotFoundException;

public class ComunidadNotFoundException extends NotFoundException {

    public ComunidadNotFoundException(Long id) {
        super("COMUNIDAD_NOT_FOUND", "No existe la comunidad autónoma con id " + id);
    }
}
