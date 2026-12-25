package com.hg.factory.territorios.internal.persistence.repository.impl;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.hg.factory.territorios.internal.domain.exception.CodigoAlreadyExistsException;
import com.hg.factory.territorios.internal.domain.model.Comunidad;
import com.hg.factory.territorios.internal.domain.model.vo.ComunidadCodigo;
import com.hg.factory.territorios.internal.domain.model.vo.TerritorioNombre;
import com.hg.factory.territorios.internal.persistence.entity.ComunidadEntity;
import com.hg.factory.territorios.internal.persistence.mapper.ComunidadEntityMapper;
import com.hg.factory.territorios.internal.persistence.repository.dao.ComunidadDao;

import org.hibernate.exception.ConstraintViolationException;
import org.hibernate.exception.ConstraintViolationException.ConstraintKind;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

import java.sql.SQLException;
import java.util.Optional;

@ExtendWith(MockitoExtension.class)
class ComunidadRepositoryImplTest {

    @Mock private ComunidadDao dao;

    @Mock private ComunidadEntityMapper mapper;

    @Nested
    @DisplayName("save")
    class Save {

        @Test
        @DisplayName("Converts a comunidad without id with the mapper and returns the saved one")
        void convertsNewComunidadWithMapper() {
            ComunidadRepositoryImpl repository = new ComunidadRepositoryImpl(dao, mapper);
            Comunidad comunidad = Comunidad.create(new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            ComunidadEntity entity = new ComunidadEntity();
            ComunidadEntity savedEntity = new ComunidadEntity();
            Comunidad saved = andalucia();
            when(mapper.toEntity(comunidad)).thenReturn(entity);
            when(dao.save(entity)).thenReturn(savedEntity);
            when(mapper.toModel(savedEntity)).thenReturn(saved);

            assertThat(repository.save(comunidad)).isSameAs(saved);
        }

        @Test
        @DisplayName("Loads a comunidad with id from the dao and updates it with the mapper")
        void updatesExistingComunidad() {
            ComunidadRepositoryImpl repository = new ComunidadRepositoryImpl(dao, mapper);
            Comunidad comunidad = Comunidad.reconstitute(1L, new ComunidadCodigo("02"), new TerritorioNombre("Aragón"));
            ComunidadEntity entity = new ComunidadEntity();
            ComunidadEntity savedEntity = new ComunidadEntity();
            when(dao.findById(1L)).thenReturn(Optional.of(entity));
            when(dao.save(entity)).thenReturn(savedEntity);
            when(mapper.toModel(savedEntity)).thenReturn(comunidad);

            assertThat(repository.save(comunidad)).isSameAs(comunidad);
            verify(mapper).update(comunidad, entity);
        }

        @Test
        @DisplayName("A UNIQUE violation comes out as CodigoAlreadyExistsException with the codigo")
        void uniqueViolationComesOutAsCodigoAlreadyExists() {
            ComunidadRepositoryImpl repository = new ComunidadRepositoryImpl(dao, mapper);
            Comunidad comunidad = Comunidad.create(new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            ComunidadEntity entity = new ComunidadEntity();
            ConstraintViolationException unique =
                    new ConstraintViolationException(
                            "Duplicate entry", new SQLException("Duplicate entry"), ConstraintKind.UNIQUE, "codigo");
            when(mapper.toEntity(comunidad)).thenReturn(entity);
            when(dao.save(entity)).thenThrow(new DataIntegrityViolationException("Duplicate entry", unique));

            assertThatThrownBy(() -> repository.save(comunidad))
                    .isInstanceOf(CodigoAlreadyExistsException.class)
                    .hasMessage("Ya existe la comunidad autónoma 01")
                    .hasFieldOrPropertyWithValue("code", "CODIGO_ALREADY_EXISTS");
        }

        @Test
        @DisplayName("Any other DataIntegrityViolationException comes out unchanged")
        void otherDataIntegrityViolationComesOutUnchanged() {
            ComunidadRepositoryImpl repository = new ComunidadRepositoryImpl(dao, mapper);
            Comunidad comunidad = Comunidad.create(new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
            ComunidadEntity entity = new ComunidadEntity();
            ConstraintViolationException notNull =
                    new ConstraintViolationException(
                            "Column cannot be null",
                            new SQLException("Column cannot be null"),
                            ConstraintKind.NOT_NULL,
                            "nombre");
            DataIntegrityViolationException violation =
                    new DataIntegrityViolationException("Column cannot be null", notNull);
            when(mapper.toEntity(comunidad)).thenReturn(entity);
            when(dao.save(entity)).thenThrow(violation);

            assertThatThrownBy(() -> repository.save(comunidad)).isSameAs(violation);
        }
    }

    private static Comunidad andalucia() {
        return Comunidad.reconstitute(1L, new ComunidadCodigo("01"), new TerritorioNombre("Andalucía"));
    }
}
