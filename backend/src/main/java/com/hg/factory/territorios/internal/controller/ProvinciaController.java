package com.hg.factory.territorios.internal.controller;

import com.hg.factory.shared.response.ApiResponse;
import com.hg.factory.territorios.internal.application.usecase.ProvinciaUseCase;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ProvinciaUpdateCommand;
import com.hg.factory.territorios.internal.controller.api.ProvinciasApi;
import com.hg.factory.territorios.internal.controller.dto.ProvinciaCreateRequest;
import com.hg.factory.territorios.internal.controller.dto.ProvinciaResponse;
import com.hg.factory.territorios.internal.controller.dto.ProvinciaUpdateRequest;
import com.hg.factory.territorios.internal.controller.mapper.ProvinciaMapper;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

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
        List<ProvinciaResult> results = useCase.list();
        List<ProvinciaResponse> responses = mapper.toResponses(results);
        return ResponseEntity.ok(ApiResponse.of(responses));
    }

    @Override
    public ResponseEntity<ApiResponse<List<ProvinciaResponse>>> listProvinciasByComunidad(Long id) {
        List<ProvinciaResult> results = useCase.listByComunidad(id);
        List<ProvinciaResponse> responses = mapper.toResponses(results);
        return ResponseEntity.ok(ApiResponse.of(responses));
    }

    @Override
    public ResponseEntity<ApiResponse<ProvinciaResponse>> getProvincia(Long id) {
        ProvinciaResult result = useCase.get(id);
        ProvinciaResponse response = mapper.toResponse(result);
        return ResponseEntity.ok(ApiResponse.of(response));
    }

    @Override
    public ResponseEntity<ApiResponse<ProvinciaResponse>> createProvincia(ProvinciaCreateRequest request) {
        ProvinciaCreateCommand command = mapper.toCommand(request);
        ProvinciaResult result = useCase.create(command);
        ProvinciaResponse response = mapper.toResponse(result);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.withInfo(response, "Provincia creada"));
    }

    @Override
    public ResponseEntity<ApiResponse<ProvinciaResponse>> updateProvincia(Long id, ProvinciaUpdateRequest request) {
        ProvinciaUpdateCommand command = mapper.toCommand(request);
        ProvinciaResult result = useCase.update(id, command);
        ProvinciaResponse response = mapper.toResponse(result);
        return ResponseEntity.ok(ApiResponse.withInfo(response, "Provincia actualizada"));
    }

    @Override
    public ResponseEntity<ApiResponse<Void>> deleteProvincia(Long id) {
        useCase.delete(id);
        return ResponseEntity.ok(ApiResponse.info("Provincia borrada"));
    }
}
