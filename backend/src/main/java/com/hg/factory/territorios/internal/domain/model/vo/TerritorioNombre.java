package com.hg.factory.territorios.internal.domain.model.vo;

import com.hg.factory.shared.domain.ValueObject;
import com.hg.factory.shared.exception.DomainValidationException;

public record TerritorioNombre(String valor) implements ValueObject {

    public TerritorioNombre {
        if (valor == null || valor.isBlank() || valor.length() > 100) {
            throw new DomainValidationException("El nombre es obligatorio y tiene como máximo 100 caracteres");
        }
    }
}
