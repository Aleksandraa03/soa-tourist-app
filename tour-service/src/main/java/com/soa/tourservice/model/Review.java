package com.soa.tourservice.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "reviews")
public class Review {

    @Id
    private String id;

    private String tourId;
    private Long touristId;
    private String touristName;
    private int rating;
    private String comment;
    private LocalDate dateVisited;
    private Instant createdAt;
    private List<String> images = new ArrayList<>();

    public Review() {
    }

    public Review(String tourId, Long touristId, String touristName, int rating, String comment, LocalDate dateVisited, List<String> images) {
        this.tourId = tourId;
        this.touristId = touristId;
        this.touristName = touristName;
        this.rating = rating;
        this.comment = comment;
        this.dateVisited = dateVisited;
        this.createdAt = Instant.now();
        this.images = images != null ? images : new ArrayList<>();
    }

    public String getId() {
        return id;
    }

    public String getTourId() {
        return tourId;
    }

    public Long getTouristId() {
        return touristId;
    }

    public String getTouristName() {
        return touristName;
    }

    public int getRating() {
        return rating;
    }

    public String getComment() {
        return comment;
    }

    public LocalDate getDateVisited() {
        return dateVisited;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public List<String> getImages() {
        return images;
    }
}
