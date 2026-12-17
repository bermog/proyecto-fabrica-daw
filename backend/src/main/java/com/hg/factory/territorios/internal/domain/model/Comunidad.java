package com.hg.factory.territorios.internal.domain.model;

import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;

public class Comunidad {

    private final Long id;
    private ComunidadCodigo codigo;
    private TerritorioNombre nombre;

    private Comunidad(Long id, ComunidadCodigo codigo, TerritorioNombre nombre) {
        this.id = id;
        this.codigo = codigo;
        this.nombre = nombre;
    }

    public static Comunidad create(ComunidadCodigo codigo, TerritorioNombre nombre) {
        return new Comunidad(null, codigo, nombre);
    }

    public static Comunidad reconstitute(Long id, ComunidadCodigo codigo, TerritorioNombre nombre) {
        return new Comunidad(id, codigo, nombre);
    }

    public void update(ComunidadCodigo codigo, TerritorioNombre nombre) {
        this.codigo = codigo;
        this.nombre = nombre;
    }

    public Long getId() {
        return id;
    }

    public ComunidadCodigo getCodigo() {
        return codigo;
    }

    public TerritorioNombre getNombre() {
        return nombre;
    }
}
