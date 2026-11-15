package com.fullcms.users;

import java.util.List;

public record UpdateUserRequest(
    String email,
    String firstName,
    String lastName,
    boolean enabled,
    List<String> roles
) {
}
