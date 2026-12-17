package com.hg.factory.territorios.internal.domain.exception;

import com.hg.factory.shared.exception.BusinessException;

public class CodigoExhaustedException extends BusinessException {

    public CodigoExhaustedException(String lastCodigo) {
        super("No hay un código después de " + lastCodigo + ": indica un código libre");
    }
}
