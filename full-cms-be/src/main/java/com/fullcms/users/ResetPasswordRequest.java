package com.fullcms.users;

import jakarta.validation.constraints.NotBlank;

public record ResetPasswordRequest(
    @NotBlank String password,
    boolean temporary
) {
}
