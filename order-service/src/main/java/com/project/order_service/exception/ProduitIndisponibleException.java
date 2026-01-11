package com.project.order_service.exception;

public class ProduitIndisponibleException extends RuntimeException {
    public ProduitIndisponibleException(String message) {
        super(message);
    }
}
