package com.fullcms.article;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.fullcms.common.PagedResponse;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/articles")
public class ArticleAdminController {

    private final ArticleService service;

    public ArticleAdminController(ArticleService service) {
        this.service = service;
    }

    @GetMapping
    public PagedResponse<ArticleDto> list(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(required = false) String search
    ) {
        return PagedResponse.from(service.findAll(page, size, search), ArticleDto::summaryFrom);
    }

    @GetMapping("/{id}")
    public ArticleDto get(@PathVariable Long id) {
        return ArticleDto.from(service.getById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ArticleDto create(@Valid @RequestBody ArticleRequest request, @AuthenticationPrincipal Jwt jwt) {
        String author = jwt != null ? jwt.getClaimAsString("preferred_username") : null;
        return service.create(request, author);
    }

    @PutMapping("/{id}")
    public ArticleDto update(@PathVariable Long id, @Valid @RequestBody ArticleRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
