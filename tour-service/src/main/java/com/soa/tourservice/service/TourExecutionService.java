package com.soa.tourservice.service;

import com.soa.tourservice.model.KeyPoint;
import com.soa.tourservice.model.Tour;
import com.soa.tourservice.model.TourExecution;
import com.soa.tourservice.repository.KeyPointRepository;
import com.soa.tourservice.repository.TourExecutionRepository;
import com.soa.tourservice.repository.TourRepository;
import org.springframework.stereotype.Service;
import com.soa.tourservice.model.TourExecutionStatus;

import java.util.List;

@Service
public class TourExecutionService {

    private final TourExecutionRepository tourExecutionRepository;
    private final TourRepository tourRepository;
    private final KeyPointRepository keyPointRepository;

    public TourExecutionService(
            TourExecutionRepository tourExecutionRepository,
            TourRepository tourRepository,
            KeyPointRepository keyPointRepository
    ) {
        this.tourExecutionRepository = tourExecutionRepository;
        this.tourRepository = tourRepository;
        this.keyPointRepository = keyPointRepository;
    }

    public TourExecution startTour(Long touristId, String tourId, double latitude, double longitude) {
        Tour tour = tourRepository.findById(tourId)
                .orElseThrow(() -> new RuntimeException("Tour not found"));

        TourExecution execution = new TourExecution(touristId, tour.getId(), latitude, longitude);

        return tourExecutionRepository.save(execution);
    }

    public CheckResult checkKeyPointReached(String executionId, double latitude, double longitude) {
        TourExecution execution = tourExecutionRepository.findById(executionId)
                .orElseThrow(() -> new RuntimeException("Tour execution not found"));

        execution.updateLocation(latitude, longitude);

        List<KeyPoint> keyPoints = keyPointRepository.findByTourIdOrderByOrderAsc(execution.getTourId());

        for (KeyPoint keyPoint : keyPoints) {
            double distance = calculateDistance(
                    latitude,
                    longitude,
                    keyPoint.getLatitude(),
                    keyPoint.getLongitude()
            );

            if (distance <= 0.1) {
                execution.completeKeyPoint(keyPoint);
                TourExecution saved = tourExecutionRepository.save(execution);

                return new CheckResult(true, keyPoint, saved);
            }
        }

        TourExecution saved = tourExecutionRepository.save(execution);
        return new CheckResult(false, null, saved);
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        final int earthRadiusKm = 6371;

        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a =
                Math.sin(dLat / 2) * Math.sin(dLat / 2)
                        + Math.cos(Math.toRadians(lat1))
                        * Math.cos(Math.toRadians(lat2))
                        * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return earthRadiusKm * c;
    }

    public static class CheckResult {
        private final boolean reached;
        private final KeyPoint keyPoint;
        private final TourExecution execution;

        public CheckResult(boolean reached, KeyPoint keyPoint, TourExecution execution) {
            this.reached = reached;
            this.keyPoint = keyPoint;
            this.execution = execution;
        }

        public boolean isReached() {
            return reached;
        }

        public KeyPoint getKeyPoint() {
            return keyPoint;
        }

        public TourExecution getExecution() {
            return execution;
        }
    }


    public TourExecution getById(String executionId) {
        return tourExecutionRepository.findById(executionId)
                .orElseThrow(() -> new RuntimeException("Tour execution not found"));
    }

    public TourExecution completeExecution(String executionId) {
        TourExecution execution = tourExecutionRepository.findById(executionId)
                .orElseThrow(() -> new RuntimeException("Tour execution not found"));

        if (execution.getStatus() != TourExecutionStatus.ACTIVE) {
            throw new RuntimeException("Only active execution can be completed");
        }

        execution.complete();
        return tourExecutionRepository.save(execution);
    }

    public TourExecution abandonExecution(String executionId) {
        TourExecution execution = tourExecutionRepository.findById(executionId)
                .orElseThrow(() -> new RuntimeException("Tour execution not found"));

        if (execution.getStatus() != TourExecutionStatus.ACTIVE) {
            throw new RuntimeException("Only active execution can be abandoned");
        }

        execution.abandon();
        return tourExecutionRepository.save(execution);
    }
}
