package com.hg.factory.territorios.internal.controller;

import com.hg.factory.territorios.internal.application.usecase.ComunidadUseCase;
import com.hg.factory.territorios.internal.controller.api.ComunidadesApi;
import com.hg.factory.territorios.internal.controller.dto.ComunidadCreateRequest;
import com.hg.factory.territorios.internal.controller.dto.ComunidadResponse;
import com.hg.factory.territorios.internal.controller.dto.ComunidadUpdateRequest;
import com.hg.factory.territorios.internal.controller.mapper.ComunidadMapper;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ComunidadController implements ComunidadesApi {

    private final ComunidadUseCase useCase;
    private final ComunidadMapper mapper;

    public ComunidadController(ComunidadUseCase useCase, ComunidadMapper mapper) {
        this.useCase = useCase;
        this.mapper = mapper;
    }

    @Override
    public ResponseEntity<List<ComunidadResponse>> listComunidades() {
        return ResponseEntity.ok(mapper.toResponses(useCase.list()));
    }

    @Override
    public ResponseEntity<ComunidadResponse> getComunidad(Long id) {
        return ResponseEntity.ok(mapper.toResponse(useCase.get(id)));
    }

    @Override
    public ResponseEntity<ComunidadResponse> createComunidad(ComunidadCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mapper.toResponse(useCase.create(mapper.toCommand(request))));
    }

    @Override
    public ResponseEntity<ComunidadResponse> updateComunidad(Long id, ComunidadUpdateRequest request) {
        return ResponseEntity.ok(mapper.toResponse(useCase.update(id, mapper.toCommand(request))));
    }

    @Override
    public ResponseEntity<Void> deleteComunidad(Long id) {
        useCase.delete(id);
        return ResponseEntity.noContent().build();
    }
}
