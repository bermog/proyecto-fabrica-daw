package com.hg.factory.territorios.internal.controller.handler;

import com.hg.factory.shared.exception.BusinessException;
import com.hg.factory.shared.exception.DomainValidationException;
import com.hg.factory.shared.exception.NotFoundException;
import com.hg.factory.shared.response.ApiResponse;
import com.hg.factory.shared.response.ErrorMessage;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Con precedencia máxima, este handler recoge {@link BusinessException} antes que el global, así que también
 * trata {@link DomainValidationException}, que la extiende y es un 400.
 */
@RestControllerAdvice(basePackages = "com.hg.factory.territorios")
@Order(Ordered.HIGHEST_PRECEDENCE)
public class TerritoriosExceptionHandler {

    private static final Logger LOG = LoggerFactory.getLogger(TerritoriosExceptionHandler.class);

    @ExceptionHandler(DomainValidationException.class)
    ResponseEntity<ApiResponse<Void>> handleDomainValidation(DomainValidationException ex) {
        return error(HttpStatus.BAD_REQUEST, ex.getCode(), ex.getMessage());
    }

    @ExceptionHandler(NotFoundException.class)
    ResponseEntity<ApiResponse<Void>> handleNotFound(NotFoundException ex) {
        return error(HttpStatus.NOT_FOUND, ex.getCode(), ex.getMessage());
    }

    @ExceptionHandler(BusinessException.class)
    ResponseEntity<ApiResponse<Void>> handleBusiness(BusinessException ex) {
        return error(HttpStatus.CONFLICT, ex.getCode(), ex.getMessage());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<ApiResponse<Void>> handleDataIntegrityViolation(DataIntegrityViolationException ex) {
        LOG.warn("Conflicto de integridad de datos", ex);
        return error(
                HttpStatus.CONFLICT,
                "DATA_CONFLICT",
                "La operación entra en conflicto con otros datos guardados");
    }

    private static ResponseEntity<ApiResponse<Void>> error(HttpStatus status, String code, String description) {
        return ResponseEntity.status(status)
                .body(ApiResponse.error(List.of(new ErrorMessage(code, null, description))));
    }
}
