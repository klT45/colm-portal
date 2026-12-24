package com.research.portal.dataset.repo;

import com.research.portal.dataset.entity.DatasetEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DatasetRepository extends JpaRepository<DatasetEntity, String> {

    @Query(value = """
        SELECT DISTINCT d.*
        FROM datasets d
        LEFT JOIN dataset_keywords dk ON d.id = dk.dataset_id
        LEFT JOIN keywords k ON dk.keyword_id = k.id
        LEFT JOIN variables v ON d.id = v.dataset_id
        WHERE (:keyword IS NULL OR :keyword = ''
               OR LOWER(d.name) LIKE CONCAT('%', LOWER(:keyword), '%')
               OR LOWER(COALESCE(d.description, '')) LIKE CONCAT('%', LOWER(:keyword), '%')
               OR LOWER(COALESCE(d.long_description, '')) LIKE CONCAT('%', LOWER(:keyword), '%')
               OR LOWER(COALESCE(k.name, '')) LIKE CONCAT('%', LOWER(:keyword), '%')
               OR LOWER(COALESCE(v.name, '')) LIKE CONCAT('%', LOWER(:keyword), '%')
               OR LOWER(COALESCE(v.description, '')) LIKE CONCAT('%', LOWER(:keyword), '%'))
          AND (:regionJson IS NULL OR :regionJson = '' OR JSON_CONTAINS(d.regions, :regionJson))
          AND (:yearsCount = 0 OR v.year IN (:years))
          AND (:variableNamesCount = 0 OR v.name IN (:variableNames))
        """, nativeQuery = true)
    List<DatasetEntity> searchDatasets(
            @Param("keyword") String keyword,
            @Param("regionJson") String regionJson,
            @Param("years") List<Integer> years,
            @Param("yearsCount") int yearsCount,
            @Param("variableNames") List<String> variableNames,
            @Param("variableNamesCount") int variableNamesCount);
}
