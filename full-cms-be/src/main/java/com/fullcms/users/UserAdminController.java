package com.fullcms.users;

import java.util.List;

import org.springframework.http.HttpStatus;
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

import com.fullcms.users.KeycloakAdminClient.KcUser;

import jakarta.validation.Valid;

/**
 * Admin-only user management, proxied to Keycloak.
 * Secured to ROLE_ADMIN in SecurityConfig.
 */
@RestController
@RequestMapping("/api/admin/users")
public class UserAdminController {

    private final KeycloakAdminClient keycloak;

    public UserAdminController(KeycloakAdminClient keycloak) {
        this.keycloak = keycloak;
    }

    public record UserListResponse(List<UserDto> users, int total) {}

    @GetMapping
    public UserListResponse list(
        @RequestParam(defaultValue = "0") int first,
        @RequestParam(defaultValue = "50") int max,
        @RequestParam(required = false) String search
    ) {
        List<UserDto> users = keycloak.listUsers(first, max, search).stream()
            .map(u -> toDto(u, null))
            .toList();
        return new UserListResponse(users, keycloak.countUsers());
    }

    @GetMapping("/{id}")
    public UserDto get(@PathVariable String id) {
        KcUser user = keycloak.getUser(id);
        return toDto(user, keycloak.getUserRealmRoles(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserDto create(@Valid @RequestBody CreateUserRequest request) {
        String id = keycloak.createUser(request);
        keycloak.setUserRealmRoles(id, request.roles());
        return get(id);
    }

    @PutMapping("/{id}")
    public UserDto update(@PathVariable String id, @RequestBody UpdateUserRequest request) {
        keycloak.updateUser(id, request);
        keycloak.setUserRealmRoles(id, request.roles());
        return get(id);
    }

    @PutMapping("/{id}/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void resetPassword(@PathVariable String id, @Valid @RequestBody ResetPasswordRequest request) {
        keycloak.resetPassword(id, request.password(), request.temporary());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        keycloak.deleteUser(id);
    }

    private static UserDto toDto(KcUser u, List<String> roles) {
        return new UserDto(
            u.id(),
            u.username(),
            u.email(),
            u.firstName(),
            u.lastName(),
            Boolean.TRUE.equals(u.enabled()),
            roles
        );
    }
}
