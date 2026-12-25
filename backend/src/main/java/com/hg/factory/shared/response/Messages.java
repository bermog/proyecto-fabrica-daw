package com.hg.factory.shared.response;

import static com.fasterxml.jackson.annotation.JsonInclude.Include.NON_NULL;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

public record Messages(@JsonInclude(NON_NULL) String info, @JsonInclude(NON_NULL) List<ErrorMessage> error) {

    public static Messages info(String info) {
        return new Messages(info, null);
    }

    public static Messages errors(List<ErrorMessage> errors) {
        return new Messages(null, errors);
    }
}
