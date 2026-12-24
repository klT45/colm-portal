package com.research.portal.publication.repo;

import com.research.portal.publication.entity.PublicationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PublicationRepository extends JpaRepository<PublicationEntity, Integer> {
    List<PublicationEntity> findByPublicationTypeOrderByYearDesc(String publicationType);
    List<PublicationEntity> findAllByOrderByYearDesc();
}
