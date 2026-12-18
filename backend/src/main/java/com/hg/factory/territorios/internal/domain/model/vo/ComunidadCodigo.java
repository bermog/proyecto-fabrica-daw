package com.hg.factory.territorios.internal.domain.model.vo;

import com.hg.factory.shared.domain.ValueObject;
import com.hg.factory.shared.exception.DomainValidationException;
import com.hg.factory.territorios.internal.domain.exception.CodigoExhaustedException;

/** Código de una comunidad: 2 dígitos. */
public record ComunidadCodigo(String valor) implements ValueObject {

    public ComunidadCodigo {
        if (valor == null || !valor.matches("\\d{2}")) {
            throw new DomainValidationException("El código de la comunidad autónoma tiene que tener 2 dígitos");
        }
    }

    public static ComunidadCodigo first() {
        return new ComunidadCodigo("01");
    }

    public ComunidadCodigo next() {
        int nextNumber = Integer.parseInt(valor) + 1;
        if (nextNumber > 99) {
            throw new CodigoExhaustedException(valor);
        }
        return new ComunidadCodigo(String.format("%02d", nextNumber));
    }
}
