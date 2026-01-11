package com.project.product_service.dto;


import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DisponibiliteDTO {
    private Long produitId;
    private boolean disponible;
    private Integer quantiteDisponible;
    private String message;
}
