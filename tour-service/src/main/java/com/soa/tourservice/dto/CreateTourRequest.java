package com.soa.tourservice.dto;

import com.soa.tourservice.model.TourDifficulty;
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

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public TourDifficulty getDifficulty() {
        return difficulty;
    }

    public List<String> getTags() {
        return tags;
    }

    public Long getAuthorId() {
        return authorId;
    }
}
