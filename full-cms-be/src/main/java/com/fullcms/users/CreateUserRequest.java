package com.fullcms.users;

import java.util.List;

import jakarta.validation.constraints.NotBlank;

public record CreateUserRequest(
    @NotBlank String username,
    String email,
    String firstName,
    String lastName,
    @NotBlank String password,
    boolean enabled,
    List<String> roles
) {
}
