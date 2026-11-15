package com.fullcms.page;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record PageRequest(
    @NotBlank String title,
    @NotBlank @Pattern(regexp = "[a-z0-9]+(?:-[a-z0-9]+)*", message = "slug must be lowercase letters, digits and dashes") String slug,
    String content,
    int sortOrder,
    boolean published,
    boolean showInNav
) {
}
