package com.research.portal.pagecontent;

import com.research.portal.pagecontent.dto.PageContentDto;
import com.research.portal.pagecontent.entity.PageContentEntity;
import com.research.portal.pagecontent.repo.PageContentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PageContentService {

    private final PageContentRepository repo;

    public PageContentService(PageContentRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public List<PageContentDto> listAll() {
        return repo.findAll().stream().map(PageContentService::toDto).toList();
    }

    @Transactional(readOnly = true)
    public PageContentDto get(String pageKey) {
        PageContentEntity entity = repo.findByPageKey(pageKey)
                .orElseThrow(() -> new IllegalArgumentException("Page content not found"));
        return toDto(entity);
    }

    @Transactional
    public PageContentDto saveDraft(String pageKey, String contentJson) {
        PageContentEntity entity = repo.findByPageKey(pageKey).orElseGet(() -> {
            PageContentEntity created = new PageContentEntity();
            created.setPageKey(pageKey);
            created.setPublished(false);
            created.setDraftContentJson("{}");
            return created;
        });

        entity.setDraftContentJson(contentJson);
        return toDto(repo.save(entity));
    }

    @Transactional
    public PageContentDto publish(String pageKey) {
        PageContentEntity entity = repo.findByPageKey(pageKey)
                .orElseThrow(() -> new IllegalArgumentException("Page content not found"));

        entity.setPublishedContentJson(entity.getDraftContentJson());
        entity.setPublished(true);
        return toDto(repo.save(entity));
    }

    @Transactional(readOnly = true)
    public String getPublishedContent(String pageKey) {
        PageContentEntity entity = repo.findByPageKey(pageKey).orElse(null);
        if (entity == null) {
            return "{}";
        }
        if (Boolean.TRUE.equals(entity.getPublished()) && entity.getPublishedContentJson() != null) {
            return entity.getPublishedContentJson();
        }
        return "{}";
    }

    private static PageContentDto toDto(PageContentEntity entity) {
        PageContentDto dto = new PageContentDto();
        dto.setPageKey(entity.getPageKey());
        dto.setDraftContentJson(entity.getDraftContentJson());
        dto.setPublishedContentJson(entity.getPublishedContentJson());
        dto.setPublished(entity.getPublished());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }
}
