package com.hg.factory.territorios.internal.persistence.repository.dao.impl;

import com.hg.factory.territorios.internal.persistence.entity.ProvinciaEntity;
import com.hg.factory.territorios.internal.persistence.repository.dao.ProvinciaDao;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class ProvinciaDaoImpl implements ProvinciaDao {

    @PersistenceContext private EntityManager entityManager;

    @Override
    public List<ProvinciaEntity> findAll() {
        return entityManager
                .createQuery(
                        """
                        select p from ProvinciaEntity p
                        join fetch p.comunidad
                        order by p.codigo
                        """,
                        ProvinciaEntity.class)
                .getResultList();
    }

    @Override
    public List<ProvinciaEntity> findByComunidad(Long comunidadId) {
        return entityManager
                .createQuery(
                        """
                        select p from ProvinciaEntity p
                        join fetch p.comunidad
                        where p.comunidad.id = :comunidadId
                        order by p.codigo
                        """,
                        ProvinciaEntity.class)
                .setParameter("comunidadId", comunidadId)
                .getResultList();
    }

    @Override
    public Optional<ProvinciaEntity> findById(Long id) {
        return Optional.ofNullable(entityManager.find(ProvinciaEntity.class, id));
    }

    @Override
    public boolean existsById(Long id) {
        long count =
                entityManager
                        .createQuery("select count(p) from ProvinciaEntity p where p.id = :id", Long.class)
                        .setParameter("id", id)
                        .getSingleResult();
        return count > 0;
    }

    @Override
    public boolean existsByComunidad(Long comunidadId) {
        long count =
                entityManager
                        .createQuery(
                                "select count(p) from ProvinciaEntity p where p.comunidad.id = :comunidadId",
                                Long.class)
                        .setParameter("comunidadId", comunidadId)
                        .getSingleResult();
        return count > 0;
    }

    @Override
    public Optional<String> findLastCodigo() {
        return entityManager
                .createQuery("select p.codigo from ProvinciaEntity p order by p.codigo desc", String.class)
                .setMaxResults(1)
                .getResultStream()
                .findFirst();
    }

    @Override
    public ProvinciaEntity getReference(Long id) {
        return entityManager.getReference(ProvinciaEntity.class, id);
    }

    @Override
    public ProvinciaEntity save(ProvinciaEntity entity) {
        if (entity.getId() == null) {
            entityManager.persist(entity);
        }
        entityManager.flush();
        return entity;
    }

    @Override
    public void deleteById(Long id) {
        entityManager.remove(entityManager.getReference(ProvinciaEntity.class, id));
        entityManager.flush();
    }
}
