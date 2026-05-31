package com.soa.tourservice.service;

import com.soa.tourservice.dto.CheckoutResponseDto;
import com.soa.tourservice.dto.TourPurchaseViewDto;
import com.soa.tourservice.model.KeyPoint;
import com.soa.tourservice.model.OrderItem;
import com.soa.tourservice.model.ShoppingCart;
import com.soa.tourservice.model.Tour;
import com.soa.tourservice.model.TourPurchaseToken;
import com.soa.tourservice.model.TourStatus;
import com.soa.tourservice.repository.KeyPointRepository;
import com.soa.tourservice.repository.ShoppingCartRepository;
import com.soa.tourservice.repository.TourPurchaseTokenRepository;
import com.soa.tourservice.repository.TourRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PurchaseService {

    private final TourRepository tourRepository;
    private final KeyPointRepository keyPointRepository;
    private final ShoppingCartRepository shoppingCartRepository;
    private final TourPurchaseTokenRepository tourPurchaseTokenRepository;

    public PurchaseService(TourRepository tourRepository,
                           KeyPointRepository keyPointRepository,
                           ShoppingCartRepository shoppingCartRepository,
                           TourPurchaseTokenRepository tourPurchaseTokenRepository) {
        this.tourRepository = tourRepository;
        this.keyPointRepository = keyPointRepository;
        this.shoppingCartRepository = shoppingCartRepository;
        this.tourPurchaseTokenRepository = tourPurchaseTokenRepository;
    }

    public ShoppingCart getCart(Long touristId) {
        return loadOrCreateCart(touristId);
    }

    public ShoppingCart addToCart(Long touristId, String tourId) {
        Tour tour = loadPublishedTour(tourId);
        if (tourPurchaseTokenRepository.existsByTouristIdAndTourId(touristId, tourId)) {
            throw new IllegalStateException("Tour already purchased");
        }

        ShoppingCart cart = loadOrCreateCart(touristId);
        boolean alreadyInCart = cart.getItems().stream().anyMatch(item -> tourId.equals(item.getTourId()));
        if (!alreadyInCart) {
            cart.getItems().add(new OrderItem(tour.getId(), tour.getName(), effectivePrice(tour)));
            recalculateCart(cart);
            cart.setUpdatedAt(Instant.now());
            shoppingCartRepository.save(cart);
        }

        return cart;
    }

    public ShoppingCart removeFromCart(Long touristId, String tourId) {
        ShoppingCart cart = loadOrCreateCart(touristId);
        cart.getItems().removeIf(item -> tourId.equals(item.getTourId()));
        recalculateCart(cart);
        cart.setUpdatedAt(Instant.now());
        return shoppingCartRepository.save(cart);
    }

    public CheckoutResponseDto checkout(Long touristId) {
        ShoppingCart cart = loadOrCreateCart(touristId);
        if (cart.getItems().isEmpty()) {
            throw new IllegalStateException("Shopping cart is empty");
        }

        List<TourPurchaseToken> tokens = new ArrayList<>();
        for (OrderItem item : cart.getItems()) {
            if (!tourPurchaseTokenRepository.existsByTouristIdAndTourId(touristId, item.getTourId())) {
                tokens.add(new TourPurchaseToken(touristId, item.getTourId(), item.getTourName()));
            }
        }

        if (!tokens.isEmpty()) {
            tourPurchaseTokenRepository.saveAll(tokens);
        }

        cart.getItems().clear();
        recalculateCart(cart);
        cart.setUpdatedAt(Instant.now());
        ShoppingCart savedCart = shoppingCartRepository.save(cart);

        return new CheckoutResponseDto(savedCart, tokens);
    }

    public TourPurchaseViewDto getTourDetailsForTourist(Long touristId, String tourId) {
        Tour tour = loadPublishedTour(tourId);
        List<KeyPoint> keyPoints = keyPointRepository.findByTourIdOrderByOrderAsc(tourId);
        boolean purchased = touristId != null && tourPurchaseTokenRepository.existsByTouristIdAndTourId(touristId, tourId);

        List<KeyPoint> visibleKeyPoints;
        if (purchased) {
            visibleKeyPoints = keyPoints;
        } else {
            // For previews, expose only image URLs for all key points but keep other details hidden
            visibleKeyPoints = keyPoints.stream()
                    .map(kp -> new KeyPoint(kp.getTourId(), kp.getName(), null, kp.getImageUrl(), 0.0, 0.0, kp.getOrder()))
                    .collect(Collectors.toList());
        }

        // First key point summary should include full details (if available)
        KeyPoint firstKeyPoint = keyPoints.isEmpty() ? null : keyPoints.get(0);

        return new TourPurchaseViewDto(
                tour.getId(),
                tour.getName(),
                tour.getDescription(),
                tour.getDifficulty(),
                tour.getTags(),
                tour.getLengthInKm(),
                tour.getDurations(),
                firstKeyPoint,
                visibleKeyPoints,
                purchased,
                tour.getStatus(),
                tour.getPrice()
        );
    }

    private ShoppingCart loadOrCreateCart(Long touristId) {
        return shoppingCartRepository.findByTouristId(touristId).orElseGet(() -> shoppingCartRepository.save(new ShoppingCart(touristId)));
    }

    private Tour loadPublishedTour(String tourId) {
        Tour tour = tourRepository.findById(tourId)
                .orElseThrow(() -> new IllegalStateException("Tour not found"));

        if (tour.getStatus() != TourStatus.PUBLISHED) {
            throw new IllegalStateException("Only published tours can be purchased");
        }

        return tour;
    }

    private double effectivePrice(Tour tour) {
        return tour.getPrice() > 0 ? tour.getPrice() : 10;
    }

    private void recalculateCart(ShoppingCart cart) {
        double totalPrice = 0;
        for (OrderItem item : cart.getItems()) {
            totalPrice += item.getPrice();
        }
        cart.setTotalPrice(totalPrice);
    }

    public List<TourPurchaseViewDto> getPurchasedTours(Long touristId) {
        List<TourPurchaseToken> tokens =
                tourPurchaseTokenRepository.findByTouristId(touristId);

        return tokens.stream()
                .map(token -> tourRepository.findById(token.getTourId())
                        .orElse(null))
                .filter(tour -> tour != null)
                .filter(tour ->
                        tour.getStatus() == TourStatus.PUBLISHED ||
                                tour.getStatus() == TourStatus.ARCHIVED
                )
                .map(tour -> getTourDetailsForPurchasedTour(touristId, tour))
                .collect(Collectors.toList());
    }

    private TourPurchaseViewDto getTourDetailsForPurchasedTour(Long touristId, Tour tour) {
        List<KeyPoint> keyPoints =
                keyPointRepository.findByTourIdOrderByOrderAsc(tour.getId());

        KeyPoint firstKeyPoint = keyPoints.isEmpty() ? null : keyPoints.get(0);

        return new TourPurchaseViewDto(
                tour.getId(),
                tour.getName(),
                tour.getDescription(),
                tour.getDifficulty(),
                tour.getTags(),
                tour.getLengthInKm(),
                tour.getDurations(),
                firstKeyPoint,
                keyPoints,
                true,
                tour.getStatus(),
                tour.getPrice()
        );
    }
}