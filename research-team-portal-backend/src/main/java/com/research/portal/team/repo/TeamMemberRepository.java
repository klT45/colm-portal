package com.research.portal.team.repo;

import com.research.portal.team.entity.TeamMemberEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TeamMemberRepository extends JpaRepository<TeamMemberEntity, Long> {
    List<TeamMemberEntity> findByIsDeletedFalseOrderBySortOrderAscIdAsc();

    Optional<TeamMemberEntity> findByMemberCodeAndIsDeletedFalse(String memberCode);

    Optional<TeamMemberEntity> findByIdAndIsDeletedFalse(Long id);
}
