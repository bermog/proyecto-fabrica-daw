package com.hg.factory.territorios.internal.controller;

import com.hg.factory.shared.response.ApiResponse;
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
    public ResponseEntity<ApiResponse<List<ComunidadResponse>>> listComunidades() {
        return ResponseEntity.ok(ApiResponse.of(mapper.toResponses(useCase.list())));
    }

    @Override
    public ResponseEntity<ApiResponse<ComunidadResponse>> getComunidad(Long id) {
        return ResponseEntity.ok(ApiResponse.of(mapper.toResponse(useCase.get(id))));
    }

    @Override
    public ResponseEntity<ApiResponse<ComunidadResponse>> createComunidad(ComunidadCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.of(mapper.toResponse(useCase.create(mapper.toCommand(request))), "Comunidad autónoma creada"));
    }

    @Override
    public ResponseEntity<ApiResponse<ComunidadResponse>> updateComunidad(Long id, ComunidadUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.of(mapper.toResponse(useCase.update(id, mapper.toCommand(request))), "Comunidad autónoma actualizada"));
    }

    @Override
    public ResponseEntity<ApiResponse<Void>> deleteComunidad(Long id) {
        useCase.delete(id);
        return ResponseEntity.ok(ApiResponse.of(null, "Comunidad autónoma borrada"));
    }
}
