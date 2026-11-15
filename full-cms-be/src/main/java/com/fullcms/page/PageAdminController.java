package com.fullcms.page;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/pages")
public class PageAdminController {

    private final CmsPageService service;

    public PageAdminController(CmsPageService service) {
        this.service = service;
    }

    @GetMapping
    public List<PageDto> list() {
        return service.findAll().stream().map(PageDto::summaryFrom).toList();
    }

    @GetMapping("/{id}")
    public PageDto get(@PathVariable Long id) {
        return PageDto.from(service.getById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PageDto create(@Valid @RequestBody PageRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public PageDto update(@PathVariable Long id, @Valid @RequestBody PageRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
