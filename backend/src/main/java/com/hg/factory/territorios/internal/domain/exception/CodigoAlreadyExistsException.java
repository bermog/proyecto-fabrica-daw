package com.hg.factory.territorios.internal.domain.exception;

import com.hg.factory.shared.exception.BusinessException;

public class CodigoAlreadyExistsException extends BusinessException {

    public CodigoAlreadyExistsException(String territorio, String codigo) {
        super("CODIGO_ALREADY_EXISTS", "Ya existe " + territorio + " " + codigo);
    }
}
