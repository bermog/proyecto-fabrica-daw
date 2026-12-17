package com.hg.factory.territorios.internal.persistence.mapper;

import com.hg.factory.shared.domain.Pagina;
import com.hg.factory.shared.mapper.MapStructConfig;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.persistence.entity.MunicipioEntity;
import com.hg.factory.territorios.internal.persistence.entity.ProvinciaEntity;
import java.util.List;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ObjectFactory;

@Mapper(config = MapStructConfig.class, uses = ProvinciaEntityMapper.class)
public interface MunicipioEntityMapper {

    Municipio toModel(MunicipioEntity entity);

    List<Municipio> toModels(List<MunicipioEntity> entities);

    @Mapping(target = "provincia", ignore = true)
    MunicipioEntity toEntity(Municipio municipio);

    @Mapping(target = "provincia", ignore = true)
    void update(Municipio municipio, @MappingTarget MunicipioEntity entity);

    default Pagina<Municipio> toPagina(List<MunicipioEntity> entities, int page, int size, long total) {
        return new Pagina<>(toModels(entities), page, size, total, (int) Math.ceilDiv(total, size));
    }

    Provincia toProvincia(ProvinciaEntity entity);

    @ObjectFactory
    default Municipio reconstitute(MunicipioEntity entity) {
        return Municipio.reconstitute(
                entity.getId(),
                new MunicipioCodigo(entity.getCodigo()),
                new TerritorioNombre(entity.getNombre()),
                toProvincia(entity.getProvincia()));
    }
}
