package com.hg.factory.territorios.internal.domain.exception;

import com.hg.factory.shared.exception.NotFoundException;

public class ProvinciaNotFoundException extends NotFoundException {

    public ProvinciaNotFoundException(Long id) {
        super("PROVINCIA_NOT_FOUND", "No existe la provincia con id " + id);
    }
}
