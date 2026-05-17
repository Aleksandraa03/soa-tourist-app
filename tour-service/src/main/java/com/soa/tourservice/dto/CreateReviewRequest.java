package com.soa.tourservice.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public class CreateReviewRequest {

    @NotBlank
    private String tourId;

    @NotNull
    private Long touristId;

    private String touristName;

    @Min(1)
    @Max(5)
    private int rating;

    private String comment;

    private LocalDate dateVisited;

    private List<String> images;

    public CreateReviewRequest() {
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

    public List<String> getImages() {
        return images;
    }
}
