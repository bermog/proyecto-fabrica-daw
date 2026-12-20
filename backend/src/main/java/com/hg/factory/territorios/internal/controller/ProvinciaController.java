package com.hg.factory.territorios.internal.controller;

import com.hg.factory.shared.response.ApiResponse;
import com.hg.factory.territorios.internal.application.usecase.ProvinciaUseCase;
import com.hg.factory.territorios.internal.controller.api.ProvinciasApi;
import com.hg.factory.territorios.internal.controller.dto.ProvinciaCreateRequest;
import com.hg.factory.territorios.internal.controller.dto.ProvinciaResponse;
import com.hg.factory.territorios.internal.controller.dto.ProvinciaUpdateRequest;
import com.hg.factory.territorios.internal.controller.mapper.ProvinciaMapper;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ProvinciaController implements ProvinciasApi {

    private final ProvinciaUseCase useCase;
    private final ProvinciaMapper mapper;

    public ProvinciaController(ProvinciaUseCase useCase, ProvinciaMapper mapper) {
        this.useCase = useCase;
        this.mapper = mapper;
    }

    @Override
    public ResponseEntity<ApiResponse<List<ProvinciaResponse>>> listProvincias() {
        return ResponseEntity.ok(ApiResponse.of(mapper.toResponses(useCase.list())));
    }

    @Override
    public ResponseEntity<ApiResponse<List<ProvinciaResponse>>> listProvinciasByComunidad(Long id) {
        return ResponseEntity.ok(ApiResponse.of(mapper.toResponses(useCase.listByComunidad(id))));
    }

    @Override
    public ResponseEntity<ApiResponse<ProvinciaResponse>> getProvincia(Long id) {
        return ResponseEntity.ok(ApiResponse.of(mapper.toResponse(useCase.get(id))));
    }

    @Override
    public ResponseEntity<ApiResponse<ProvinciaResponse>> createProvincia(ProvinciaCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.of(mapper.toResponse(useCase.create(mapper.toCommand(request))), "Provincia creada"));
    }

    @Override
    public ResponseEntity<ApiResponse<ProvinciaResponse>> updateProvincia(Long id, ProvinciaUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.of(mapper.toResponse(useCase.update(id, mapper.toCommand(request))), "Provincia actualizada"));
    }

    @Override
    public ResponseEntity<ApiResponse<Void>> deleteProvincia(Long id) {
        useCase.delete(id);
        return ResponseEntity.ok(ApiResponse.of(null, "Provincia borrada"));
    }
}
