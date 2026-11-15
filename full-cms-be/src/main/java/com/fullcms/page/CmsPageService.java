package com.fullcms.page;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fullcms.common.NotFoundException;

@Service
@Transactional
public class CmsPageService {

    private final CmsPageRepository repository;

    public CmsPageService(CmsPageRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<CmsPage> findAll() {
        return repository.findAllByOrderBySortOrderAsc();
    }

    @Transactional(readOnly = true)
    public List<CmsPage> findPublished() {
        return repository.findByPublishedTrueOrderBySortOrderAsc();
    }

    @Transactional(readOnly = true)
    public CmsPage getById(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new NotFoundException("Page %d not found".formatted(id)));
    }

    @Transactional(readOnly = true)
    public CmsPage getPublishedBySlug(String slug) {
        return repository.findBySlugAndPublishedTrue(slug)
            .orElseThrow(() -> new NotFoundException("Page '%s' not found".formatted(slug)));
    }

    public PageDto create(PageRequest request) {
        CmsPage page = new CmsPage();
        apply(page, request);
        return PageDto.from(repository.save(page));
    }

    public PageDto update(Long id, PageRequest request) {
        CmsPage page = getById(id);
        apply(page, request);
        return PageDto.from(repository.save(page));
    }

    public void delete(Long id) {
        repository.delete(getById(id));
    }

    private void apply(CmsPage page, PageRequest request) {
        page.setTitle(request.title());
        page.setSlug(request.slug());
        page.setContent(request.content());
        page.setSortOrder(request.sortOrder());
        page.setPublished(request.published());
        page.setShowInNav(request.showInNav());
    }
}
