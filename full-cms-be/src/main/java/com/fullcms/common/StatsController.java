package com.fullcms.common;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fullcms.article.ArticleRepository;
import com.fullcms.article.ArticleStatus;
import com.fullcms.category.CategoryRepository;
import com.fullcms.page.CmsPageRepository;

@RestController
@RequestMapping("/api/admin/stats")
public class StatsController {

    public record Stats(long articles, long publishedArticles, long draftArticles,
                        long pages, long categories) {}

    private final ArticleRepository articles;
    private final CmsPageRepository pages;
    private final CategoryRepository categories;

    public StatsController(ArticleRepository articles, CmsPageRepository pages,
                           CategoryRepository categories) {
        this.articles = articles;
        this.pages = pages;
        this.categories = categories;
    }

    @GetMapping
    public Stats stats() {
        long published = articles.countByStatus(ArticleStatus.PUBLISHED);
        long total = articles.count();
        return new Stats(total, published, total - published, pages.count(), categories.count());
    }
}
