package com.hg.factory.territorios.internal.application.usecase.dto;

public record MunicipioUpdateCommand(String codigo, String nombre, Long provinciaId) {
}
