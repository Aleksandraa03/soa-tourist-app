package com.soa.tourservice.dto;

import com.soa.tourservice.model.KeyPoint;
import com.soa.tourservice.model.TourDifficulty;
import com.soa.tourservice.model.TourDuration;

import java.util.List;

public class TourPurchaseViewDto {

    private String id;
    private String name;
    private String description;
    private TourDifficulty difficulty;
    private List<String> tags;
    private double lengthInKm;
    private List<TourDuration> durations;
    private KeyPoint firstKeyPoint;
    private List<KeyPoint> keyPoints;
    private boolean purchased;

    public TourPurchaseViewDto(String id, String name, String description, TourDifficulty difficulty,
                               List<String> tags, double lengthInKm, List<TourDuration> durations,
                               KeyPoint firstKeyPoint, List<KeyPoint> keyPoints, boolean purchased) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.difficulty = difficulty;
        this.tags = tags;
        this.lengthInKm = lengthInKm;
        this.durations = durations;
        this.firstKeyPoint = firstKeyPoint;
        this.keyPoints = keyPoints;
        this.purchased = purchased;
    }

    public String getId() {
        return id;
    }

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

    public double getLengthInKm() {
        return lengthInKm;
    }

    public List<TourDuration> getDurations() {
        return durations;
    }

    public KeyPoint getFirstKeyPoint() {
        return firstKeyPoint;
    }

    public List<KeyPoint> getKeyPoints() {
        return keyPoints;
    }

    public boolean isPurchased() {
        return purchased;
    }
}