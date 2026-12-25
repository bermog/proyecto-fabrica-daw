package com.hg.factory.territorios.internal.controller;

import com.hg.factory.shared.response.ApiResponse;
import com.hg.factory.territorios.internal.application.usecase.MunicipioUseCase;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioCreateCommand;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPageResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioResult;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioUpdateCommand;
import com.hg.factory.territorios.internal.controller.api.MunicipiosApi;
import com.hg.factory.territorios.internal.controller.dto.MunicipioCreateRequest;
import com.hg.factory.territorios.internal.controller.dto.MunicipioResponse;
import com.hg.factory.territorios.internal.controller.dto.MunicipioUpdateRequest;
import com.hg.factory.territorios.internal.controller.mapper.MunicipioMapper;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class MunicipioController implements MunicipiosApi {

    private final MunicipioUseCase useCase;
    private final MunicipioMapper mapper;

    public MunicipioController(MunicipioUseCase useCase, MunicipioMapper mapper) {
        this.useCase = useCase;
        this.mapper = mapper;
    }

    @Override
    public ResponseEntity<ApiResponse<List<MunicipioResponse>>> listMunicipios(Integer page, Integer size) {
        MunicipioPageResult result = useCase.list(page, size);
        return pageResponse(result);
    }

    @Override
    public ResponseEntity<ApiResponse<List<MunicipioResponse>>> listMunicipiosByProvincia(
            Long id, Integer page, Integer size) {
        MunicipioPageResult result = useCase.listByProvincia(id, page, size);
        return pageResponse(result);
    }

    @Override
    public ResponseEntity<ApiResponse<List<MunicipioResponse>>> listMunicipiosByComunidad(
            Long id, Integer page, Integer size) {
        MunicipioPageResult result = useCase.listByComunidad(id, page, size);
        return pageResponse(result);
    }

    @Override
    public ResponseEntity<ApiResponse<MunicipioResponse>> getMunicipio(Long id) {
        MunicipioResult result = useCase.get(id);
        MunicipioResponse response = mapper.toResponse(result);
        return ResponseEntity.ok(ApiResponse.of(response));
    }

    @Override
    public ResponseEntity<ApiResponse<MunicipioResponse>> createMunicipio(MunicipioCreateRequest request) {
        MunicipioCreateCommand command = mapper.toCommand(request);
        MunicipioResult result = useCase.create(command);
        MunicipioResponse response = mapper.toResponse(result);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.withInfo(response, "Municipio creado"));
    }

    @Override
    public ResponseEntity<ApiResponse<MunicipioResponse>> updateMunicipio(Long id, MunicipioUpdateRequest request) {
        MunicipioUpdateCommand command = mapper.toCommand(request);
        MunicipioResult result = useCase.update(id, command);
        MunicipioResponse response = mapper.toResponse(result);
        return ResponseEntity.ok(ApiResponse.withInfo(response, "Municipio actualizado"));
    }

    @Override
    public ResponseEntity<ApiResponse<Void>> deleteMunicipio(Long id) {
        useCase.delete(id);
        return ResponseEntity.ok(ApiResponse.info("Municipio borrado"));
    }

    private ResponseEntity<ApiResponse<List<MunicipioResponse>>> pageResponse(MunicipioPageResult result) {
        return ResponseEntity.ok(ApiResponse.page(mapper.toResponses(result.content()), mapper.toPagination(result)));
    }
}
