package com.fullcms.category;

public record CategoryDto(Long id, String name, String slug, String description) {

    public static CategoryDto from(Category c) {
        return new CategoryDto(c.getId(), c.getName(), c.getSlug(), c.getDescription());
    }
}
