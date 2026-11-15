package com.fullcms.article;

import java.util.Set;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record ArticleRequest(
    @NotBlank String title,
    @NotBlank @Pattern(regexp = "[a-z0-9]+(?:-[a-z0-9]+)*", message = "slug must be lowercase letters, digits and dashes") String slug,
    String excerpt,
    String content,
    @NotNull ArticleStatus status,
    Long categoryId,
    Set<String> tags
) {
}
