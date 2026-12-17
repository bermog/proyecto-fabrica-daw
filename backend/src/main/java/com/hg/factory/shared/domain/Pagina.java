package com.hg.factory.shared.domain;

import java.util.List;

public record Pagina<T>(List<T> contenido, int numero, int tamano, long totalElementos, int totalPaginas) {
}
