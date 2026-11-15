package com.fullcms.users;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import com.fullcms.common.NotFoundException;
import com.fullcms.config.KeycloakAdminProperties;

/**
 * Thin client over the Keycloak Admin REST API, authenticated with the
 * full-cms-be service account (client_credentials).
 */
@Component
public class KeycloakAdminClient {

    /** Realm roles this CMS manages; other roles are left untouched. */
    public static final Set<String> MANAGED_ROLES = Set.of("ADMIN", "EDITOR");

    private final KeycloakAdminProperties props;
    private final RestClient restClient;

    private volatile String cachedToken;
    private volatile Instant tokenExpiry = Instant.EPOCH;

    public KeycloakAdminClient(KeycloakAdminProperties props) {
        this.props = props;
        this.restClient = RestClient.builder().baseUrl(props.baseUrl()).build();
    }

    // ---------- token ----------

    private record TokenResponse(String access_token, Long expires_in) {}

    private synchronized String adminToken() {
        if (cachedToken != null && Instant.now().isBefore(tokenExpiry)) {
            return cachedToken;
        }
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("grant_type", "client_credentials");
        form.add("client_id", props.clientId());
        form.add("client_secret", props.clientSecret());

        TokenResponse token = restClient.post()
            .uri("/realms/{realm}/protocol/openid-connect/token", props.realm())
            .contentType(MediaType.APPLICATION_FORM_URLENCODED)
            .body(form)
            .retrieve()
            .body(TokenResponse.class);

        if (token == null || token.access_token() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Could not obtain Keycloak admin token");
        }
        cachedToken = token.access_token();
        long ttl = token.expires_in() != null ? token.expires_in() : 60;
        tokenExpiry = Instant.now().plusSeconds(Math.max(ttl - 10, 10));
        return cachedToken;
    }

    // ---------- raw representations ----------

    public record KcUser(String id, String username, String email, String firstName,
                         String lastName, Boolean enabled) {}

    public record KcRole(String id, String name) {}

    private static final ParameterizedTypeReference<List<KcUser>> USER_LIST =
        new ParameterizedTypeReference<>() {};
    private static final ParameterizedTypeReference<List<KcRole>> ROLE_LIST =
        new ParameterizedTypeReference<>() {};

    // ---------- users ----------

    public List<KcUser> listUsers(int first, int max, String search) {
        List<KcUser> users = restClient.get()
            .uri(uri -> uri.path("/admin/realms/{realm}/users")
                .queryParam("first", first)
                .queryParam("max", max)
                .queryParamIfPresent("search",
                    java.util.Optional.ofNullable(search).filter(s -> !s.isBlank()))
                .build(props.realm()))
            .headers(h -> h.setBearerAuth(adminToken()))
            .retrieve()
            .body(USER_LIST);
        List<KcUser> result = users != null ? new ArrayList<>(users) : new ArrayList<>();
        result.sort(Comparator.comparing(KcUser::username, Comparator.nullsLast(String::compareToIgnoreCase)));
        return result;
    }

    public int countUsers() {
        Integer count = restClient.get()
            .uri("/admin/realms/{realm}/users/count", props.realm())
            .headers(h -> h.setBearerAuth(adminToken()))
            .retrieve()
            .body(Integer.class);
        return count != null ? count : 0;
    }

    public KcUser getUser(String id) {
        try {
            return restClient.get()
                .uri("/admin/realms/{realm}/users/{id}", props.realm(), id)
                .headers(h -> h.setBearerAuth(adminToken()))
                .retrieve()
                .body(KcUser.class);
        } catch (HttpClientErrorException.NotFound e) {
            throw new NotFoundException("User %s not found".formatted(id));
        }
    }

    public String createUser(CreateUserRequest request) {
        Map<String, Object> payload = Map.of(
            "username", request.username(),
            "email", Objects.requireNonNullElse(request.email(), ""),
            "firstName", Objects.requireNonNullElse(request.firstName(), ""),
            "lastName", Objects.requireNonNullElse(request.lastName(), ""),
            "enabled", request.enabled(),
            "emailVerified", true,
            "credentials", List.of(Map.of(
                "type", "password",
                "value", request.password(),
                "temporary", false
            ))
        );
        var response = restClient.post()
            .uri("/admin/realms/{realm}/users", props.realm())
            .headers(h -> h.setBearerAuth(adminToken()))
            .contentType(MediaType.APPLICATION_JSON)
            .body(payload)
            .retrieve()
            .toBodilessEntity();

        var location = response.getHeaders().getLocation();
        if (location == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Keycloak did not return the new user's location");
        }
        String path = location.getPath();
        return path.substring(path.lastIndexOf('/') + 1);
    }

    public void updateUser(String id, UpdateUserRequest request) {
        Map<String, Object> payload = Map.of(
            "email", Objects.requireNonNullElse(request.email(), ""),
            "firstName", Objects.requireNonNullElse(request.firstName(), ""),
            "lastName", Objects.requireNonNullElse(request.lastName(), ""),
            "enabled", request.enabled()
        );
        try {
            restClient.put()
                .uri("/admin/realms/{realm}/users/{id}", props.realm(), id)
                .headers(h -> h.setBearerAuth(adminToken()))
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .toBodilessEntity();
        } catch (HttpClientErrorException.NotFound e) {
            throw new NotFoundException("User %s not found".formatted(id));
        }
    }

    public void deleteUser(String id) {
        try {
            restClient.delete()
                .uri("/admin/realms/{realm}/users/{id}", props.realm(), id)
                .headers(h -> h.setBearerAuth(adminToken()))
                .retrieve()
                .toBodilessEntity();
        } catch (HttpClientErrorException.NotFound e) {
            throw new NotFoundException("User %s not found".formatted(id));
        }
    }

    public void resetPassword(String id, String password, boolean temporary) {
        Map<String, Object> payload = Map.of(
            "type", "password",
            "value", password,
            "temporary", temporary
        );
        try {
            restClient.put()
                .uri("/admin/realms/{realm}/users/{id}/reset-password", props.realm(), id)
                .headers(h -> h.setBearerAuth(adminToken()))
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .toBodilessEntity();
        } catch (HttpClientErrorException.NotFound e) {
            throw new NotFoundException("User %s not found".formatted(id));
        }
    }

    // ---------- realm roles ----------

    public List<String> getUserRealmRoles(String id) {
        List<KcRole> roles = restClient.get()
            .uri("/admin/realms/{realm}/users/{id}/role-mappings/realm", props.realm(), id)
            .headers(h -> h.setBearerAuth(adminToken()))
            .retrieve()
            .body(ROLE_LIST);
        if (roles == null) {
            return List.of();
        }
        return roles.stream().map(KcRole::name).filter(MANAGED_ROLES::contains).sorted().toList();
    }

    /** Sets the user's managed realm roles (ADMIN/EDITOR) to exactly {@code desired}. */
    public void setUserRealmRoles(String id, List<String> desired) {
        List<String> wanted = desired == null ? List.of()
            : desired.stream().filter(MANAGED_ROLES::contains).distinct().toList();

        List<String> current = getUserRealmRoles(id);

        List<KcRole> toAdd = wanted.stream()
            .filter(r -> !current.contains(r))
            .map(this::getRealmRole)
            .toList();
        List<KcRole> toRemove = current.stream()
            .filter(r -> !wanted.contains(r))
            .map(this::getRealmRole)
            .toList();

        if (!toAdd.isEmpty()) {
            restClient.post()
                .uri("/admin/realms/{realm}/users/{id}/role-mappings/realm", props.realm(), id)
                .headers(h -> h.setBearerAuth(adminToken()))
                .contentType(MediaType.APPLICATION_JSON)
                .body(toAdd)
                .retrieve()
                .toBodilessEntity();
        }
        if (!toRemove.isEmpty()) {
            restClient.method(org.springframework.http.HttpMethod.DELETE)
                .uri("/admin/realms/{realm}/users/{id}/role-mappings/realm", props.realm(), id)
                .headers(h -> h.setBearerAuth(adminToken()))
                .contentType(MediaType.APPLICATION_JSON)
                .body(toRemove)
                .retrieve()
                .toBodilessEntity();
        }
    }

    private KcRole getRealmRole(String name) {
        try {
            return restClient.get()
                .uri("/admin/realms/{realm}/roles/{name}", props.realm(), name)
                .headers(h -> h.setBearerAuth(adminToken()))
                .retrieve()
                .body(KcRole.class);
        } catch (HttpClientErrorException.NotFound e) {
            throw new NotFoundException("Realm role '%s' not found".formatted(name));
        }
    }
}
