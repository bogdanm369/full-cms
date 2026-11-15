package com.fullcms.article;

import java.time.Instant;
import java.util.Set;

import com.fullcms.category.CategoryDto;

public record ArticleDto(
    Long id,
    String title,
    String slug,
    String excerpt,
    String content,
    ArticleStatus status,
    CategoryDto category,
    Set<String> tags,
    String authorUsername,
    Instant createdAt,
    Instant updatedAt,
    Instant publishedAt
) {

    public static ArticleDto from(Article a) {
        return new ArticleDto(
            a.getId(),
            a.getTitle(),
            a.getSlug(),
            a.getExcerpt(),
            a.getContent(),
            a.getStatus(),
            a.getCategory() != null ? CategoryDto.from(a.getCategory()) : null,
            a.getTags(),
            a.getAuthorUsername(),
            a.getCreatedAt(),
            a.getUpdatedAt(),
            a.getPublishedAt()
        );
    }

    /** Listing variant without the (potentially large) content body. */
    public static ArticleDto summaryFrom(Article a) {
        return new ArticleDto(
            a.getId(),
            a.getTitle(),
            a.getSlug(),
            a.getExcerpt(),
            null,
            a.getStatus(),
            a.getCategory() != null ? CategoryDto.from(a.getCategory()) : null,
            a.getTags(),
            a.getAuthorUsername(),
            a.getCreatedAt(),
            a.getUpdatedAt(),
            a.getPublishedAt()
        );
    }
}
