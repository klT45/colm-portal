package com.research.portal.mail.repo;

import com.research.portal.mail.entity.MailTemplateEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MailTemplateRepository extends JpaRepository<MailTemplateEntity, Long> {
    Optional<MailTemplateEntity> findByCode(String code);

    List<MailTemplateEntity> findAllByOrderByIdAsc();

    boolean existsByCode(String code);
}
