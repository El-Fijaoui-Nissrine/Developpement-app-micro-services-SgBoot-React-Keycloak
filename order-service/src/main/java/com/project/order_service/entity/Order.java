package com.project.order_service.entity;


import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "commandes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userId; // ID de l'utilisateur depuis Keycloak

    private String userEmail;

    private LocalDateTime dateCommande;

    @Enumerated(EnumType.STRING)
    private StatutCommande statut;

    private BigDecimal montantTotal;

    @OneToMany(mappedBy = "commande", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> lignes = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        dateCommande = LocalDateTime.now();
        if (statut == null) {
            statut = StatutCommande.EN_ATTENTE;
        }
    }

    // Méthode pour calculer le montant total
    public void calculerMontantTotal() {
        this.montantTotal = lignes.stream()
                .map(ligne -> ligne.getPrix().multiply(BigDecimal.valueOf(ligne.getQuantite())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    // Méthode pour ajouter une ligne
    public void ajouterLigne(OrderItem ligne) {
        lignes.add(ligne);
        ligne.setCommande(this);
    }
}
