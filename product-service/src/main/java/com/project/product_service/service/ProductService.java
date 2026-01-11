package com.project.product_service.service;


import com.project.product_service.dto.ProductDTO;
import com.project.product_service.entity.Product;
import com.project.product_service.exception.ProduitNotFoundException;
import com.project.product_service.exception.StockInsuffisantException;
import com.project.product_service.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ProductService {

    private final ProductRepository produitRepository;

    // Créer un produit
    public ProductDTO creerProduit(ProductDTO produitDTO) {
        log.info("Création d'un nouveau produit: {}", produitDTO.getName());

        Product produit = Product.builder()
                .name(produitDTO.getName())
                .description(produitDTO.getDescription())
                .price(produitDTO.getPrice())
                .quantiteStock(produitDTO.getQuantity())
                .build();

        Product saved = produitRepository.save(produit);
        log.info("Produit créé avec succès, ID: {}", saved.getId());

        return convertToDTO(saved);
    }

    // Modifier un produit
    public ProductDTO modifierProduit(Long id, ProductDTO produitDTO) {
        log.info("Modification du produit ID: {}", id);

        Product produit = produitRepository.findById(id)
                .orElseThrow(() -> new ProduitNotFoundException("Produit non trouvé avec l'ID: " + id));

        if (produitDTO.getName() != null) {
            produit.setName(produitDTO.getName());
        }
        if (produitDTO.getDescription() != null) {
            produit.setDescription(produitDTO.getDescription());
        }
        if (produitDTO.getPrice() != null) {
            produit.setPrice(produitDTO.getPrice());
        }
        if (produitDTO.getQuantity() != null) {
            produit.setQuantiteStock(produitDTO.getQuantity());
        }

        Product updated = produitRepository.save(produit);
        log.info("Produit modifié avec succès");

        return convertToDTO(updated);
    }

    // Supprimer un produit
    public void supprimerProduit(Long id) {
        log.info("Suppression du produit ID: {}", id);

        if (!produitRepository.existsById(id)) {
            throw new ProduitNotFoundException("Produit non trouvé avec l'ID: " + id);
        }

        produitRepository.deleteById(id);
        log.info("Produit supprimé avec succès");
    }

    // Lister tous les produits
    @Transactional(readOnly = true)
    public List<ProductDTO> listerTousProduits() {
        log.info("Récupération de tous les produits");
        return produitRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Consulter un produit par ID
    @Transactional(readOnly = true)
    public ProductDTO consulterProduit(Long id) {
        log.info("Consultation du produit ID: {}", id);

        Product produit = produitRepository.findById(id)
                .orElseThrow(() -> new ProduitNotFoundException("Produit non trouvé avec l'ID: " + id));

        return convertToDTO(produit);
    }

    // Vérifier la disponibilité d'un produit
    @Transactional(readOnly = true)
    public boolean verifierDisponibilite(Long id, Integer quantiteDemandee) {
        log.info("Vérification de disponibilité pour produit ID: {}, quantité: {}", id, quantiteDemandee);

        Product produit = produitRepository.findById(id)
                .orElseThrow(() -> new ProduitNotFoundException("Produit non trouvé avec l'ID: " + id));

        return produit.getQuantiteStock() >= quantiteDemandee;
    }

    // Réduire le stock (appelé lors de la création d'une commande)
    public void reduireStock(Long id, Integer quantite) {
        log.info("Réduction du stock pour produit ID: {}, quantité: {}", id, quantite);

        Product produit = produitRepository.findById(id)
                .orElseThrow(() -> new ProduitNotFoundException("Produit non trouvé avec l'ID: " + id));

        if (produit.getQuantiteStock() < quantite) {
            throw new StockInsuffisantException("Stock insuffisant pour le produit: " + produit.getName());
        }

        produit.setQuantiteStock(produit.getQuantiteStock() - quantite);
        produitRepository.save(produit);

        log.info("Stock réduit avec succès. Nouveau stock: {}", produit.getQuantiteStock());
    }

    // Conversion vers DTO
    private ProductDTO convertToDTO(Product produit) {
        return ProductDTO.builder()
                .id(produit.getId())
                .name(produit.getName())
                .description(produit.getDescription())
                .price(produit.getPrice())
                .quantity(produit.getQuantiteStock())
                .build();
    }
}