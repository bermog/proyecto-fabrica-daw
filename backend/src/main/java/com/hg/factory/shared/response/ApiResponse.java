package com.hg.factory.shared.response;

import static com.fasterxml.jackson.annotation.JsonInclude.Include.ALWAYS;
import static com.fasterxml.jackson.annotation.JsonInclude.Include.NON_NULL;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

public record ApiResponse<T>(
        @JsonInclude(ALWAYS) T data,
        @JsonInclude(NON_NULL) Messages messages,
        @JsonInclude(NON_NULL) Pagination pagination) {

    public static <T> ApiResponse<T> of(T data) {
        return new ApiResponse<>(data, null, null);
    }

    public static <T> ApiResponse<T> withInfo(T data, String info) {
        return new ApiResponse<>(data, Messages.info(info), null);
    }

    public static ApiResponse<Void> info(String info) {
        return new ApiResponse<>(null, Messages.info(info), null);
    }

    public static ApiResponse<Void> error(String code, String description) {
        return errors(List.of(new ErrorMessage(code, null, description)));
    }

    public static ApiResponse<Void> errors(List<ErrorMessage> errors) {
        return new ApiResponse<>(null, Messages.errors(errors), null);
    }

    public static <T> ApiResponse<List<T>> page(List<T> data, Pagination pagination) {
        return new ApiResponse<>(data, null, pagination);
    }
}
