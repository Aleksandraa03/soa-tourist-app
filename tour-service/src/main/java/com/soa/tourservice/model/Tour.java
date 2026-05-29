package com.soa.tourservice.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

import java.util.ArrayList;
import java.util.List;

@Document(collection = "tours")
public class Tour {

    @Id
    private String id;

    private String name;
    private String description;
    private TourDifficulty difficulty;
    private List<String> tags = new ArrayList<>();

    private TourStatus status;
    private double price;

    private Long authorId;

    public Tour() {
    }

    public Tour(String name, String description, TourDifficulty difficulty, List<String> tags, Long authorId, List<TourDuration> durations) {
        this(name, description, difficulty, tags, authorId, durations, 0);
    }

    public Tour(String name, String description, TourDifficulty difficulty, List<String> tags, Long authorId, List<TourDuration> durations, double price) {
        this.name = name;
        this.description = description;
        this.difficulty = difficulty;
        this.tags = tags != null ? tags : new ArrayList<>();
        this.authorId = authorId;
        this.status = TourStatus.DRAFT;
        this.price = price;
        this.durations = durations != null ? durations : new ArrayList<>();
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

    public TourStatus getStatus() {
        return status;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) {
        this.price = price;
    }

    public Long getAuthorId() {
        return authorId;
    }

    public void setStatus(TourStatus status) {
        this.status = status;
    }

    public Tour publish() {
        this.status = TourStatus.PUBLISHED;
        this.publishedAt = Instant.now();
        this.archivedAt = null;
        return this;
    }

    public Tour archive() {
        this.status = TourStatus.ARCHIVED;
        this.archivedAt = Instant.now();
        return this;
    }

    public Tour activate() {
        this.status = TourStatus.PUBLISHED;
        this.publishedAt = Instant.now();
        this.archivedAt = null;
        return this;
    }

    private double lengthInKm;
    private List<TourDuration> durations = new ArrayList<>();
    private Instant publishedAt;
    private Instant archivedAt;

    public double getLengthInKm() {
        return lengthInKm;
    }

    public void setLengthInKm(double lengthInKm) {
        this.lengthInKm = lengthInKm;
    }

    public List<TourDuration> getDurations() {
        return durations;
    }

    public void setDurations(List<TourDuration> durations) {
        this.durations = durations;
    }

    public Instant getPublishedAt() {
        return publishedAt;
    }

    public Instant getArchivedAt() {
        return archivedAt;
    }
}

