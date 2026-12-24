package com.research.portal.user.repo;

import com.research.portal.user.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface UserRepository extends JpaRepository<UserEntity, Long> {

    Optional<UserEntity> findByUsernameIgnoreCaseAndDeletedId(String username, Long deletedId);

    Optional<UserEntity> findByEmailIgnoreCaseAndDeletedId(String email, Long deletedId);

    boolean existsByUsernameIgnoreCaseAndDeletedId(String username, Long deletedId);

    boolean existsByEmailIgnoreCaseAndDeletedId(String email, Long deletedId);

    boolean existsByPhoneAndDeletedId(String phone, Long deletedId);

    Optional<UserEntity> findByIdAndDeletedId(Long id, Long deletedId);

    List<UserEntity> findAllByDeletedId(Long deletedId);

    boolean existsByIdAndDeletedIdAndStatus(Long id, Long deletedId, Integer status);
}
