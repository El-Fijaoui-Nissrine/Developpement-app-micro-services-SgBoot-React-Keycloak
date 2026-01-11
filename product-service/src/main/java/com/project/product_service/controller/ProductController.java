package com.project.product_service.controller;



import com.project.product_service.dto.ProductDTO;
import com.project.product_service.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/produits")
@RequiredArgsConstructor
@Slf4j
public class ProductController {

    private final ProductService produitService;

    // Créer un produit (ADMIN uniquement)
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductDTO> creerProduit(
            @Valid @RequestBody ProductDTO produitDTO,
            Authentication authentication) {

        log.info("Requête de création de produit par: {}", authentication.getName());
        ProductDTO created = produitService.creerProduit(produitDTO);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // Modifier un produit (ADMIN uniquement)
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductDTO> modifierProduit(
            @PathVariable Long id,
            @Valid @RequestBody ProductDTO produitDTO,
            Authentication authentication) {

        log.info("Requête de modification du produit {} par: {}", id, authentication.getName());
        ProductDTO updated = produitService.modifierProduit(id, produitDTO);
        return ResponseEntity.ok(updated);
    }

    // Supprimer un produit (ADMIN uniquement)
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> supprimerProduit(
            @PathVariable Long id,
            Authentication authentication) {

        log.info("Requête de suppression du produit {} par: {}", id, authentication.getName());
        produitService.supprimerProduit(id);
        return ResponseEntity.noContent().build();
    }

    // Lister tous les produits (ADMIN et CLIENT)
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CLIENT')")
    public ResponseEntity<List<ProductDTO>> listerProduits(Authentication authentication) {
        log.info("Requête de liste des produits par: {}", authentication.getName());
        List<ProductDTO> produits = produitService.listerTousProduits();
        return ResponseEntity.ok(produits);
    }

    // Consulter un produit par ID (ADMIN et CLIENT)
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CLIENT')")
    public ResponseEntity<ProductDTO> consulterProduit(
            @PathVariable Long id,
            Authentication authentication) {

        log.info("Requête de consultation du produit {} par: {}", id, authentication.getName());
        ProductDTO produit = produitService.consulterProduit(id);
        return ResponseEntity.ok(produit);
    }

    // Vérifier la disponibilité (utilisé par le service Commande)
    @GetMapping("/{id}/disponibilite")
    public ResponseEntity<Map<String, Object>> verifierDisponibilite(
            @PathVariable Long id,
            @RequestParam Integer quantite) {

        log.info("Vérification de disponibilité pour produit {} avec quantité {}", id, quantite);
        boolean disponible = produitService.verifierDisponibilite(id, quantite);

        Map<String, Object> response = Map.of(
                "produitId", id,
                "disponible", disponible,
                "quantiteDemandee", quantite
        );

        return ResponseEntity.ok(response);
    }

    // Réduire le stock (appelé par le service Commande)
    @PostMapping("/{id}/reduire-stock")
    public ResponseEntity<Void> reduireStock(
            @PathVariable Long id,
            @RequestParam Integer quantite) {

        log.info("Réduction du stock pour produit {} de quantité {}", id, quantite);
        produitService.reduireStock(id, quantite);
        return ResponseEntity.ok().build();
    }
}