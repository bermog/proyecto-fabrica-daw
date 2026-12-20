package com.hg.factory.shared.response;

public record Pagination(int number, int size, long totalElements, int totalPages) {
}
