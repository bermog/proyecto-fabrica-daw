package com.hg.factory.territorios.internal.persistence.repository.impl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hg.factory.territorios.internal.domain.exception.CodigoAlreadyExistsException;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.Municipio;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.MunicipioCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.persistence.entity.MunicipioEntity;
import com.hg.factory.territorios.internal.persistence.entity.ProvinciaEntity;
import com.hg.factory.territorios.internal.persistence.mapper.MunicipioEntityMapper;
import com.hg.factory.territorios.internal.persistence.repository.dao.MunicipioDao;
import com.hg.factory.territorios.internal.persistence.repository.dao.ProvinciaDao;
import java.sql.SQLException;
import java.util.Optional;
import org.hibernate.exception.ConstraintViolationException;
import org.hibernate.exception.ConstraintViolationException.ConstraintKind;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

@ExtendWith(MockitoExtension.class)
class MunicipioRepositoryImplTest {

    @Mock
    private MunicipioDao dao;

    @Mock
    private ProvinciaDao provinciaDao;

    @Mock
    private MunicipioEntityMapper mapper;

    @Nested
    @DisplayName("save")
    class Save {

        @Test
        @DisplayName("Converts a municipio without id with the mapper and returns the saved one")
        void convertsNewMunicipioWithMapper() {
            MunicipioRepositoryImpl repository = new MunicipioRepositoryImpl(dao, provinciaDao, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(2L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            Municipio municipio = Municipio.create(new MunicipioCodigo("04013"), new TerritorioNombre("Almería"), provincia);
            MunicipioEntity entity = new MunicipioEntity();
            MunicipioEntity savedEntity = new MunicipioEntity();
            Municipio saved = Municipio.reconstitute(3L, new MunicipioCodigo("04013"), new TerritorioNombre("Almería"), provincia);
            when(mapper.toEntity(municipio)).thenReturn(entity);
            when(dao.save(entity)).thenReturn(savedEntity);
            when(mapper.toModel(savedEntity)).thenReturn(saved);

            assertThat(repository.save(municipio)).isSameAs(saved);
        }

        @Test
        @DisplayName("Loads a municipio with id from the dao and updates it with the mapper")
        void updatesExistingMunicipio() {
            MunicipioRepositoryImpl repository = new MunicipioRepositoryImpl(dao, provinciaDao, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(2L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            Municipio municipio = Municipio.reconstitute(3L, new MunicipioCodigo("04029"), new TerritorioNombre("Berja"), provincia);
            MunicipioEntity entity = new MunicipioEntity();
            MunicipioEntity savedEntity = new MunicipioEntity();
            when(dao.findById(3L)).thenReturn(Optional.of(entity));
            when(dao.save(entity)).thenReturn(savedEntity);
            when(mapper.toModel(savedEntity)).thenReturn(municipio);

            assertThat(repository.save(municipio)).isSameAs(municipio);
            verify(mapper).update(municipio, entity);
        }

        @Test
        @DisplayName("Links the provincia with getReference of the provincia dao")
        void linksProvinciaByReference() {
            MunicipioRepositoryImpl repository = new MunicipioRepositoryImpl(dao, provinciaDao, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(2L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            Municipio municipio = Municipio.create(new MunicipioCodigo("04013"), new TerritorioNombre("Almería"), provincia);
            MunicipioEntity entity = new MunicipioEntity();
            ProvinciaEntity provinciaReference = new ProvinciaEntity();
            when(mapper.toEntity(municipio)).thenReturn(entity);
            when(provinciaDao.getReference(2L)).thenReturn(provinciaReference);

            repository.save(municipio);

            assertThat(entity.getProvincia()).isSameAs(provinciaReference);
            verify(dao).save(entity);
        }

        @Test
        @DisplayName("A UNIQUE violation comes out as CodigoAlreadyExistsException with the codigo")
        void uniqueViolationComesOutAsCodigoAlreadyExists() {
            MunicipioRepositoryImpl repository = new MunicipioRepositoryImpl(dao, provinciaDao, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(2L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            Municipio municipio = Municipio.create(new MunicipioCodigo("04013"), new TerritorioNombre("Almería"), provincia);
            MunicipioEntity entity = new MunicipioEntity();
            ConstraintViolationException unique = new ConstraintViolationException(
                    "Duplicate entry", new SQLException("Duplicate entry"), ConstraintKind.UNIQUE, "codigo");
            when(mapper.toEntity(municipio)).thenReturn(entity);
            when(dao.save(entity)).thenThrow(new DataIntegrityViolationException("Duplicate entry", unique));

            assertThatThrownBy(() -> repository.save(municipio))
                    .isInstanceOf(CodigoAlreadyExistsException.class)
                    .hasMessage("Ya existe el municipio 04013")
                    .hasFieldOrPropertyWithValue("code", "CODIGO_ALREADY_EXISTS");
        }

        @Test
        @DisplayName("Any other DataIntegrityViolationException comes out unchanged")
        void otherDataIntegrityViolationComesOutUnchanged() {
            MunicipioRepositoryImpl repository = new MunicipioRepositoryImpl(dao, provinciaDao, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(2L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            Municipio municipio = Municipio.create(new MunicipioCodigo("04013"), new TerritorioNombre("Almería"), provincia);
            MunicipioEntity entity = new MunicipioEntity();
            ConstraintViolationException foreignKey = new ConstraintViolationException(
                    "Foreign key fails", new SQLException("Foreign key fails"), ConstraintKind.FOREIGN_KEY, "provincia_id");
            DataIntegrityViolationException violation = new DataIntegrityViolationException("Foreign key fails", foreignKey);
            when(mapper.toEntity(municipio)).thenReturn(entity);
            when(dao.save(entity)).thenThrow(violation);

            assertThatThrownBy(() -> repository.save(municipio)).isSameAs(violation);
        }
    }
}
