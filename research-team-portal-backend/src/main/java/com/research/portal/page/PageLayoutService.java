package com.research.portal.page;

import com.research.portal.page.dto.PageLayoutDto;
import com.research.portal.page.entity.PageLayoutEntity;
import com.research.portal.page.repo.PageLayoutRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PageLayoutService {

    private final PageLayoutRepository repo;

    public PageLayoutService(PageLayoutRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public List<PageLayoutDto> listAll() {
        return repo.findAll().stream().map(PageLayoutService::toDto).toList();
    }

    @Transactional(readOnly = true)
    public PageLayoutDto get(String pageKey) {
        PageLayoutEntity e = repo.findByPageKey(pageKey)
                .orElseThrow(() -> new IllegalArgumentException("Page not found"));
        return toDto(e);
    }

    @Transactional
    public PageLayoutDto saveDraft(String pageKey, String schemaJson) {
        PageLayoutEntity e = repo.findByPageKey(pageKey).orElseGet(() -> {
            PageLayoutEntity n = new PageLayoutEntity();
            n.setPageKey(pageKey);
            n.setPublished(false);
            n.setDraftSchemaJson("{}");
            return n;
        });

        e.setDraftSchemaJson(schemaJson);
        PageLayoutEntity saved = repo.save(e);
        return toDto(saved);
    }

    @Transactional
    public PageLayoutDto publish(String pageKey) {
        PageLayoutEntity e = repo.findByPageKey(pageKey)
                .orElseThrow(() -> new IllegalArgumentException("Page not found"));

        e.setPublishedSchemaJson(e.getDraftSchemaJson());
        e.setPublished(true);
        return toDto(repo.save(e));
    }

    @Transactional(readOnly = true)
    public String getPublishedSchema(String pageKey) {
        PageLayoutEntity e = repo.findByPageKey(pageKey).orElse(null);
        if (e == null) {
            return "{}";
        }
        if (Boolean.TRUE.equals(e.getPublished()) && e.getPublishedSchemaJson() != null) {
            return e.getPublishedSchemaJson();
        }
        return "{}";
    }

    private static PageLayoutDto toDto(PageLayoutEntity e) {
        PageLayoutDto dto = new PageLayoutDto();
        dto.setPageKey(e.getPageKey());
        dto.setDraftSchemaJson(e.getDraftSchemaJson());
        dto.setPublishedSchemaJson(e.getPublishedSchemaJson());
        dto.setPublished(e.getPublished());
        dto.setUpdatedAt(e.getUpdatedAt());
        return dto;
    }
}
