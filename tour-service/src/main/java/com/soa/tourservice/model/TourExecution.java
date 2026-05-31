package com.soa.tourservice.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "tour_executions")
public class TourExecution {

    @Id
    private String id;

    private Long touristId;
    private String tourId;
    private TourExecutionStatus status;

    private double currentLatitude;
    private double currentLongitude;

    private Instant startedAt;
    private Instant completedAt;
    private Instant abandonedAt;
    private Instant lastActivityAt;

    private List<CompletedKeyPoint> completedKeyPoints = new ArrayList<>();

    public TourExecution() {
    }

    public TourExecution(Long touristId, String tourId, double latitude, double longitude) {
        this.touristId = touristId;
        this.tourId = tourId;
        this.currentLatitude = latitude;
        this.currentLongitude = longitude;
        this.status = TourExecutionStatus.ACTIVE;
        this.startedAt = Instant.now();
        this.lastActivityAt = Instant.now();
    }

    public String getId() {
        return id;
    }

    public Long getTouristId() {
        return touristId;
    }

    public String getTourId() {
        return tourId;
    }

    public TourExecutionStatus getStatus() {
        return status;
    }

    public double getCurrentLatitude() {
        return currentLatitude;
    }

    public double getCurrentLongitude() {
        return currentLongitude;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public Instant getAbandonedAt() {
        return abandonedAt;
    }

    public Instant getLastActivityAt() {
        return lastActivityAt;
    }

    public List<CompletedKeyPoint> getCompletedKeyPoints() {
        return completedKeyPoints;
    }

    public void updateLocation(double latitude, double longitude) {
        this.currentLatitude = latitude;
        this.currentLongitude = longitude;
        this.lastActivityAt = Instant.now();
    }

    public void completeKeyPoint(KeyPoint keyPoint) {
        boolean alreadyCompleted = completedKeyPoints.stream()
                .anyMatch(kp -> kp.getKeyPointId().equals(keyPoint.getId()));

        if (!alreadyCompleted) {
            completedKeyPoints.add(new CompletedKeyPoint(
                    keyPoint.getId(),
                    keyPoint.getName(),
                    Instant.now()
            ));
        }

        this.lastActivityAt = Instant.now();
    }

    public void complete() {
        this.status = TourExecutionStatus.COMPLETED;
        this.completedAt = Instant.now();
        this.lastActivityAt = Instant.now();
    }

    public void abandon() {
        this.status = TourExecutionStatus.ABANDONED;
        this.abandonedAt = Instant.now();
        this.lastActivityAt = Instant.now();
    }
}