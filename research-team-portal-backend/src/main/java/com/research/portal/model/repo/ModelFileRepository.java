package com.research.portal.model.repo;

import com.research.portal.model.entity.ModelFileEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ModelFileRepository extends JpaRepository<ModelFileEntity, Integer> {

    List<ModelFileEntity> findByModelIdAndParentIdIsNullOrderByFileTypeAscSortOrderAsc(Integer modelId);

    List<ModelFileEntity> findByModelIdAndParentIdOrderByFileTypeAscSortOrderAsc(Integer modelId, Integer parentId);

    List<ModelFileEntity> findByModelIdOrderByFileTypeAscSortOrderAsc(Integer modelId);

    void deleteByModelId(Integer modelId);
}
