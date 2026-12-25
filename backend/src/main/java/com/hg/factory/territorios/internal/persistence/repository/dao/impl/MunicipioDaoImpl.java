package com.hg.factory.territorios.internal.persistence.repository.dao.impl;

import com.hg.factory.territorios.internal.persistence.entity.MunicipioEntity;
import com.hg.factory.territorios.internal.persistence.repository.dao.MunicipioDao;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class MunicipioDaoImpl implements MunicipioDao {

    @PersistenceContext private EntityManager entityManager;

    @Override
    public List<MunicipioEntity> findPage(int page, int size) {
        return entityManager
                .createQuery(
                        """
                        select m from MunicipioEntity m
                        join fetch m.provincia p
                        join fetch p.comunidad
                        order by m.codigo
                        """,
                        MunicipioEntity.class)
                .setFirstResult(page * size)
                .setMaxResults(size)
                .getResultList();
    }

    @Override
    public long count() {
        return entityManager.createQuery("select count(m) from MunicipioEntity m", Long.class).getSingleResult();
    }

    @Override
    public List<MunicipioEntity> findPageByProvincia(Long provinciaId, int page, int size) {
        return entityManager
                .createQuery(
                        """
                        select m from MunicipioEntity m
                        join fetch m.provincia p
                        join fetch p.comunidad
                        where p.id = :provinciaId
                        order by m.codigo
                        """,
                        MunicipioEntity.class)
                .setParameter("provinciaId", provinciaId)
                .setFirstResult(page * size)
                .setMaxResults(size)
                .getResultList();
    }

    @Override
    public long countByProvincia(Long provinciaId) {
        return entityManager
                .createQuery("select count(m) from MunicipioEntity m where m.provincia.id = :provinciaId", Long.class)
                .setParameter("provinciaId", provinciaId)
                .getSingleResult();
    }

    @Override
    public List<MunicipioEntity> findPageByComunidad(Long comunidadId, int page, int size) {
        return entityManager
                .createQuery(
                        """
                        select m from MunicipioEntity m
                        join fetch m.provincia p
                        join fetch p.comunidad
                        where p.comunidad.id = :comunidadId
                        order by m.codigo
                        """,
                        MunicipioEntity.class)
                .setParameter("comunidadId", comunidadId)
                .setFirstResult(page * size)
                .setMaxResults(size)
                .getResultList();
    }

    @Override
    public long countByComunidad(Long comunidadId) {
        return entityManager
                .createQuery(
                        "select count(m) from MunicipioEntity m where m.provincia.comunidad.id = :comunidadId",
                        Long.class)
                .setParameter("comunidadId", comunidadId)
                .getSingleResult();
    }

    @Override
    public Optional<MunicipioEntity> findById(Long id) {
        return Optional.ofNullable(entityManager.find(MunicipioEntity.class, id));
    }

    @Override
    public boolean existsById(Long id) {
        long count =
                entityManager
                        .createQuery("select count(m) from MunicipioEntity m where m.id = :id", Long.class)
                        .setParameter("id", id)
                        .getSingleResult();
        return count > 0;
    }

    @Override
    public boolean existsByProvincia(Long provinciaId) {
        return countByProvincia(provinciaId) > 0;
    }

    @Override
    public Optional<String> findLastCodigoByProvincia(Long provinciaId) {
        return entityManager
                .createQuery(
                        """
                        select m.codigo from MunicipioEntity m
                        where m.provincia.id = :provinciaId
                        order by m.codigo desc
                        """,
                        String.class)
                .setParameter("provinciaId", provinciaId)
                .setMaxResults(1)
                .getResultStream()
                .findFirst();
    }

    @Override
    public MunicipioEntity save(MunicipioEntity entity) {
        if (entity.getId() == null) {
            entityManager.persist(entity);
        }
        entityManager.flush();
        return entity;
    }

    @Override
    public void deleteById(Long id) {
        entityManager.remove(entityManager.getReference(MunicipioEntity.class, id));
        entityManager.flush();
    }
}
