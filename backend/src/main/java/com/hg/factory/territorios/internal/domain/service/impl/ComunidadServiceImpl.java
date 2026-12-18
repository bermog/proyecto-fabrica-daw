package com.hg.factory.territorios.internal.domain.service.impl;

import com.hg.factory.territorios.internal.domain.exception.ComunidadNotFoundException;
import com.hg.factory.territorios.internal.domain.exception.TerritorioHasChildrenException;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.domain.repository.ComunidadRepository;
import com.hg.factory.territorios.internal.domain.repository.ProvinciaRepository;
import com.hg.factory.territorios.internal.domain.service.ComunidadService;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ComunidadServiceImpl implements ComunidadService {

    private final ComunidadRepository repository;
    private final ProvinciaRepository provinciaRepository;

    public ComunidadServiceImpl(ComunidadRepository repository, ProvinciaRepository provinciaRepository) {
        this.repository = repository;
        this.provinciaRepository = provinciaRepository;
    }

    @Override
    public List<Comunidad> list() {
        return repository.list();
    }

    @Override
    public Comunidad get(Long id) {
        return repository.find(id).orElseThrow(() -> new ComunidadNotFoundException(id));
    }

    @Override
    public Comunidad create(ComunidadCodigo codigo, TerritorioNombre nombre) {
        ComunidadCodigo assignedCodigo = codigo != null ? codigo : nextCodigo();
        return repository.save(Comunidad.create(assignedCodigo, nombre));
    }

    @Override
    public Comunidad update(Long id, ComunidadCodigo codigo, TerritorioNombre nombre) {
        Comunidad comunidad = get(id);
        comunidad.update(codigo, nombre);
        return repository.save(comunidad);
    }

    @Override
    public void delete(Long id) {
        if (!repository.exists(id)) {
            throw new ComunidadNotFoundException(id);
        }
        if (provinciaRepository.existsInComunidad(id)) {
            throw new TerritorioHasChildrenException("La comunidad autónoma", "provincias");
        }
        repository.delete(id);
    }

    private ComunidadCodigo nextCodigo() {
        return repository.findLastCodigo()
                .map(ComunidadCodigo::next)
                .orElse(ComunidadCodigo.first());
    }
}
