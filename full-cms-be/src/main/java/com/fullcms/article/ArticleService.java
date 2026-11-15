package com.fullcms.article;

import java.time.Instant;
import java.util.LinkedHashSet;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fullcms.category.CategoryService;
import com.fullcms.common.NotFoundException;

@Service
@Transactional
public class ArticleService {

    private final ArticleRepository repository;
    private final CategoryService categoryService;

    public ArticleService(ArticleRepository repository, CategoryService categoryService) {
        this.repository = repository;
        this.categoryService = categoryService;
    }

    @Transactional(readOnly = true)
    public Page<Article> findAll(int page, int size, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "updatedAt"));
        if (search != null && !search.isBlank()) {
            return repository.findByTitleContainingIgnoreCase(search.trim(), pageable);
        }
        return repository.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public Page<Article> findPublished(int page, int size, String categorySlug) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "publishedAt"));
        if (categorySlug != null && !categorySlug.isBlank()) {
            return repository.findByStatusAndCategorySlug(ArticleStatus.PUBLISHED, categorySlug, pageable);
        }
        return repository.findByStatus(ArticleStatus.PUBLISHED, pageable);
    }

    @Transactional(readOnly = true)
    public Article getById(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new NotFoundException("Article %d not found".formatted(id)));
    }

    @Transactional(readOnly = true)
    public Article getPublishedBySlug(String slug) {
        return repository.findBySlugAndStatus(slug, ArticleStatus.PUBLISHED)
            .orElseThrow(() -> new NotFoundException("Article '%s' not found".formatted(slug)));
    }

    public ArticleDto create(ArticleRequest request, String authorUsername) {
        Article article = new Article();
        article.setAuthorUsername(authorUsername);
        apply(article, request);
        return ArticleDto.from(repository.save(article));
    }

    public ArticleDto update(Long id, ArticleRequest request) {
        Article article = getById(id);
        apply(article, request);
        return ArticleDto.from(repository.save(article));
    }

    public void delete(Long id) {
        repository.delete(getById(id));
    }

    private void apply(Article article, ArticleRequest request) {
        article.setTitle(request.title());
        article.setSlug(request.slug());
        article.setExcerpt(request.excerpt());
        article.setContent(request.content());
        article.setCategory(request.categoryId() != null ? categoryService.getEntity(request.categoryId()) : null);
        article.setTags(request.tags() != null ? new LinkedHashSet<>(request.tags()) : new LinkedHashSet<>());

        boolean publishingNow = request.status() == ArticleStatus.PUBLISHED
            && article.getStatus() != ArticleStatus.PUBLISHED;
        article.setStatus(request.status());
        if (publishingNow && article.getPublishedAt() == null) {
            article.setPublishedAt(Instant.now());
        }
        if (request.status() != ArticleStatus.PUBLISHED) {
            article.setPublishedAt(null);
        }
    }
}
