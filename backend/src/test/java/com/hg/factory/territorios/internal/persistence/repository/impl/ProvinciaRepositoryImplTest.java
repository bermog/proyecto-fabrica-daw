package com.hg.factory.territorios.internal.persistence.repository.impl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hg.factory.territorios.internal.domain.exception.CodigoAlreadyExistsException;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.Provincia;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.ProvinciaCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.persistence.entity.ComunidadEntity;
import com.hg.factory.territorios.internal.persistence.entity.ProvinciaEntity;
import com.hg.factory.territorios.internal.persistence.mapper.ProvinciaEntityMapper;
import com.hg.factory.territorios.internal.persistence.repository.dao.ComunidadDao;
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
class ProvinciaRepositoryImplTest {

    @Mock
    private ProvinciaDao dao;

    @Mock
    private ComunidadDao comunidadDao;

    @Mock
    private ProvinciaEntityMapper mapper;

    @Nested
    @DisplayName("save")
    class Save {

        @Test
        @DisplayName("Converts a provincia without id with the mapper and returns the saved one")
        void convertsNewProvinciaWithMapper() {
            ProvinciaRepositoryImpl repository = new ProvinciaRepositoryImpl(dao, comunidadDao, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.create(new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            ProvinciaEntity entity = new ProvinciaEntity();
            ProvinciaEntity savedEntity = new ProvinciaEntity();
            Provincia saved = Provincia.reconstitute(2L, new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            when(mapper.toEntity(provincia)).thenReturn(entity);
            when(dao.save(entity)).thenReturn(savedEntity);
            when(mapper.toModel(savedEntity)).thenReturn(saved);

            assertThat(repository.save(provincia)).isSameAs(saved);
        }

        @Test
        @DisplayName("Loads a provincia with id from the dao and updates it with the mapper")
        void updatesExistingProvincia() {
            ProvinciaRepositoryImpl repository = new ProvinciaRepositoryImpl(dao, comunidadDao, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.reconstitute(2L, new ProvinciaCodigo("11"), new TerritorioNombre("Cádiz"), comunidad);
            ProvinciaEntity entity = new ProvinciaEntity();
            ProvinciaEntity savedEntity = new ProvinciaEntity();
            when(dao.findById(2L)).thenReturn(Optional.of(entity));
            when(dao.save(entity)).thenReturn(savedEntity);
            when(mapper.toModel(savedEntity)).thenReturn(provincia);

            assertThat(repository.save(provincia)).isSameAs(provincia);
            verify(mapper).update(provincia, entity);
        }

        @Test
        @DisplayName("Links the comunidad with getReference of the comunidad dao")
        void linksComunidadByReference() {
            ProvinciaRepositoryImpl repository = new ProvinciaRepositoryImpl(dao, comunidadDao, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.create(new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            ProvinciaEntity entity = new ProvinciaEntity();
            ComunidadEntity comunidadReference = new ComunidadEntity();
            when(mapper.toEntity(provincia)).thenReturn(entity);
            when(comunidadDao.getReference(1L)).thenReturn(comunidadReference);

            repository.save(provincia);

            assertThat(entity.getComunidad()).isSameAs(comunidadReference);
            verify(dao).save(entity);
        }

        @Test
        @DisplayName("A UNIQUE violation comes out as CodigoAlreadyExistsException with the codigo")
        void uniqueViolationComesOutAsCodigoAlreadyExists() {
            ProvinciaRepositoryImpl repository = new ProvinciaRepositoryImpl(dao, comunidadDao, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.create(new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            ProvinciaEntity entity = new ProvinciaEntity();
            ConstraintViolationException unique = new ConstraintViolationException(
                    "Duplicate entry", new SQLException("Duplicate entry"), ConstraintKind.UNIQUE, "codigo");
            when(mapper.toEntity(provincia)).thenReturn(entity);
            when(dao.save(entity)).thenThrow(new DataIntegrityViolationException("Duplicate entry", unique));

            assertThatThrownBy(() -> repository.save(provincia))
                    .isInstanceOf(CodigoAlreadyExistsException.class)
                    .hasMessage("Ya existe la provincia 04")
                    .hasFieldOrPropertyWithValue("code", "CODIGO_ALREADY_EXISTS");
        }

        @Test
        @DisplayName("Any other DataIntegrityViolationException comes out unchanged")
        void otherDataIntegrityViolationComesOutUnchanged() {
            ProvinciaRepositoryImpl repository = new ProvinciaRepositoryImpl(dao, comunidadDao, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            Provincia provincia = Provincia.create(new ProvinciaCodigo("04"), new TerritorioNombre("Almería"), comunidad);
            ProvinciaEntity entity = new ProvinciaEntity();
            ConstraintViolationException foreignKey = new ConstraintViolationException(
                    "Foreign key fails", new SQLException("Foreign key fails"), ConstraintKind.FOREIGN_KEY, "comunidad_id");
            DataIntegrityViolationException violation = new DataIntegrityViolationException("Foreign key fails", foreignKey);
            when(mapper.toEntity(provincia)).thenReturn(entity);
            when(dao.save(entity)).thenThrow(violation);

            assertThatThrownBy(() -> repository.save(provincia)).isSameAs(violation);
        }
    }
}
