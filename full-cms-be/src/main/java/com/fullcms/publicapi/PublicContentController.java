package com.fullcms.publicapi;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fullcms.article.ArticleDto;
import com.fullcms.article.ArticleService;
import com.fullcms.category.CategoryDto;
import com.fullcms.category.CategoryService;
import com.fullcms.common.PagedResponse;
import com.fullcms.page.CmsPageService;
import com.fullcms.page.PageDto;

@RestController
@RequestMapping("/api/public")
public class PublicContentController {

    private final ArticleService articleService;
    private final CmsPageService pageService;
    private final CategoryService categoryService;

    public PublicContentController(ArticleService articleService,
                                   CmsPageService pageService,
                                   CategoryService categoryService) {
        this.articleService = articleService;
        this.pageService = pageService;
        this.categoryService = categoryService;
    }

    @GetMapping("/articles")
    public PagedResponse<ArticleDto> articles(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        @RequestParam(required = false) String category
    ) {
        return PagedResponse.from(articleService.findPublished(page, size, category), ArticleDto::summaryFrom);
    }

    @GetMapping("/articles/{slug}")
    public ArticleDto article(@PathVariable String slug) {
        return ArticleDto.from(articleService.getPublishedBySlug(slug));
    }

    @GetMapping("/pages")
    public List<PageDto> pages() {
        return pageService.findPublished().stream().map(PageDto::summaryFrom).toList();
    }

    @GetMapping("/pages/{slug}")
    public PageDto page(@PathVariable String slug) {
        return PageDto.from(pageService.getPublishedBySlug(slug));
    }

    @GetMapping("/categories")
    public List<CategoryDto> categories() {
        return categoryService.findAll();
    }
}
