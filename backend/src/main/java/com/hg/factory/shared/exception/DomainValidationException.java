package com.hg.factory.shared.exception;

/** El dato es inválido por sí mismo, sin mirar lo guardado. */
public class DomainValidationException extends BusinessException {

    public DomainValidationException(String mensaje) {
        super("INVALID_DATA", mensaje);
    }
}
