package com.hg.factory.shared.handler;

import com.hg.factory.shared.exception.BusinessException;
import com.hg.factory.shared.exception.DomainValidationException;
import com.hg.factory.shared.exception.NotFoundException;
import com.hg.factory.shared.response.ApiResponse;
import com.hg.factory.shared.response.ErrorMessage;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.ElementKind;
import jakarta.validation.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Errores comunes a todos los módulos, con la forma de {@link ApiResponse}. Extiende
 * {@link ResponseEntityExceptionHandler} para que las excepciones de Spring MVC (404 de ruta, 405, 400 de JSON
 * ilegible...) conserven su estado y sus cabeceras, y no acaben en el 500 genérico.
 */
@RestControllerAdvice
@Order(Ordered.LOWEST_PRECEDENCE)
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger LOG = LoggerFactory.getLogger(GlobalExceptionHandler.class);
    private static final String VALIDATION = "VALIDATION";

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        Map<String, String> messagesByField = new LinkedHashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            messagesByField.putIfAbsent(error.getField(), error.getDefaultMessage());
        }
        return ResponseEntity.status(status).headers(headers).body(validationErrors(messagesByField));
    }

    @ExceptionHandler(ConstraintViolationException.class)
    ResponseEntity<ApiResponse<Void>> handleConstraintViolation(ConstraintViolationException ex) {
        Map<String, String> messagesByField = new LinkedHashMap<>();
        for (ConstraintViolation<?> violation : ex.getConstraintViolations()) {
            messagesByField.putIfAbsent(parameterPath(violation.getPropertyPath()), violation.getMessage());
        }
        return ResponseEntity.badRequest().body(validationErrors(messagesByField));
    }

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

    @ExceptionHandler(Exception.class)
    ResponseEntity<ApiResponse<Void>> handleUnexpected(Exception ex) {
        return error(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", internalErrorDescription(ex));
    }

    /**
     * Las demás excepciones de Spring MVC: un 4xx pierde su cuerpo en inglés y queda en el log; un 5xx se trata
     * como un error inesperado.
     */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception ex, Object body, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        ApiResponse<Void> response;
        if (status.is5xxServerError()) {
            response = singleError("INTERNAL_ERROR", internalErrorDescription(ex));
        } else {
            LOG.debug("Petición no válida: {}", springDetail(ex));
            response = singleError("REQUEST_ERROR", "La petición no es válida.");
        }
        return super.handleExceptionInternal(ex, response, headers, status, request);
    }

    /** Une los nodos de la ruta sin el método, con el índice de las listas: {@code lineas[2].cantidad}. */
    private static String parameterPath(Path path) {
        List<String> names = new ArrayList<>();
        for (Path.Node node : path) {
            if (node.getKind() != ElementKind.METHOD) {
                names.add(node.toString());
            }
        }
        return String.join(".", names);
    }

    private static ApiResponse<Void> validationErrors(Map<String, String> messagesByField) {
        List<ErrorMessage> errors = messagesByField.entrySet().stream()
                .map(entry -> new ErrorMessage(VALIDATION, entry.getKey(), entry.getValue()))
                .toList();
        return ApiResponse.error(errors);
    }

    private static String springDetail(Exception ex) {
        return ex instanceof ErrorResponse errorResponse ? errorResponse.getBody().getDetail() : ex.getMessage();
    }

    private static String internalErrorDescription(Exception ex) {
        String ref = UUID.randomUUID().toString().substring(0, 8);
        LOG.error("Error inesperado (ref. {})", ref, ex);
        return "Se ha producido un error inesperado. Inténtalo de nuevo más tarde. (ref. " + ref + ")";
    }

    private static ResponseEntity<ApiResponse<Void>> error(HttpStatusCode status, String code, String description) {
        return ResponseEntity.status(status).body(singleError(code, description));
    }

    private static ApiResponse<Void> singleError(String code, String description) {
        return ApiResponse.error(List.of(new ErrorMessage(code, null, description)));
    }
}
