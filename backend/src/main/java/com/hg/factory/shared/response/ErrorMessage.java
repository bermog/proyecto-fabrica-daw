package com.hg.factory.shared.response;

import com.fasterxml.jackson.annotation.JsonInclude;

import static com.fasterxml.jackson.annotation.JsonInclude.Include.NON_NULL;

public record ErrorMessage(String code, @JsonInclude(NON_NULL) String field, String description) {
}
