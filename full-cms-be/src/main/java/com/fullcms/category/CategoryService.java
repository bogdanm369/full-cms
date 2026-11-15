package com.fullcms.category;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fullcms.common.NotFoundException;

@Service
@Transactional
public class CategoryService {

    private final CategoryRepository repository;

    public CategoryService(CategoryRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> findAll() {
        return repository.findAll().stream().map(CategoryDto::from).toList();
    }

    @Transactional(readOnly = true)
    public Category getEntity(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new NotFoundException("Category %d not found".formatted(id)));
    }

    public CategoryDto create(CategoryRequest request) {
        Category category = new Category();
        apply(category, request);
        return CategoryDto.from(repository.save(category));
    }

    public CategoryDto update(Long id, CategoryRequest request) {
        Category category = getEntity(id);
        apply(category, request);
        return CategoryDto.from(repository.save(category));
    }

    public void delete(Long id) {
        repository.delete(getEntity(id));
    }

    private void apply(Category category, CategoryRequest request) {
        category.setName(request.name());
        category.setSlug(request.slug());
        category.setDescription(request.description());
    }
}
