package com.hg.factory.territorios.internal.application.usecase.dto;

import java.util.List;

public record MunicipioPageResult(
        List<MunicipioResult> content, int number, int size, long totalElements, int totalPages) {}
