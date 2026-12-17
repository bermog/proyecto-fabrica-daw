package com.hg.factory.territorios.internal.domain.model.vo;

import com.hg.factory.shared.domain.ValueObject;
import com.hg.factory.shared.exception.DomainValidationException;
import com.hg.factory.territorios.internal.domain.exception.CodigoExhaustedException;

/** Código de una provincia: 2 dígitos. */
public record ProvinciaCodigo(String valor) implements ValueObject {

    public ProvinciaCodigo {
        if (valor == null || !valor.matches("\\d{2}")) {
            throw new DomainValidationException("El código de la provincia tiene que tener 2 dígitos");
        }
    }

    public static ProvinciaCodigo first() {
        return new ProvinciaCodigo("01");
    }

    public ProvinciaCodigo next() {
        int nextNumber = Integer.parseInt(valor) + 1;
        if (nextNumber > 99) {
            throw new CodigoExhaustedException(valor);
        }
        return new ProvinciaCodigo(String.format("%02d", nextNumber));
    }
}
