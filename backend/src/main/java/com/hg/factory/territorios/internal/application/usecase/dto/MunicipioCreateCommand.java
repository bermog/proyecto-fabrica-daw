package com.hg.factory.territorios.internal.application.usecase.dto;

public record MunicipioCreateCommand(String codigo, String nombre, Long provinciaId) {
}
