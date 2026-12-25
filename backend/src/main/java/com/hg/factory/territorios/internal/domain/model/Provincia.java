package com.hg.factory.territorios.internal.domain.model;

import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;

public class Provincia {

    private final Long id;
    private ProvinciaCodigo codigo;
    private TerritorioNombre nombre;
    private Comunidad comunidad;

    private Provincia(Long id, ProvinciaCodigo codigo, TerritorioNombre nombre, Comunidad comunidad) {
        this.id = id;
        this.codigo = codigo;
        this.nombre = nombre;
        this.comunidad = comunidad;
    }

    public static Provincia create(ProvinciaCodigo codigo, TerritorioNombre nombre, Comunidad comunidad) {
        return new Provincia(null, codigo, nombre, comunidad);
    }

    public static Provincia reconstitute(
            Long id, ProvinciaCodigo codigo, TerritorioNombre nombre, Comunidad comunidad) {
        return new Provincia(id, codigo, nombre, comunidad);
    }

    public void update(ProvinciaCodigo codigo, TerritorioNombre nombre, Comunidad comunidad) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.comunidad = comunidad;
    }

    public Long getId() {
        return id;
    }

    public ProvinciaCodigo getCodigo() {
        return codigo;
    }

    public TerritorioNombre getNombre() {
        return nombre;
    }

    public Comunidad getComunidad() {
        return comunidad;
    }
}
