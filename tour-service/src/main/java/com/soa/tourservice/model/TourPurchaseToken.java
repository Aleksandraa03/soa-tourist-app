package com.soa.tourservice.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "tour_purchase_tokens")
public class TourPurchaseToken {

    @Id
    private String id;

    private Long touristId;
    private String tourId;
    private String tourName;
    private Instant purchasedAt;

    public TourPurchaseToken() {
    }

    public TourPurchaseToken(Long touristId, String tourId, String tourName) {
        this.touristId = touristId;
        this.tourId = tourId;
        this.tourName = tourName;
        this.purchasedAt = Instant.now();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public Long getTouristId() {
        return touristId;
    }

    public void setTouristId(Long touristId) {
        this.touristId = touristId;
    }

    public String getTourId() {
        return tourId;
    }

    public void setTourId(String tourId) {
        this.tourId = tourId;
    }

    public String getTourName() {
        return tourName;
    }

    public void setTourName(String tourName) {
        this.tourName = tourName;
    }

    public Instant getPurchasedAt() {
        return purchasedAt;
    }

    public void setPurchasedAt(Instant purchasedAt) {
        this.purchasedAt = purchasedAt;
    }
}