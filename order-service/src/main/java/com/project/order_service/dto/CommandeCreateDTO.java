package com.project.order_service.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CommandeCreateDTO {
    @NotNull(message = "La liste des produits est obligatoire")
    @Size(min = 1, message = "La commande doit contenir au moins un produit")
    private List<LigneCommandeCreateDTO> lignes;
}
