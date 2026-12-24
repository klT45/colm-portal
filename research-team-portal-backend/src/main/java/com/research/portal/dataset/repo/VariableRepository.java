package com.research.portal.dataset.repo;

import com.research.portal.dataset.entity.VariableEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VariableRepository extends JpaRepository<VariableEntity, Integer> {

    List<VariableEntity> findByDatasetIdOrderByYearAsc(String datasetId);

    List<VariableEntity> findByDatasetIdAndName(String datasetId, String name);

    Optional<VariableEntity> findByDatasetIdAndNameAndYear(String datasetId, String name, Integer year);

    @Query("SELECT DISTINCT v.year FROM VariableEntity v WHERE v.datasetId = :datasetId ORDER BY v.year")
    List<Integer> findDistinctYearsByDatasetId(@Param("datasetId") String datasetId);

    @Query("SELECT DISTINCT v.name FROM VariableEntity v WHERE v.datasetId = :datasetId")
    List<String> findDistinctNamesByDatasetId(@Param("datasetId") String datasetId);
}
