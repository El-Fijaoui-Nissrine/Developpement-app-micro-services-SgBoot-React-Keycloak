import Keycloak from 'keycloak-js';

const keycloakConfig = {
  url: 'http://localhost:8180',
  realm: 'entreprise-realm',
  clientId: 'react-client'
};

const keycloak = new Keycloak(keycloakConfig);

export default keycloak;