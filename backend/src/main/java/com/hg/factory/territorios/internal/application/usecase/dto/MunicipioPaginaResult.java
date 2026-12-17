package com.hg.factory.territorios.internal.application.usecase.dto;

import java.util.List;

public record MunicipioPaginaResult(
        List<MunicipioResult> contenido, int numero, int tamano, long totalElementos, int totalPaginas) {
}
