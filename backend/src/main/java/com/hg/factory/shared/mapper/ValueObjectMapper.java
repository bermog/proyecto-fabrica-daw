package com.hg.factory.shared.mapper;

import com.hg.factory.shared.domain.ValueObject;

public final class ValueObjectMapper {

    private ValueObjectMapper() {
    }

    public static String toText(ValueObject valueObject) {
        return valueObject.valor();
    }
}
