package com.project.order_service.dto;

import com.project.order_service.entity.StatutCommande;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderDTO {
    private Long id;
    private String userId;
    private String userEmail;
    private LocalDateTime dateCommande;
    private StatutCommande statut;
    private BigDecimal montantTotal;
    private List<OrderItemDTO> lignes;
}
