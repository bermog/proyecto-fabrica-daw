package com.hg.factory.territorios.internal.domain.model.vo;

import com.hg.factory.shared.domain.ValueObject;
import com.hg.factory.shared.exception.DomainValidationException;

/** Nombre de una comunidad, provincia o municipio: de 1 a 100 caracteres y no solo espacios. */
public record TerritorioNombre(String valor) implements ValueObject {

    public TerritorioNombre {
        if (valor == null || valor.isBlank() || valor.length() > 100) {
            throw new DomainValidationException("El nombre es obligatorio y tiene como máximo 100 caracteres");
        }
    }
}
