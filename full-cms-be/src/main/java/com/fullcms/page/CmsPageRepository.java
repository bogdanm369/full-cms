package com.fullcms.page;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CmsPageRepository extends JpaRepository<CmsPage, Long> {

    Optional<CmsPage> findBySlugAndPublishedTrue(String slug);

    List<CmsPage> findByPublishedTrueOrderBySortOrderAsc();

    List<CmsPage> findAllByOrderBySortOrderAsc();
}
