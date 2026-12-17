package com.hg.factory.territorios.internal.domain.service.impl;

import com.hg.factory.territorios.internal.domain.exception.ComunidadNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.ProvinciaNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.TerritorioHasChildrenException;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.domain.repository.ComunidadRepository;
import com.hg.factory.territorios.internal.domain.repository.MunicipioRepository;
import com.hg.factory.territorios.internal.domain.repository.ProvinciaRepository;
import com.hg.factory.territorios.internal.domain.service.ProvinciaService;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ProvinciaServiceImpl implements ProvinciaService {

    private final ProvinciaRepository repository;
    private final ComunidadRepository comunidadRepository;
    private final MunicipioRepository municipioRepository;

    public ProvinciaServiceImpl(
            ProvinciaRepository repository,
            ComunidadRepository comunidadRepository,
            MunicipioRepository municipioRepository) {
        this.repository = repository;
        this.comunidadRepository = comunidadRepository;
        this.municipioRepository = municipioRepository;
    }

    @Override
    public List<Provincia> list() {
        return repository.list();
    }

    @Override
    public List<Provincia> listByComunidad(Long comunidadId) {
        checkComunidadExists(comunidadId);
        return repository.listByComunidad(comunidadId);
    }

    @Override
    public Provincia get(Long id) {
        return repository.find(id).orElseThrow(() -> new ProvinciaNotFoundException(id));
    }

    @Override
    public Provincia create(ProvinciaCodigo codigo, TerritorioNombre nombre, Long comunidadId) {
        Comunidad comunidad = getComunidad(comunidadId);
        ProvinciaCodigo assignedCodigo = codigo != null ? codigo : nextCodigo();
        return repository.save(Provincia.create(assignedCodigo, nombre, comunidad));
    }

    @Override
    public Provincia update(Long id, ProvinciaCodigo codigo, TerritorioNombre nombre, Long comunidadId) {
        Provincia provincia = get(id);
        provincia.update(codigo, nombre, getComunidad(comunidadId));
        return repository.save(provincia);
    }

    @Override
    public void delete(Long id) {
        if (!repository.exists(id)) {
            throw new ProvinciaNotFoundException(id);
        }
        if (municipioRepository.existsInProvincia(id)) {
            throw new TerritorioHasChildrenException("La provincia", "municipios");
        }
        repository.delete(id);
    }

    private ProvinciaCodigo nextCodigo() {
        return repository.findLastCodigo()
                .map(ProvinciaCodigo::next)
                .orElse(ProvinciaCodigo.first());
    }

    private void checkComunidadExists(Long comunidadId) {
        if (!comunidadRepository.exists(comunidadId)) {
            throw new ComunidadNotFoundException(comunidadId);
        }
    }

    private Comunidad getComunidad(Long comunidadId) {
        return comunidadRepository
                .find(comunidadId)
                .orElseThrow(() -> new ComunidadNotFoundException(comunidadId));
    }
}
