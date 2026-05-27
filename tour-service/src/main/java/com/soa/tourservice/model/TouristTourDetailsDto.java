package com.soa.tourservice.dto;

import com.soa.tourservice.model.KeyPoint;
import com.soa.tourservice.model.TourDifficulty;
import com.soa.tourservice.model.TourDuration;

import java.util.List;

public class TouristTourDetailsDto {
    private String id;
    private String name;
    private String description;
    private TourDifficulty difficulty;
    private List<String> tags;
    private double lengthInKm;
    private List<TourDuration> durations;
    private KeyPoint firstKeyPoint;

    public TouristTourDetailsDto(String id, String name, String description, TourDifficulty difficulty,
                                 List<String> tags, double lengthInKm, List<TourDuration> durations,
                                 KeyPoint firstKeyPoint) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.difficulty = difficulty;
        this.tags = tags;
        this.lengthInKm = lengthInKm;
        this.durations = durations;
        this.firstKeyPoint = firstKeyPoint;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public TourDifficulty getDifficulty() { return difficulty; }
    public List<String> getTags() { return tags; }
    public double getLengthInKm() { return lengthInKm; }
    public List<TourDuration> getDurations() { return durations; }
    public KeyPoint getFirstKeyPoint() { return firstKeyPoint; }
}