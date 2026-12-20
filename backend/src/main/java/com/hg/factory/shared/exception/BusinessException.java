package com.hg.factory.shared.exception;

public class BusinessException extends RuntimeException {

    private final String code;

    public BusinessException(String code, String mensaje) {
        super(mensaje);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}
