package com.hg.factory.territorios.internal.persistence.repository.dao.impl;

import com.hg.factory.territorios.internal.persistence.entity.ComunidadEntity;
import com.hg.factory.territorios.internal.persistence.repository.dao.ComunidadDao;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class ComunidadDaoImpl implements ComunidadDao {

    @PersistenceContext private EntityManager entityManager;

    @Override
    public List<ComunidadEntity> findAll() {
        return entityManager
                .createQuery("select c from ComunidadEntity c order by c.codigo", ComunidadEntity.class)
                .getResultList();
    }

    @Override
    public Optional<ComunidadEntity> findById(Long id) {
        return Optional.ofNullable(entityManager.find(ComunidadEntity.class, id));
    }

    @Override
    public boolean existsById(Long id) {
        long count =
                entityManager
                        .createQuery("select count(c) from ComunidadEntity c where c.id = :id", Long.class)
                        .setParameter("id", id)
                        .getSingleResult();
        return count > 0;
    }

    @Override
    public Optional<String> findLastCodigo() {
        return entityManager
                .createQuery("select c.codigo from ComunidadEntity c order by c.codigo desc", String.class)
                .setMaxResults(1)
                .getResultStream()
                .findFirst();
    }

    @Override
    public ComunidadEntity getReference(Long id) {
        return entityManager.getReference(ComunidadEntity.class, id);
    }

    @Override
    public ComunidadEntity save(ComunidadEntity entity) {
        if (entity.getId() == null) {
            entityManager.persist(entity);
        }
        entityManager.flush();
        return entity;
    }

    @Override
    public void deleteById(Long id) {
        entityManager.remove(entityManager.getReference(ComunidadEntity.class, id));
        entityManager.flush();
    }
}
