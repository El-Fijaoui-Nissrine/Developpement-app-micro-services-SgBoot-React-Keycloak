# Mini-Projet Microservices Spring Boot - React - Keycloak

Application web moderne basée sur une architecture microservices sécurisée avec gestion de produits et de commandes.

## Table des matières

- [Architecture](#architecture)
  - [Diagramme d'architecture globale](#diagramme-darchitecture-globale)
- [Prérequis](#prérequis)
- [Structure du projet](#structure-du-projet)
- [Installation et démarrage](#installation-et-démarrage)
  - [1. Cloner le repository](#1-cloner-le-repository)
  - [2. Lancer l'application complète](#2-lancer-lapplication-complète)
  - [3. Accéder aux services](#3-accéder-aux-services)
  - [4. Comptes de test](#4-comptes-de-test)
- [Configuration](#configuration)
  - [Keycloak Realm Configuration](#keycloak-realm-configuration)
  - [Product Service Configuration](#product-service-configuration)
  - [Order Service Configuration](#order-service-configuration)
  - [API Gateway Configuration](#api-gateway-configuration)
- [Sécurité](#sécurité)
  - [Multi-Issuer JWT Validation](#multi-issuer-jwt-validation)
  - [Role-Based Access Control](#role-based-access-control)
  - [Propagation JWT Inter-Services](#propagation-jwt-inter-services)
- [Services](#services)
  - [Product Service](#product-service)
  - [Order Service](#order-service)
- [Tests et DevSecOps](#tests-et-devsecops)
  - [Analyse statique - SonarQube](#analyse-statique---sonarqube)
  - [Scan des dépendances - OWASP Dependency-Check](#scan-des-dépendances---owasp-dependency-check)
  - [Scan des images Docker - Trivy](#scan-des-images-docker---trivy)
- [API Endpoints](#api-endpoints)
  - [Product Service (via Gateway)](#product-service-via-gateway)
  - [Order Service (via Gateway)](#order-service-via-gateway)
- [Captures d'écran](#captures-décran)
  - [Connexion Keycloak](#connexion-keycloak)
  - [Interface ADMIN](#interface-admin)
  - [Interface ADMIN - Gestion des produits](#interface-admin---gestion-des-produits)
  - [Interface ADMIN - Ajout de nouveaux produits](#interface-admin---ajout-de-nouveaux-produits)
  - [Interface ADMIN - Modification des produits existants](#interface-admin---modification-des-produits-existants)
  - [Interface ADMIN - Consulter mes Commandes](#interface-admin---consulter-mes-commandes)
  - [Interface CLIENT](#interface-client)
  - [Interface CLIENT - Catalogue produits](#interface-client---catalogue-produits)
  - [Interface CLIENT - Ajout d'une commande](#interface-client---ajout-dune-commande)
- [Troubleshooting](#troubleshooting)
  - [Problème: Services ne démarrent pas](#problème-services-ne-démarrent-pas)
- [Documentation technique](#documentation-technique)
  - [Technologies utilisées](#technologies-utilisées)
- [Diagramme de séquence - Création de commande](#diagramme-de-séquence---création-de-commande)
- [Auteurs](#auteurs)

## Architecture

### Diagramme d'architecture globale

<img width="503" height="573" alt="Capture d&#39;écran 2025-12-31 112344" src="https://github.com/user-attachments/assets/bcd53b21-8a5f-40c7-bc59-f1dfae79f6ab" />


## Prérequis

- Docker >= 20.10
- Docker Compose >= 2.0
- Java 17+ (pour développement local)
- Node.js 20 (pour développement frontend local)
- Maven 3.9+ (pour build local)
- Git

## Structure du projet
```
miniProjetSpBootReactKeycloak/
│
├── frontend-react/                    # Application React
│   ├── public/
│   ├── src/
│   │   ├── components/               # Composants réutilisables
│   │   ├── context/                  # Context API (Auth)
│   │   ├── pages/
│   │   │   ├── Home.js              # Page d'accueil
│   │   │   ├── AdminProduits.js     # Gestion produits (ADMIN)
│   │   │   ├── AdminCommandes.js    # Toutes commandes (ADMIN)
│   │   │   ├── MesCommandes.js      # Mes commandes (CLIENT)
│   │   │   └── ProduitsList.js      # Catalogue (PUBLIC)
│   │   ├── services/
│   │   │   ├── api.js               # Axios configuration
│   │   │   
│   │   ├── App.js
|   |   └── keycloak.js          # Keycloak adapter
│   │   └── index.js
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── gateway-service/                   # API Gateway
│   ├── src/main/
│   │   ├── java/com/project/gateway_service/
│   │   │   ├── config/
│   │   │   │   └── SecurityConfig.java    # Multi-issuer JWT validation
│   │   │   └── GatewayServiceApplication.java
│   │   └── resources/
│   │       └── application.yml        # Routes & Security config
│   ├── Dockerfile
│   └── pom.xml
│
├── product-service/                   # Microservice Produit
│   ├── src/main/
│   │   ├── java/com/project/product_service/
│   │   │   ├── config/
│   │   │   │   └── SecurityConfig.java
│   │   │   ├── controller/
│   │   │   │   └── ProductController.java
│   │   │   ├── dto/
│   │   │   │   └── ProductDTO.java
│   │   │   ├── entity/
│   │   │   │   └── Product.java
│   │   │   ├── exception/
│   │   │   ├── repository/
│   │   │   │   └── ProductRepository.java
│   │   │   ├── service/
│   │   │   │   └── ProductService.java
│   │   │   └── ProductServiceApplication.java
│   │   └── resources/
│   │       └── application.properties
│   ├── Dockerfile
│   └── pom.xml
│
├── order-service/                     # Microservice Commande
│   ├── src/main/
│   │   ├── java/com/project/order_service/
│   │   │   ├── client/
│   │   │   │   └── ProductClient.java  # Communication inter-service
│   │   │   ├── config/
│   │   │   │   ├── SecurityConfig.java
│   │   │   │   └── WebClientConfig.java
│   │   │   ├── controller/
│   │   │   │   └── OrderController.java
│   │   │   ├── dto/
│   │   │   ├── entity/
│   │   │   │   ├── Order.java
│   │   │   │   └── OrderItem.java
│   │   │   ├── exception/
│   │   │   ├── repository/
│   │   │   ├── service/
│   │   │   │   └── OrderService.java
│   │   │   └── OrderServiceApplication.java
│   │   └── resources/
│   │       └── application.properties
│   ├── Dockerfile
│   └── pom.xml
│
├── keycloak-realm-config.json         # Configuration Keycloak
├── docker-compose.yml                 # Orchestration complète
├── .dockerignore
├── .gitignore
└── README.md
```

## Installation et démarrage

### 1. Cloner le repository
```bash
git clone <repository-url>
cd miniProjetSpBootReactKeycloak
```

### 2. Lancer l'application complète
```bash
# Lancer tous les services
docker-compose up -d --build

# Vérifier le statut
docker-compose ps

# Suivre les logs
docker-compose logs -f
```

### 3. Accéder aux services

| Service | URL | Identifiants |
|---------|-----|--------------|
| Frontend React | http://localhost:3000 | - |
| API Gateway | http://localhost:8080 | - |
| Keycloak Admin | http://localhost:8180 | admin / admin |
| Product Service | http://localhost:8081 | (via Gateway uniquement) |
| Order Service | http://localhost:8082 | (via Gateway uniquement) |

### 4. Comptes de test

| Username | Password | Rôle | Droits |
|----------|----------|------|--------|
| admin | admin123 | ADMIN | Tous droits (CRUD produits, voir toutes commandes) |
| client1 | client123 | CLIENT | Voir produits, créer commandes, voir ses commandes |

## Configuration

### Keycloak Realm Configuration

Fichier: `keycloak-realm-config.json`
```json
{
  "realm": "entreprise-realm",
  "clients": [
    {
      "clientId": "react-client",
      "publicClient": true,
      "redirectUris": ["http://localhost:3000/*"]
    },
    {
      "clientId": "gateway-client",
      "secret": "gateway-secret-key-123456"
    }
  ],
  "roles": {
    "realm": [
      {"name": "ADMIN"},
      {"name": "CLIENT"}
    ]
  }
}
```

### Product Service Configuration

Fichier: `product-service/src/main/resources/application.properties`
```properties
spring.application.name=product-service
server.port=8081

# Database
spring.datasource.url=jdbc:postgresql://db-produit:5432/db_produits
spring.datasource.username=produit_user
spring.datasource.password=produit_password

# JPA
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# OAuth2 Security
spring.security.oauth2.resourceserver.jwt.issuer-uri=http://keycloak:8080/realms/entreprise-realm
spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://keycloak:8080/realms/entreprise-realm/protocol/openid-connect/certs

# Logging
logging.level.com.project.product_service=DEBUG
logging.level.org.springframework.security=DEBUG
```

### Order Service Configuration

Fichier: `order-service/src/main/resources/application.properties`
```properties
spring.application.name=order-service
server.port=8082

# Database
spring.datasource.url=jdbc:postgresql://db-commande:5432/db_commandes
spring.datasource.username=commande_user
spring.datasource.password=commande_password

# OAuth2 Security
spring.security.oauth2.resourceserver.jwt.issuer-uri=http://keycloak:8080/realms/entreprise-realm
spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://keycloak:8080/realms/entreprise-realm/protocol/openid-connect/certs

# Product Service URL
microservices.produit.url=http://microservice-produit:8081/api/produits

# Logging
logging.level.com.project.order_service=DEBUG
logging.level.org.springframework.security=DEBUG
```

### API Gateway Configuration

Fichier: `gateway-service/src/main/resources/application.yml`
```yaml
server:
  port: 8080

spring:
  application:
    name: api-gateway

  cloud:
    gateway:
      # Configuration globale CORS
      globalcors:
        cors-configurations:
          '[/**]':
            allowedOrigins:
              - "http://localhost:3000"
            allowedMethods:
              - GET
              - POST
              - PUT
              - DELETE
              - OPTIONS
            allowedHeaders: "*"
            allowCredentials: true
            maxAge: 3600

      # Routes vers les micro-services
      routes:
        # Route vers le micro-service Produit
        - id: product-service
          uri: http://microservice-produit:8081
          predicates:
            - Path=/api/produits/**
          filters:
            - RemoveRequestHeader=Cookie
            - AddRequestHeader=Authorization, #{request.headers.Authorization}

        # Route vers le micro-service Commande
        - id: order-service
          uri: http://microservice-commande:8082
          predicates:
            - Path=/api/commandes/**
          filters:
            - RemoveRequestHeader=Cookie
            - AddRequestHeader=Authorization, #{request.headers.Authorization}

        # Route vers Keycloak (pour l'authentification depuis le frontend)
        - id: keycloak
          uri: http://keycloak:8080
          predicates:
            - Path=/realms/**
          filters:
            - RemoveRequestHeader=Cookie

      # Configuration par défaut
      default-filters:
        - DedupeResponseHeader=Access-Control-Allow-Credentials Access-Control-Allow-Origin

  # Configuration OAuth2
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: http://keycloak:8080/realms/entreprise-realm
          jwk-set-uri: http://keycloak:8080/realms/entreprise-realm/protocol/openid-connect/certs



# Logging
logging:
  level:
    root: INFO
    org.springframework.cloud.gateway: DEBUG
    org.springframework.security: DEBUG
    org.springframework.web: DEBUG
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} - %msg%n"
  file:
    name: logs/gateway.log

# Actuator
management:
  endpoints:
    web:
      exposure:
        include: health,info,gateway,metrics
  endpoint:
    health:
      show-details: always
    gateway:
      enabled: true
```

## Sécurité

### Multi-Issuer JWT Validation

Les services acceptent les tokens JWT de deux issuers:
- `http://localhost:8180/realms/entreprise-realm` (frontend)
- `http://keycloak:8080/realms/entreprise-realm` (interne Docker)

Implementation (SecurityConfig.java):
```java
@Bean
public JwtDecoder jwtDecoder() {
    NimbusJwtDecoder jwtDecoder = NimbusJwtDecoder
            .withJwkSetUri(jwkSetUri)
            .build();
    
    OAuth2TokenValidator<Jwt> multiIssuerValidator = 
        new DelegatingOAuth2TokenValidator<>(
            new JwtTimestampValidator(),
            new MultiIssuerValidator(
                "http://localhost:8180/realms/entreprise-realm",
                "http://keycloak:8080/realms/entreprise-realm"
            )
        );
    
    jwtDecoder.setJwtValidator(multiIssuerValidator);
    return jwtDecoder;
}
```

### Role-Based Access Control

| Endpoint | ADMIN | CLIENT |
|----------|-------|--------|
| POST /api/produits | Oui | Non |
| PUT /api/produits/{id} | Oui | Non |
| DELETE /api/produits/{id} | Oui | Non |
| GET /api/produits | Oui | Oui |
| GET /api/produits/{id} | Oui | Oui |
| POST /api/commandes | Non | Oui |
| GET /api/commandes/mes-commandes | Non | Oui |
| GET /api/commandes | Oui | Non |
| GET /api/commandes/{id} | Oui | Oui (own only) |

### Propagation JWT Inter-Services

Order Service → Product Service:
```java
@Service
public class ProductClient {

    private final WebClient.Builder webClientBuilder;

    @Value("${microservices.produit.url}")
    private String produitServiceUrl;

    // Récupérer les détails d'un produit
    public ProductDTO getProduit(Long produitId) {
        log.info("Appel au service Produit pour récupérer le produit ID: {}", produitId);

        try {
            return webClientBuilder.build()
                    .get()
                    .uri(produitServiceUrl + "/" + produitId)
                    .headers(this::addAuthorizationHeader)
                    .retrieve()
                    .bodyToMono(ProductDTO.class)
                    .block();
        } catch (Exception e) {
            log.error("Erreur lors de la récupération du produit {}: {}", produitId, e.getMessage());
            throw new RuntimeException("Impossible de récupérer les informations du produit", e);
        }
    }

    // Vérifier la disponibilité d'un produit
    public boolean verifierDisponibilite(Long produitId, Integer quantite) {
        log.info("Vérification de disponibilité pour produit {} avec quantité {}", produitId, quantite);

        try {
            Map<String, Object> response = webClientBuilder.build()
                    .get()
                    .uri(uriBuilder -> uriBuilder
                            .path(produitServiceUrl + "/" + produitId + "/disponibilite")
                            .queryParam("quantite", quantite)
                            .build())
                    .headers(this::addAuthorizationHeader)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block();

            return response != null && (Boolean) response.get("disponible");
        } catch (Exception e) {
            log.error("Erreur lors de la vérification de disponibilité: {}", e.getMessage());
            return false;
        }
    }

    // Réduire le stock d'un produit
    public void reduireStock(Long produitId, Integer quantite) {
        log.info("Réduction du stock pour produit {} de quantité {}", produitId, quantite);

        try {
            webClientBuilder.build()
                    .post()
                    .uri(uriBuilder -> uriBuilder
                            .path(produitServiceUrl + "/" + produitId + "/reduire-stock")
                            .queryParam("quantite", quantite)
                            .build())
                    .headers(this::addAuthorizationHeader)
                    .retrieve()
                    .bodyToMono(Void.class)
                    .block();

            log.info("Stock réduit avec succès");
        } catch (Exception e) {
            log.error("Erreur lors de la réduction du stock: {}", e.getMessage());
            throw new RuntimeException("Impossible de réduire le stock du produit", e);
        }
    }

    // Ajouter le token JWT dans l'en-tête Authorization
    private void addAuthorizationHeader(HttpHeaders headers) {
        try {
            Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();

            if (principal instanceof Jwt jwt) {
                String token = jwt.getTokenValue();
                headers.setBearerAuth(token);
                log.debug("Token JWT ajouté à la requête inter-services");
            }
        } catch (Exception e) {
            log.warn("Impossible d'ajouter le token JWT: {}", e.getMessage());
        }
    }
}
```

## Services

### Product Service

**Endpoints:**

- POST /api/produits - Créer un produit
- PUT /api/produits/{id} - Modifier un produit
- DELETE /api/produits/{id} - Supprimer un produit
- GET /api/produits - Lister tous les produits
- GET /api/produits/{id} - Consulter un produit
- GET /api/produits/{id}/disponibilite?quantite={qte} - Vérifier stock
- POST /api/produits/{id}/reduire-stock?quantite={qte} - Réduire stock

### Order Service

 

**Endpoints:**

- POST /api/commandes - Créer une commande
- GET /api/commandes/mes-commandes - Mes commandes (CLIENT)
- GET /api/commandes - Toutes les commandes (ADMIN)
- GET /api/commandes/{id} - Consulter une commande

  

## Tests et DevSecOps

### Analyse statique - SonarQube
```bash
# Démarrer SonarQube
docker run -d --name sonarqube -p 9000:9000 sonarqube:latest

# Scanner chaque service
cd product-service
mvn clean verify sonar:sonar \
  -Dsonar.host.url=http://localhost:9000 \
  -Dsonar.login=<token>
```

### Scan des dépendances - OWASP Dependency-Check
```bash
# Ajouter au pom.xml de chaque service
<plugin>
    <groupId>org.owasp</groupId>
    <artifactId>dependency-check-maven</artifactId>
    <version>8.4.0</version>
    <executions>
        <execution>
            <goals>
                <goal>check</goal>
            </goals>
        </execution>
    </executions>
</plugin>

# Exécuter
mvn dependency-check:check
```

### Scan des images Docker - Trivy
```bash
# Installer Trivy
brew install trivy  # macOS
# ou
wget -qO - https://aquasecurity.github.io/trivy-repo/deb/public.key | sudo apt-key add -

# Scanner les images
trivy image miniprojetspbootreactkeycloak-frontend:latest
trivy image miniprojetspbootreactkeycloak-microservice-produit:latest
trivy image miniprojetspbootreactkeycloak-microservice-commande:latest
trivy image miniprojetspbootreactkeycloak-api-gateway:latest
```

## API Endpoints

### Product Service (via Gateway)
```http
### Créer un produit (ADMIN)
POST http://localhost:8080/api/produits
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "nom": "Laptop Dell XPS 15",
  "description": "Ordinateur portable haute performance",
  "prix": 1299.99,
  "quantiteStock": 25
}

### Modifier un produit (ADMIN)
PUT http://localhost:8080/api/produits/1
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "nom": "Laptop Dell XPS 15 - Updated",
  "description": "Nouveau modèle 2024",
  "prix": 1399.99,
  "quantiteStock": 30
}

### Lister les produits (ADMIN/CLIENT)
GET http://localhost:8080/api/produits
Authorization: Bearer <JWT_TOKEN>

### Supprimer un produit (ADMIN)
DELETE http://localhost:8080/api/produits/1
Authorization: Bearer <JWT_TOKEN>
```

### Order Service (via Gateway)
```http
### Créer une commande (CLIENT)
POST http://localhost:8080/api/commandes
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "items": [
    {
      "produitId": 1,
      "quantite": 2
    },
    {
      "produitId": 3,
      "quantite": 1
    }
  ]
}

### Mes commandes (CLIENT)
GET http://localhost:8080/api/commandes/mes-commandes
Authorization: Bearer <JWT_TOKEN>

### Toutes les commandes (ADMIN)
GET http://localhost:8080/api/commandes
Authorization: Bearer <JWT_TOKEN>

### Consulter une commande
GET http://localhost:8080/api/commandes/1
Authorization: Bearer <JWT_TOKEN>
```

## Captures d'écran

###  Connexion Keycloak

Authentification via Keycloak OAuth2
<img width="1365" height="679" alt="image" src="https://github.com/user-attachments/assets/b77fa94a-d64e-4cbf-a468-9932b05eb031" />
###  Interface ADMIN
<img width="1364" height="624" alt="Capture d&#39;écran 2026-01-11 223919" src="https://github.com/user-attachments/assets/d65ccdec-b43a-4de3-87b8-78f6dac79290" />


###  Interface ADMIN - Gestion des produits

Tableau de bord administrateur pour CRUD produits
<img width="1365" height="638" alt="Capture d&#39;écran 2026-01-11 223843" src="https://github.com/user-attachments/assets/ecfcd6d5-3032-4aaa-8042-540357c9eba4" />

**Fonctionnalités:**
- Ajout de nouveaux produits
- Modification des produits existants
- Suppression de produits
- Visualisation du stock en temps réel

### Interface ADMIN - Ajout de nouveaux produits 
<img width="1365" height="634" alt="Capture d&#39;écran 2026-01-11 223828" src="https://github.com/user-attachments/assets/a5e0a497-d627-4b72-9e56-30ad0bcffc52" />
### Interface ADMIN - Modification des produits existants
<img width="735" height="588" alt="Capture d&#39;écran 2026-01-11 223853" src="https://github.com/user-attachments/assets/eaa28190-eb2e-4609-9027-3bab97350c2b" />

### Interface ADMIN - consulter mes Commandes 
L’administrateur n’a pas accès à Mes Commandes car cette fonctionnalité est réservée uniquement aux clients, ce qui montre la gestion des rôles dans l’application.
<img width="1365" height="630" alt="Capture d&#39;écran 2026-01-11 223930" src="https://github.com/user-attachments/assets/d9a68d1c-9254-464a-99ba-da8d5ef9c48f" />

###  Interface CLIENT 
<img width="1365" height="541" alt="Capture d&#39;écran 2026-01-11 224009" src="https://github.com/user-attachments/assets/48940737-586a-4e93-96bd-5f8cd0cbf9c0" />

###  Interface CLIENT - Catalogue produits

Catalogue de produits disponibles pour les clients

<img width="1365" height="631" alt="Capture d&#39;écran 2026-01-11 224020" src="https://github.com/user-attachments/assets/1e37f944-4cfa-48ea-b391-7b4e5969f88c" />


### 6. Interface CLIENT - ajout d'une   commandes

<img width="1365" height="393" alt="Capture d&#39;écran 2026-01-11 224030" src="https://github.com/user-attachments/assets/49f1eec7-bed2-44bb-bfe4-7491ccc649df" />
<img width="979" height="515" alt="Capture d&#39;écran 2026-01-11 224038" src="https://github.com/user-attachments/assets/cd6ea4be-651c-4763-8ba3-57648d55ba91" />



## Troubleshooting

### Problème: Services ne démarrent pas
```bash
# Vérifier les logs
docker-compose logs keycloak
docker-compose logs api-gateway

# Redémarrer un service spécifique
docker-compose restart microservice-produit

# Reconstruire les images
docker-compose down
docker-compose up -d --build --force-recreate
```




## Documentation technique

### Technologies utilisées

**Backend:**
- Spring Boot 3.2.0
- Spring Cloud Gateway 4.1.0
- Spring Security OAuth2 Resource Server
- PostgreSQL 16
- Keycloak 23.0.0
- Lombok
- MapStruct

**Frontend:**
- React 18
- React Router 6
- Axios
- Keycloak JS Adapter
- CSS Modules

**DevOps:**
- Docker & Docker Compose
- SonarQube
- OWASP Dependency-Check
- Trivy

## Diagramme de séquence - Création de commande

<img width="593" height="579" alt="Capture d&#39;écran 2025-12-31 103837" src="https://github.com/user-attachments/assets/0cfa2c3c-4af8-4722-9cd0-a87e6c9fd67a" />



## Auteurs

EL Fijaoui Nissrine ,Noura Cherrad

