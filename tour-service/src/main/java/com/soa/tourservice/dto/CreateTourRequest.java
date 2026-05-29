package com.soa.tourservice.dto;

import com.soa.tourservice.model.TourDifficulty;
import com.soa.tourservice.model.TourDuration;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class CreateTourRequest {

    @NotBlank
    private String name;

    @NotBlank
    private String description;

    @NotNull
    private TourDifficulty difficulty;

    private List<String> tags;

    @NotNull
    private Long authorId;

    private Double price;

    private List<TourDuration> durations;

    public CreateTourRequest() {
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public TourDifficulty getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(TourDifficulty difficulty) {
        this.difficulty = difficulty;
    }

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        this.tags = tags;
    }

    public Long getAuthorId() {
        return authorId;
    }

    public void setAuthorId(Long authorId) {
        this.authorId = authorId;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public List<TourDuration> getDurations() {
        return durations;
    }

    public void setDurations(List<TourDuration> durations) {
        this.durations = durations;
    }
}