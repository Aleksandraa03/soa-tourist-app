package com.soa.tourservice.model;

import java.time.Instant;

public class CompletedKeyPoint {

    private String keyPointId;
    private String keyPointName;
    private Instant reachedAt;

    public CompletedKeyPoint() {
    }

    public CompletedKeyPoint(String keyPointId, String keyPointName, Instant reachedAt) {
        this.keyPointId = keyPointId;
        this.keyPointName = keyPointName;
        this.reachedAt = reachedAt;
    }

    public String getKeyPointId() {
        return keyPointId;
    }

    public String getKeyPointName() {
        return keyPointName;
    }

    public Instant getReachedAt() {
        return reachedAt;
    }
}
