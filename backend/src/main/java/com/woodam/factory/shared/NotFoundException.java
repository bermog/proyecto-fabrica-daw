package com.woodam.factory.shared;

public class NotFoundException extends BusinessException {

    public NotFoundException(String mensaje) {
        super(mensaje);
    }
}
