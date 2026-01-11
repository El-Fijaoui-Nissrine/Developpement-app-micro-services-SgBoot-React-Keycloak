package com.project.gateway_service.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.ReactiveJwtAuthenticationConverterAdapter;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsConfigurationSource;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;
import org.springframework.security.core.GrantedAuthority;
import reactor.core.publisher.Mono;

import java.util.*;
import java.util.stream.Collectors;

@Configuration
@EnableWebFluxSecurity
@Slf4j
public class SecurityConfig {

    @Value("${spring.security.oauth2.resourceserver.jwt.jwk-set-uri}")
    private String jwkSetUri;

    @Bean
    public SecurityWebFilterChain securityWebFilterChain(ServerHttpSecurity http) {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(ServerHttpSecurity.CsrfSpec::disable)
                .authorizeExchange(exchanges -> exchanges
                        .pathMatchers("/", "/index.html", "/static/**", "/favicon.ico").permitAll()
                        .pathMatchers("/actuator/**").permitAll()
                        .pathMatchers("/realms/**").permitAll()
                        .pathMatchers(HttpMethod.GET, "/api/produits/**").hasAnyRole("USER", "ADMIN", "CLIENT")
                        .pathMatchers("/api/produits/**").hasRole("ADMIN")
                        .pathMatchers("/api/commandes/**").authenticated()
                        .anyExchange().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwt -> jwt
                                .jwtDecoder(jwtDecoder())
                                .jwtAuthenticationConverter(new ReactiveJwtAuthenticationConverterAdapter(jwtAuthenticationConverter()))
                        )
                );

        log.info("✅ API Gateway Security configurée avec validation multi-issuer");
        return http.build();
    }

    /**
     * 🔑 Décodeur JWT personnalisé qui accepte les deux issuers
     */
    @Bean
    public ReactiveJwtDecoder jwtDecoder() {
        NimbusReactiveJwtDecoder jwtDecoder = NimbusReactiveJwtDecoder
                .withJwkSetUri(jwkSetUri)
                .build();

        // ⭐ Accepter à la fois localhost:8180 (frontend) et keycloak:8080 (interne)
        OAuth2TokenValidator<Jwt> multiIssuerValidator = new DelegatingOAuth2TokenValidator<>(
                new JwtTimestampValidator(),
                new MultiIssuerValidator(
                        "http://localhost:8180/realms/entreprise-realm",
                        "http://keycloak:8080/realms/entreprise-realm"
                )
        );

        jwtDecoder.setJwtValidator(multiIssuerValidator);

        log.info("✅ JwtDecoder configuré avec multi-issuer support");
        return jwtDecoder;
    }

    /**
     * 🔑 Convertit les rôles Keycloak → ROLE_*
     */
    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();

        converter.setJwtGrantedAuthoritiesConverter((Jwt jwt) -> {
            List<String> roles = new ArrayList<>();

            // Rôles realm_access
            Map<String, Object> realmAccess = jwt.getClaim("realm_access");
            if (realmAccess != null && realmAccess.get("roles") instanceof List<?>) {
                roles.addAll((List<String>) realmAccess.get("roles"));
            }

            // Rôles directs
            List<String> directRoles = jwt.getClaimAsStringList("roles");
            if (directRoles != null) {
                roles.addAll(directRoles);
            }

            Collection<GrantedAuthority> authorities = roles.stream()
                    .distinct()
                    .map(role -> "ROLE_" + role)
                    .map(SimpleGrantedAuthority::new)
                    .collect(Collectors.toSet());

            log.debug("🔐 Rôles extraits du JWT: {}", authorities);
            return authorities;
        });

        return converter;
    }

    /**
     * 🌍 CORS
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:3000"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    /**
     * ⭐ Validateur personnalisé pour accepter plusieurs issuers
     */
    static class MultiIssuerValidator implements OAuth2TokenValidator<Jwt> {
        private final Set<String> validIssuers;

        public MultiIssuerValidator(String... issuers) {
            this.validIssuers = new HashSet<>(Arrays.asList(issuers));
        }

        @Override
        public OAuth2TokenValidatorResult validate(Jwt jwt) {
            String issuer = jwt.getIssuer().toString();

            if (validIssuers.contains(issuer)) {
                log.debug("✅ Issuer valide: {}", issuer);
                return OAuth2TokenValidatorResult.success();
            }

            log.error("❌ Issuer invalide: {}. Attendus: {}", issuer, validIssuers);
            return OAuth2TokenValidatorResult.failure(
                    new OAuth2Error("invalid_token", "Invalid issuer: " + issuer, null)
            );
        }
    }
}