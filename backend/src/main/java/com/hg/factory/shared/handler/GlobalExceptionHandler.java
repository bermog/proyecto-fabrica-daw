package com.hg.factory.shared.handler;

import com.hg.factory.shared.exception.BusinessException;
import com.hg.factory.shared.exception.DomainValidationException;
import com.hg.factory.shared.exception.NotFoundException;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Path;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Errores comunes a todos los módulos. Extiende {@link ResponseEntityExceptionHandler} para que las excepciones
 * de Spring MVC (404 de ruta, 405, 400 de JSON ilegible...) conserven su estado y no acaben en el 500 genérico.
 */
@RestControllerAdvice
@Order(Ordered.LOWEST_PRECEDENCE)
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger LOG = LoggerFactory.getLogger(GlobalExceptionHandler.class);
    private static final String INVALID_DATA_TITLE = "Datos no válidos";

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        Map<String, String> messages = new LinkedHashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            messages.putIfAbsent(error.getField(), error.getDefaultMessage());
        }
        return handleExceptionInternal(ex, invalidDataProblem(messages), headers, status, request);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    ProblemDetail handleConstraintViolation(ConstraintViolationException ex) {
        Map<String, String> messages = new LinkedHashMap<>();
        for (ConstraintViolation<?> violation : ex.getConstraintViolations()) {
            messages.putIfAbsent(lastNodeName(violation.getPropertyPath()), violation.getMessage());
        }
        return invalidDataProblem(messages);
    }

    @ExceptionHandler(DomainValidationException.class)
    ProblemDetail handleDomainValidation(DomainValidationException ex) {
        return problem(HttpStatus.BAD_REQUEST, INVALID_DATA_TITLE, ex.getMessage());
    }

    @ExceptionHandler(NotFoundException.class)
    ProblemDetail handleNotFound(NotFoundException ex) {
        return problem(HttpStatus.NOT_FOUND, "No encontrado", ex.getMessage());
    }

    @ExceptionHandler(BusinessException.class)
    ProblemDetail handleBusiness(BusinessException ex) {
        return problem(HttpStatus.CONFLICT, "Operación no permitida", ex.getMessage());
    }

    @ExceptionHandler(Exception.class)
    ProblemDetail handleUnexpected(Exception ex) {
        LOG.error("Error inesperado", ex);
        return internalErrorProblem(HttpStatus.INTERNAL_SERVER_ERROR);
    }

    /** Los 5xx que trata la clase base (p. ej. un fallo al escribir la respuesta) también se registran. */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception ex, Object body, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        if (status.is5xxServerError()) {
            LOG.error("Error inesperado", ex);
            body = internalErrorProblem(status);
        }
        return super.handleExceptionInternal(ex, body, headers, status, request);
    }

    private static String lastNodeName(Path path) {
        String name = null;
        for (Path.Node node : path) {
            name = node.getName();
        }
        return name;
    }

    private static ProblemDetail invalidDataProblem(Map<String, String> messages) {
        ProblemDetail problem = problem(HttpStatus.BAD_REQUEST, INVALID_DATA_TITLE, "Revisa los campos indicados.");
        problem.setProperty("errores", messages.entrySet().stream()
                .map(entry -> new FieldMessage(entry.getKey(), entry.getValue()))
                .toList());
        return problem;
    }

    private static ProblemDetail internalErrorProblem(HttpStatusCode status) {
        return problem(status, "Error interno", "Se ha producido un error inesperado. Inténtalo de nuevo más tarde.");
    }

    private static ProblemDetail problem(HttpStatusCode status, String title, String detail) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setTitle(title);
        return problem;
    }

    private record FieldMessage(String campo, String mensaje) {
    }
}
