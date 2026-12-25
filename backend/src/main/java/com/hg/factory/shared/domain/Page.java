package com.hg.factory.shared.domain;

import java.util.List;

public record Page<T>(List<T> content, int number, int size, long totalElements, int totalPages) {

    public static <T> Page<T> of(List<T> content, int number, int size, long totalElements) {
        return new Page<>(content, number, size, totalElements, (int) Math.ceilDiv(totalElements, size));
    }
}
