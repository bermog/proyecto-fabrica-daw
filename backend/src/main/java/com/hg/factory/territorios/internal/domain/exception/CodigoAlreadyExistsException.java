package com.hg.factory.territorios.internal.domain.exception;

import com.hg.factory.shared.exception.BusinessException;

public class CodigoAlreadyExistsException extends BusinessException {

    public CodigoAlreadyExistsException(String territorio, String codigo) {
        super("Ya existe " + territorio + " " + codigo);
    }
}
