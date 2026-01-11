package com.project.order_service.repository;

import com.project.order_service.entity.Order;
import com.project.order_service.entity.StatutCommande;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    // Trouver toutes les commandes d'un utilisateur
    List<Order> findByUserIdOrderByDateCommandeDesc(String userId);

    // Trouver les commandes par statut
    List<Order> findByStatutOrderByDateCommandeDesc(StatutCommande statut);

    // Trouver les commandes d'un utilisateur avec un statut spécifique
    List<Order> findByUserIdAndStatut(String userId, StatutCommande statut);

    // Compter les commandes d'un utilisateur
    long countByUserId(String userId);
}
