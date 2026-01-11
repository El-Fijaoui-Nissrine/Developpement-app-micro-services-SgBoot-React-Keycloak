package com.project.order_service.service;


import com.project.order_service.client.ProductClient;
import com.project.order_service.dto.*;
import com.project.order_service.entity.Order;
import com.project.order_service.entity.OrderItem;
import com.project.order_service.entity.StatutCommande;
import com.project.order_service.exception.CommandeNotFoundException;
import com.project.order_service.exception.ProduitIndisponibleException;
import com.project.order_service.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;



@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class OrderService {

    private final OrderRepository commandeRepository;
    private final ProductClient produitClient;

    // Créer une commande
    public OrderDTO creerCommande(CommandeCreateDTO createDTO, String userId, String userEmail) {
        log.info("Création d'une commande pour l'utilisateur: {}", userId);

        // Créer la commande
        Order commande = Order.builder()
                .userId(userId)
                .userEmail(userEmail)
                .statut(StatutCommande.EN_ATTENTE)
                .montantTotal(BigDecimal.ZERO)
                .build();

        // Traiter chaque ligne de commande
        for (LigneCommandeCreateDTO ligneDTO : createDTO.getLignes()) {
            // Récupérer les infos du produit
            ProductDTO produit = produitClient.getProduit(ligneDTO.getProduitId());

            if (produit == null) {
                throw new ProduitIndisponibleException("Produit introuvable avec l'ID: " + ligneDTO.getProduitId());
            }

            // Vérifier la disponibilité
            boolean disponible = produitClient.verifierDisponibilite(
                    ligneDTO.getProduitId(),
                    ligneDTO.getQuantite()
            );

            if (!disponible) {
                throw new ProduitIndisponibleException(
                        "Stock insuffisant pour le produit: " + produit.getNom()
                );
            }

            // Créer la ligne de commande
            OrderItem ligne = OrderItem.builder()
                    .produitId(produit.getId())
                    .produitNom(produit.getNom())
                    .quantite(ligneDTO.getQuantite())
                    .prix(produit.getPrix())
                    .build();

            commande.ajouterLigne(ligne);

            // Réduire le stock
            produitClient.reduireStock(produit.getId(), ligneDTO.getQuantite());
        }

        // Calculer le montant total
        commande.calculerMontantTotal();
        commande.setStatut(StatutCommande.VALIDEE);

        // Sauvegarder
        Order saved = commandeRepository.save(commande);
        log.info("Commande créée avec succès, ID: {}, Montant: {}", saved.getId(), saved.getMontantTotal());

        return convertToDTO(saved);
    }

    // Consulter ses propres commandes
    @Transactional(readOnly = true)
    public List<OrderDTO> consulterMesCommandes(String userId) {
        log.info("Consultation des commandes pour l'utilisateur: {}", userId);

        List<Order> commandes = commandeRepository.findByUserIdOrderByDateCommandeDesc(userId);
        return commandes.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Consulter une commande spécifique
    @Transactional(readOnly = true)
    public OrderDTO consulterCommande(Long id, String userId, boolean isAdmin) {
        log.info("Consultation de la commande ID: {} par l'utilisateur: {}", id, userId);

        Order commande = commandeRepository.findById(id)
                .orElseThrow(() -> new CommandeNotFoundException("Commande non trouvée avec l'ID: " + id));

        // Vérifier que l'utilisateur a le droit de voir cette commande
        if (!isAdmin && !commande.getUserId().equals(userId)) {
            throw new AccessDeniedException("Vous n'êtes pas autorisé à consulter cette commande");
        }

        return convertToDTO(commande);
    }

    // Lister toutes les commandes (ADMIN uniquement)
    @Transactional(readOnly = true)
    public List<OrderDTO> listerToutesCommandes() {
        log.info("Récupération de toutes les commandes");

        List<Order> commandes = commandeRepository.findAll();
        return commandes.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Conversion vers DTO
    private OrderDTO convertToDTO(Order commande) {
        List<OrderItemDTO> lignesDTO = commande.getLignes().stream()
                .map(ligne -> OrderItemDTO.builder()
                        .id(ligne.getId())
                        .produitId(ligne.getProduitId())
                        .produitNom(ligne.getProduitNom())
                        .quantite(ligne.getQuantite())
                        .prix(ligne.getPrix())
                        .build())
                .collect(Collectors.toList());

        return OrderDTO.builder()
                .id(commande.getId())
                .userId(commande.getUserId())
                .userEmail(commande.getUserEmail())
                .dateCommande(commande.getDateCommande())
                .statut(commande.getStatut())
                .montantTotal(commande.getMontantTotal())
                .lignes(lignesDTO)
                .build();
    }
}
