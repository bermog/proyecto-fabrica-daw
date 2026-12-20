package com.hg.factory.territorios.internal.controller;

import com.hg.factory.shared.response.ApiResponse;
import com.hg.factory.territorios.internal.application.usecase.MunicipioUseCase;
import com.hg.factory.territorios.internal.application.usecase.dto.MunicipioPaginaResult;
import com.hg.factory.territorios.internal.controller.api.MunicipiosApi;
import com.hg.factory.territorios.internal.controller.dto.MunicipioCreateRequest;
import com.hg.factory.territorios.internal.controller.dto.MunicipioResponse;
import com.hg.factory.territorios.internal.controller.dto.MunicipioUpdateRequest;
import com.hg.factory.territorios.internal.controller.mapper.MunicipioMapper;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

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
        return pageResponse(useCase.list(page, size));
    }

    @Override
    public ResponseEntity<ApiResponse<List<MunicipioResponse>>> listMunicipiosByProvincia(Long id, Integer page, Integer size) {
        return pageResponse(useCase.listByProvincia(id, page, size));
    }

    @Override
    public ResponseEntity<ApiResponse<List<MunicipioResponse>>> listMunicipiosByComunidad(Long id, Integer page, Integer size) {
        return pageResponse(useCase.listByComunidad(id, page, size));
    }

    @Override
    public ResponseEntity<ApiResponse<MunicipioResponse>> getMunicipio(Long id) {
        return ResponseEntity.ok(ApiResponse.of(mapper.toResponse(useCase.get(id))));
    }

    @Override
    public ResponseEntity<ApiResponse<MunicipioResponse>> createMunicipio(MunicipioCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.of(mapper.toResponse(useCase.create(mapper.toCommand(request))), "Municipio creado"));
    }

    @Override
    public ResponseEntity<ApiResponse<MunicipioResponse>> updateMunicipio(Long id, MunicipioUpdateRequest request) {
        return ResponseEntity.ok(ApiResponse.of(mapper.toResponse(useCase.update(id, mapper.toCommand(request))), "Municipio actualizado"));
    }

    @Override
    public ResponseEntity<ApiResponse<Void>> deleteMunicipio(Long id) {
        useCase.delete(id);
        return ResponseEntity.ok(ApiResponse.of(null, "Municipio borrado"));
    }

    private ResponseEntity<ApiResponse<List<MunicipioResponse>>> pageResponse(MunicipioPaginaResult result) {
        return ResponseEntity.ok(ApiResponse.page(
                mapper.toResponses(result.contenido()), mapper.toPagination(result)));
    }
}
