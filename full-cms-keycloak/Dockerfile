FROM quay.io/keycloak/keycloak:26.3

# Realm is imported on startup via `start-dev --import-realm` (see docker-compose.yml)
COPY realm/ /opt/keycloak/data/import/
