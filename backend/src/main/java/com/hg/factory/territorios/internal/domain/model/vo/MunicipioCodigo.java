package com.hg.factory.territorios.internal.domain.model.vo;

import com.hg.factory.shared.domain.ValueObject;
import com.hg.factory.shared.exception.DomainValidationException;
import com.hg.factory.territorios.internal.domain.exception.CodigoExhaustedException;

/** Código de un municipio: 5 dígitos. */
public record MunicipioCodigo(String valor) implements ValueObject {

    public MunicipioCodigo {
        if (valor == null || !valor.matches("\\d{5}")) {
            throw new DomainValidationException("El código del municipio tiene que tener 5 dígitos");
        }
    }

    public static MunicipioCodigo first(ProvinciaCodigo provincia) {
        return new MunicipioCodigo(provincia.valor() + "001");
    }

    public MunicipioCodigo next() {
        String provinciaPrefix = valor.substring(0, 2);
        String numberInProvincia = valor.substring(2);
        int nextNumber = Integer.parseInt(numberInProvincia) + 1;
        if (nextNumber > 999) {
            throw new CodigoExhaustedException(valor);
        }
        return new MunicipioCodigo(provinciaPrefix + String.format("%03d", nextNumber));
    }
}
