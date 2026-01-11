package com.project.order_service.client;


import com.project.order_service.dto.ProductDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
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
