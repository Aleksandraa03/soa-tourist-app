package com.soa.tourservice.dto;

import com.soa.tourservice.model.ShoppingCart;
import com.soa.tourservice.model.TourPurchaseToken;

import java.util.List;

public class CheckoutResponseDto {

    private final ShoppingCart cart;
    private final List<TourPurchaseToken> tokens;

    public CheckoutResponseDto(ShoppingCart cart, List<TourPurchaseToken> tokens) {
        this.cart = cart;
        this.tokens = tokens;
    }

    public ShoppingCart getCart() {
        return cart;
    }

    public List<TourPurchaseToken> getTokens() {
        return tokens;
    }
}