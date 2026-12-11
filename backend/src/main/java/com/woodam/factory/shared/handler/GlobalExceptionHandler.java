package com.woodam.factory.shared.handler;

import com.woodam.factory.shared.BusinessException;
import com.woodam.factory.shared.NotFoundException;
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

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        Map<String, String> mensajes = new LinkedHashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            mensajes.putIfAbsent(error.getField(), error.getDefaultMessage());
        }
        ProblemDetail problema = problema(status, "Datos no válidos", "Revisa los campos indicados.");
        problema.setProperty("errores", mensajes.entrySet().stream()
                .map(campo -> new ErrorDeCampo(campo.getKey(), campo.getValue()))
                .toList());
        return handleExceptionInternal(ex, problema, headers, status, request);
    }

    @ExceptionHandler(NotFoundException.class)
    ProblemDetail noEncontrado(NotFoundException ex) {
        return problema(HttpStatus.NOT_FOUND, "No encontrado", ex.getMessage());
    }

    @ExceptionHandler(BusinessException.class)
    ProblemDetail conflicto(BusinessException ex) {
        return problema(HttpStatus.CONFLICT, "Operación no permitida", ex.getMessage());
    }

    @ExceptionHandler(Exception.class)
    ProblemDetail inesperado(Exception ex) {
        LOG.error("Error inesperado", ex);
        return errorInterno(HttpStatus.INTERNAL_SERVER_ERROR);
    }

    /** Los 5xx que trata la clase base (p. ej. un fallo al escribir la respuesta) también se registran. */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception ex, Object body, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        if (status.is5xxServerError()) {
            LOG.error("Error inesperado", ex);
            body = errorInterno(status);
        }
        return super.handleExceptionInternal(ex, body, headers, status, request);
    }

    private static ProblemDetail errorInterno(HttpStatusCode status) {
        return problema(status, "Error interno", "Se ha producido un error inesperado. Inténtalo de nuevo más tarde.");
    }

    private static ProblemDetail problema(HttpStatusCode status, String titulo, String detalle) {
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(status, detalle);
        problema.setTitle(titulo);
        return problema;
    }

    private record ErrorDeCampo(String campo, String mensaje) {
    }
}
