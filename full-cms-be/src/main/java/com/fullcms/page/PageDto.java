package com.fullcms.page;

import java.time.Instant;

public record PageDto(
    Long id,
    String title,
    String slug,
    String content,
    int sortOrder,
    boolean published,
    boolean showInNav,
    Instant createdAt,
    Instant updatedAt
) {

    public static PageDto from(CmsPage p) {
        return new PageDto(p.getId(), p.getTitle(), p.getSlug(), p.getContent(),
            p.getSortOrder(), p.isPublished(), p.isShowInNav(), p.getCreatedAt(), p.getUpdatedAt());
    }

    /** Navigation/listing variant without the content body. */
    public static PageDto summaryFrom(CmsPage p) {
        return new PageDto(p.getId(), p.getTitle(), p.getSlug(), null,
            p.getSortOrder(), p.isPublished(), p.isShowInNav(), p.getCreatedAt(), p.getUpdatedAt());
    }
}
