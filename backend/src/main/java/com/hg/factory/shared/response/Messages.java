package com.hg.factory.shared.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

import static com.fasterxml.jackson.annotation.JsonInclude.Include.NON_NULL;

public record Messages(
        @JsonInclude(NON_NULL) String info,
        @JsonInclude(NON_NULL) List<ErrorMessage> error) {
}
