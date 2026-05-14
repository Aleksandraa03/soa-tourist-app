package com.soa.tourservice.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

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

    public Tour(String name, String description, TourDifficulty difficulty, List<String> tags, Long authorId) {
        this.name = name;
        this.description = description;
        this.difficulty = difficulty;
        this.tags = tags != null ? tags : new ArrayList<>();
        this.authorId = authorId;
        this.status = TourStatus.DRAFT;
        this.price = 0;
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

    public Long getAuthorId() {
        return authorId;
    }
}

