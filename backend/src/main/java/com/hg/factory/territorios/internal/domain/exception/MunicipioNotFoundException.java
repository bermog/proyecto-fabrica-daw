package com.hg.factory.territorios.internal.domain.exception;

import com.hg.factory.shared.exception.NotFoundException;

public class MunicipioNotFoundException extends NotFoundException {

    public MunicipioNotFoundException(Long id) {
        super("MUNICIPIO_NOT_FOUND", "No existe el municipio con id " + id);
    }
}
