import Keycloak from 'keycloak-js';

export const keycloak = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL ?? 'http://localhost:8080',
  realm: 'full-cms',
  clientId: 'full-cms-admin',
});

export function isAdmin(): boolean {
  return keycloak.hasRealmRole('ADMIN');
}

export function isEditor(): boolean {
  return keycloak.hasRealmRole('EDITOR') || isAdmin();
}

export function username(): string {
  return (keycloak.tokenParsed as { preferred_username?: string } | undefined)?.preferred_username ?? '';
}
