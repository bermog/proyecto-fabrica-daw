package com.hg.factory.territorios.internal.controller.handler;

import com.hg.factory.territorios.internal.domain.exception.CodigoAlreadyExistsException;
import com.hg.factory.territorios.internal.domain.exception.CodigoExhaustedException;
import com.hg.factory.territorios.internal.domain.exception.ComunidadNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.MunicipioNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.ProvinciaNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.TerritorioHasChildrenException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(basePackages = "com.hg.factory.territorios")
@Order(Ordered.HIGHEST_PRECEDENCE)
public class TerritoriosExceptionHandler {

    private static final Logger LOG = LoggerFactory.getLogger(TerritoriosExceptionHandler.class);

    @ExceptionHandler(ComunidadNotFoundException.class)
    ProblemDetail handleComunidadNotFound(ComunidadNotFoundException ex) {
        return problem(HttpStatus.NOT_FOUND, "Comunidad autónoma no encontrada", ex.getMessage());
    }

    @ExceptionHandler(ProvinciaNotFoundException.class)
    ProblemDetail handleProvinciaNotFound(ProvinciaNotFoundException ex) {
        return problem(HttpStatus.NOT_FOUND, "Provincia no encontrada", ex.getMessage());
    }

    @ExceptionHandler(MunicipioNotFoundException.class)
    ProblemDetail handleMunicipioNotFound(MunicipioNotFoundException ex) {
        return problem(HttpStatus.NOT_FOUND, "Municipio no encontrado", ex.getMessage());
    }

    @ExceptionHandler(CodigoAlreadyExistsException.class)
    ProblemDetail handleCodigoAlreadyExists(CodigoAlreadyExistsException ex) {
        return problem(HttpStatus.CONFLICT, "Código repetido", ex.getMessage());
    }

    @ExceptionHandler(CodigoExhaustedException.class)
    ProblemDetail handleCodigoExhausted(CodigoExhaustedException ex) {
        return problem(HttpStatus.CONFLICT, "Códigos agotados", ex.getMessage());
    }

    @ExceptionHandler(TerritorioHasChildrenException.class)
    ProblemDetail handleTerritorioHasChildren(TerritorioHasChildrenException ex) {
        return problem(HttpStatus.CONFLICT, "Borrado no permitido", ex.getMessage());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail handleDataIntegrityViolation(DataIntegrityViolationException ex) {
        LOG.warn("Conflicto de integridad de datos", ex);
        return problem(
                HttpStatus.CONFLICT,
                "Operación no permitida",
                "La operación entra en conflicto con otros datos guardados");
    }

    private static ProblemDetail problem(HttpStatus status, String title, String detail) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setTitle(title);
        return problem;
    }
}
