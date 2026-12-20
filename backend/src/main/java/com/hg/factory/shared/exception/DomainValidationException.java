package com.hg.factory.shared.exception;

/** Un dato que no cumple una regla del dominio por sí mismo, sea cual sea el estado guardado. */
public class DomainValidationException extends BusinessException {

    public DomainValidationException(String mensaje) {
        super("INVALID_DATA", mensaje);
    }
}
