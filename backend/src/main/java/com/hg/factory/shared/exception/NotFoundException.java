package com.hg.factory.shared.exception;

public class NotFoundException extends BusinessException {

    public NotFoundException(String code, String mensaje) {
        super(code, mensaje);
    }
}
