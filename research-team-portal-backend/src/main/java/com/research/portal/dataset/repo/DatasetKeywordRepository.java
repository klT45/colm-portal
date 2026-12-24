package com.research.portal.dataset.repo;

import com.research.portal.dataset.entity.DatasetKeywordEntity;
import com.research.portal.dataset.entity.DatasetKeywordId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DatasetKeywordRepository extends JpaRepository<DatasetKeywordEntity, DatasetKeywordId> {
    List<DatasetKeywordEntity> findByDatasetId(String datasetId);
    List<DatasetKeywordEntity> findByKeywordId(Integer keywordId);
}
