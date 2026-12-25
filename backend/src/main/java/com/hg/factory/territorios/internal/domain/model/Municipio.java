package com.hg.factory.territorios.internal.domain.model;

import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;

public class Municipio {

    private final Long id;
    private MunicipioCodigo codigo;
    private TerritorioNombre nombre;
    private Provincia provincia;

    private Municipio(Long id, MunicipioCodigo codigo, TerritorioNombre nombre, Provincia provincia) {
        this.id = id;
        this.codigo = codigo;
        this.nombre = nombre;
        this.provincia = provincia;
    }

    public static Municipio create(MunicipioCodigo codigo, TerritorioNombre nombre, Provincia provincia) {
        return new Municipio(null, codigo, nombre, provincia);
    }

    public static Municipio reconstitute(
            Long id, MunicipioCodigo codigo, TerritorioNombre nombre, Provincia provincia) {
        return new Municipio(id, codigo, nombre, provincia);
    }

    public void update(MunicipioCodigo codigo, TerritorioNombre nombre, Provincia provincia) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.provincia = provincia;
    }

    public Long getId() {
        return id;
    }

    public MunicipioCodigo getCodigo() {
        return codigo;
    }

    public TerritorioNombre getNombre() {
        return nombre;
    }

    public Provincia getProvincia() {
        return provincia;
    }
}
