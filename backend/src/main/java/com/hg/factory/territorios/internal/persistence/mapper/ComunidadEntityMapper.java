package com.hg.factory.territorios.internal.persistence.mapper;

import com.hg.factory.shared.mapper.MapStructConfig;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.persistence.entity.ComunidadEntity;
import java.util.List;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;
import org.mapstruct.ObjectFactory;

@Mapper(config = MapStructConfig.class)
public interface ComunidadEntityMapper {

    Comunidad toModel(ComunidadEntity entity);

    List<Comunidad> toModels(List<ComunidadEntity> entities);

    ComunidadEntity toEntity(Comunidad comunidad);

    void update(Comunidad comunidad, @MappingTarget ComunidadEntity entity);

    @ObjectFactory
    default Comunidad reconstitute(ComunidadEntity entity) {
        return Comunidad.reconstitute(
                entity.getId(),
                new ComunidadCodigo(entity.getCodigo()),
                new TerritorioNombre(entity.getNombre()));
    }
}
