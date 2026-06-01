package com.soa.tourservice.controller;

import com.soa.tourservice.dto.CheckoutResponseDto;
import com.soa.tourservice.dto.TourPurchaseViewDto;
import com.soa.tourservice.model.ShoppingCart;
import com.soa.tourservice.service.PurchaseService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/purchase")
@CrossOrigin(origins = "http://localhost:4200")
public class PurchaseController {

    private final PurchaseService purchaseService;

    public PurchaseController(PurchaseService purchaseService) {
        this.purchaseService = purchaseService;
    }

    @GetMapping("/cart/{touristId}")
    public ShoppingCart getCart(@PathVariable Long touristId) {
        return purchaseService.getCart(touristId);
    }

    @PostMapping("/cart/{touristId}/items/{tourId}")
    public ShoppingCart addToCart(@PathVariable Long touristId, @PathVariable String tourId) {
        return purchaseService.addToCart(touristId, tourId);
    }

    @DeleteMapping("/cart/{touristId}/items/{tourId}")
    public ShoppingCart removeFromCart(@PathVariable Long touristId, @PathVariable String tourId) {
        return purchaseService.removeFromCart(touristId, tourId);
    }

    @PostMapping("/cart/{touristId}/checkout")
    public CheckoutResponseDto checkout(@PathVariable Long touristId) {
        return purchaseService.checkout(touristId);
    }

    @GetMapping("/tours/{tourId}")
    public TourPurchaseViewDto getTourDetails(@PathVariable String tourId, @RequestParam(required = false) Long touristId) {
        return purchaseService.getTourDetailsForTourist(touristId, tourId);
    }

    @GetMapping("/tourist/{touristId}/tours")
    public List<TourPurchaseViewDto> getPurchasedTours(@PathVariable Long touristId) {
        return purchaseService.getPurchasedTours(touristId);
    }
}