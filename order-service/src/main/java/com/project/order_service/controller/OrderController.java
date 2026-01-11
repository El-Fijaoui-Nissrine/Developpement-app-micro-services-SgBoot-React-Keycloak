package com.project.order_service.controller;

import com.project.order_service.dto.CommandeCreateDTO;
import com.project.order_service.dto.OrderDTO;
import com.project.order_service.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/commandes")
@RequiredArgsConstructor
@Slf4j
public class OrderController {

    private final OrderService commandeService;

    // Créer une commande (CLIENT uniquement)
    @PostMapping
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<OrderDTO> creerCommande(
            @Valid @RequestBody CommandeCreateDTO createDTO,
            Authentication authentication) {

        Jwt jwt = (Jwt) authentication.getPrincipal();
        String userId = jwt.getSubject();
        String userEmail = jwt.getClaimAsString("email");

        log.info("Requête de création de commande par l'utilisateur: {}", userEmail);

        OrderDTO commande = commandeService.creerCommande(createDTO, userId, userEmail);
        return new ResponseEntity<>(commande, HttpStatus.CREATED);
    }

    // Consulter ses propres commandes (CLIENT)
    @GetMapping("/mes-commandes")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<List<OrderDTO>> consulterMesCommandes(Authentication authentication) {
        Jwt jwt = (Jwt) authentication.getPrincipal();
        String userId = jwt.getSubject();

        log.info("Consultation des commandes par l'utilisateur: {}", userId);

        List<OrderDTO> commandes = commandeService.consulterMesCommandes(userId);
        return ResponseEntity.ok(commandes);
    }

    // Consulter une commande spécifique
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLIENT', 'ADMIN')")
    public ResponseEntity<OrderDTO> consulterCommande(
            @PathVariable Long id,
            Authentication authentication) {

        Jwt jwt = (Jwt) authentication.getPrincipal();
        String userId = jwt.getSubject();
        boolean isAdmin = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(role -> role.equals("ROLE_ADMIN"));

        log.info("Consultation de la commande {} par l'utilisateur: {}", id, userId);

        OrderDTO commande = commandeService.consulterCommande(id, userId, isAdmin);
        return ResponseEntity.ok(commande);
    }

    // Lister toutes les commandes (ADMIN uniquement)
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<OrderDTO>> listerToutesCommandes(Authentication authentication) {
        log.info("Consultation de toutes les commandes par ADMIN: {}", authentication.getName());

        List<OrderDTO> commandes = commandeService.listerToutesCommandes();
        return ResponseEntity.ok(commandes);
    }
}
