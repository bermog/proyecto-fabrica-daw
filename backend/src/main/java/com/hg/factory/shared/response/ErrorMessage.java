package com.hg.factory.shared.response;

import static com.fasterxml.jackson.annotation.JsonInclude.Include.NON_NULL;

import com.fasterxml.jackson.annotation.JsonInclude;

public record ErrorMessage(String code, @JsonInclude(NON_NULL) String field, String description) {}
