package com.hg.factory.territorios.internal.controller;

import com.hg.factory.shared.response.ApiResponse;
import com.hg.factory.territorios.internal.application.usecase.ComunidadUseCase;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadResult;
import com.hg.factory.territorios.internal.application.usecase.dto.ComunidadUpdateCommand;
import com.hg.factory.territorios.internal.controller.api.ComunidadesApi;
import com.hg.factory.territorios.internal.controller.dto.ComunidadCreateRequest;
import com.hg.factory.territorios.internal.controller.dto.ComunidadResponse;
import com.hg.factory.territorios.internal.controller.dto.ComunidadUpdateRequest;
import com.hg.factory.territorios.internal.controller.mapper.ComunidadMapper;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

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
        List<ComunidadResult> results = useCase.list();
        List<ComunidadResponse> responses = mapper.toResponses(results);
        return ResponseEntity.ok(ApiResponse.of(responses));
    }

    @Override
    public ResponseEntity<ApiResponse<ComunidadResponse>> getComunidad(Long id) {
        ComunidadResult result = useCase.get(id);
        ComunidadResponse response = mapper.toResponse(result);
        return ResponseEntity.ok(ApiResponse.of(response));
    }

    @Override
    public ResponseEntity<ApiResponse<ComunidadResponse>> createComunidad(ComunidadCreateRequest request) {
        ComunidadCreateCommand command = mapper.toCommand(request);
        ComunidadResult result = useCase.create(command);
        ComunidadResponse response = mapper.toResponse(result);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.withInfo(response, "Comunidad autónoma creada"));
    }

    @Override
    public ResponseEntity<ApiResponse<ComunidadResponse>> updateComunidad(Long id, ComunidadUpdateRequest request) {
        ComunidadUpdateCommand command = mapper.toCommand(request);
        ComunidadResult result = useCase.update(id, command);
        ComunidadResponse response = mapper.toResponse(result);
        return ResponseEntity.ok(ApiResponse.withInfo(response, "Comunidad autónoma actualizada"));
    }

    @Override
    public ResponseEntity<ApiResponse<Void>> deleteComunidad(Long id) {
        useCase.delete(id);
        return ResponseEntity.ok(ApiResponse.info("Comunidad autónoma borrada"));
    }
}
