package com.project.product_service.repository;


import com.project.product_service.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    // Rechercher les produits disponibles en stock
    @Query("SELECT p FROM Product p WHERE p.quantiteStock > 0")
    List<Product> findProduitsDisponibles();
}
