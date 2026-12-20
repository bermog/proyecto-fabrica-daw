package com.hg.factory.territorios.internal.domain.service.impl;

import com.hg.factory.shared.domain.Pagina;
import com.hg.factory.territorios.internal.domain.exception.ComunidadNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.MunicipioNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.ProvinciaNotFoundException;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.domain.repository.ComunidadRepository;
import com.hg.factory.territorios.internal.domain.repository.MunicipioRepository;
import com.hg.factory.territorios.internal.domain.repository.ProvinciaRepository;
import com.hg.factory.territorios.internal.domain.service.MunicipioService;
import org.springframework.stereotype.Service;

@Service
public class MunicipioServiceImpl implements MunicipioService {

    private final MunicipioRepository repository;
    private final ProvinciaRepository provinciaRepository;
    private final ComunidadRepository comunidadRepository;

    public MunicipioServiceImpl(
            MunicipioRepository repository,
            ProvinciaRepository provinciaRepository,
            ComunidadRepository comunidadRepository) {
        this.repository = repository;
        this.provinciaRepository = provinciaRepository;
        this.comunidadRepository = comunidadRepository;
    }

    @Override
    public Pagina<Municipio> list(int page, int size) {
        return repository.list(page, size);
    }

    @Override
    public Pagina<Municipio> listByProvincia(Long provinciaId, int page, int size) {
        checkProvinciaExists(provinciaId);
        return repository.listByProvincia(provinciaId, page, size);
    }

    @Override
    public Pagina<Municipio> listByComunidad(Long comunidadId, int page, int size) {
        checkComunidadExists(comunidadId);
        return repository.listByComunidad(comunidadId, page, size);
    }

    @Override
    public Municipio get(Long id) {
        return repository.find(id).orElseThrow(() -> new MunicipioNotFoundException(id));
    }

    @Override
    public Municipio create(MunicipioCodigo codigo, TerritorioNombre nombre, Long provinciaId) {
        Provincia provincia = getProvincia(provinciaId);
        MunicipioCodigo assignedCodigo = codigo != null ? codigo : nextCodigo(provincia);
        return repository.save(Municipio.create(assignedCodigo, nombre, provincia));
    }

    @Override
    public Municipio update(Long id, MunicipioCodigo codigo, TerritorioNombre nombre, Long provinciaId) {
        Municipio municipio = get(id);
        municipio.update(codigo, nombre, getProvincia(provinciaId));
        return repository.save(municipio);
    }

    @Override
    public void delete(Long id) {
        if (!repository.exists(id)) {
            throw new MunicipioNotFoundException(id);
        }
        repository.delete(id);
    }

    private void checkProvinciaExists(Long provinciaId) {
        if (!provinciaRepository.exists(provinciaId)) {
            throw new ProvinciaNotFoundException(provinciaId);
        }
    }

    private void checkComunidadExists(Long comunidadId) {
        if (!comunidadRepository.exists(comunidadId)) {
            throw new ComunidadNotFoundException(comunidadId);
        }
    }

    private Provincia getProvincia(Long provinciaId) {
        return provinciaRepository
                .find(provinciaId)
                .orElseThrow(() -> new ProvinciaNotFoundException(provinciaId));
    }

    private MunicipioCodigo nextCodigo(Provincia provincia) {
        return repository.findLastCodigoInProvincia(provincia.getId())
                .map(MunicipioCodigo::next)
                .orElseGet(() -> MunicipioCodigo.first(provincia.getCodigo()));
    }
}
