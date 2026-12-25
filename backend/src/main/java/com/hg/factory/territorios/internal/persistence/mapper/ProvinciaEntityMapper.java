package com.hg.factory.territorios.internal.persistence.mapper;

import com.hg.factory.shared.mapper.MapStructConfig;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.persistence.entity.ComunidadEntity;
import com.hg.factory.territorios.internal.persistence.entity.ProvinciaEntity;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ObjectFactory;

import java.util.List;

@Mapper(config = MapStructConfig.class, uses = ComunidadEntityMapper.class)
public interface ProvinciaEntityMapper {

    Provincia toModel(ProvinciaEntity entity);

    List<Provincia> toModels(List<ProvinciaEntity> entities);

    @Mapping(target = "comunidad", ignore = true)
    ProvinciaEntity toEntity(Provincia provincia);

    @Mapping(target = "comunidad", ignore = true)
    void update(Provincia provincia, @MappingTarget ProvinciaEntity entity);

    Comunidad toComunidad(ComunidadEntity entity);

    @ObjectFactory
    default Provincia reconstitute(ProvinciaEntity entity) {
        return Provincia.reconstitute(
                entity.getId(),
                new ProvinciaCodigo(entity.getCodigo()),
                new TerritorioNombre(entity.getNombre()),
                toComunidad(entity.getComunidad()));
    }
}
