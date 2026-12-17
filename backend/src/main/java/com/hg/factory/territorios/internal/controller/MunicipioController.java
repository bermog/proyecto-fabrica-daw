package com.hg.factory.territorios.internal.controller;

import com.hg.factory.territorios.internal.application.usecase.MunicipioUseCase;
import com.hg.factory.territorios.internal.controller.api.MunicipiosApi;
import com.hg.factory.territorios.internal.controller.dto.MunicipioCreateRequest;
import com.hg.factory.territorios.internal.controller.dto.MunicipioPaginaResponse;
import com.hg.factory.territorios.internal.controller.dto.MunicipioResponse;
import com.hg.factory.territorios.internal.controller.dto.MunicipioUpdateRequest;
import com.hg.factory.territorios.internal.controller.mapper.MunicipioMapper;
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
    public ResponseEntity<MunicipioPaginaResponse> listMunicipios(Integer page, Integer size) {
        return ResponseEntity.ok(mapper.toPaginaResponse(useCase.list(page, size)));
    }

    @Override
    public ResponseEntity<MunicipioPaginaResponse> listMunicipiosByProvincia(Long id, Integer page, Integer size) {
        return ResponseEntity.ok(mapper.toPaginaResponse(useCase.listByProvincia(id, page, size)));
    }

    @Override
    public ResponseEntity<MunicipioResponse> getMunicipio(Long id) {
        return ResponseEntity.ok(mapper.toResponse(useCase.get(id)));
    }

    @Override
    public ResponseEntity<MunicipioResponse> createMunicipio(MunicipioCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mapper.toResponse(useCase.create(mapper.toCommand(request))));
    }

    @Override
    public ResponseEntity<MunicipioResponse> updateMunicipio(Long id, MunicipioUpdateRequest request) {
        return ResponseEntity.ok(mapper.toResponse(useCase.update(id, mapper.toCommand(request))));
    }

    @Override
    public ResponseEntity<Void> deleteMunicipio(Long id) {
        useCase.delete(id);
        return ResponseEntity.noContent().build();
    }
}
