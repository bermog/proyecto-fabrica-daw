package com.hg.factory.territorios.internal.application.usecase.dto;

public record ProvinciaCreateCommand(String codigo, String nombre, Long comunidadId) {
}
