package com.fullcms.category;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record CategoryRequest(
    @NotBlank String name,
    @NotBlank @Pattern(regexp = "[a-z0-9]+(?:-[a-z0-9]+)*", message = "slug must be lowercase letters, digits and dashes") String slug,
    String description
) {
}
