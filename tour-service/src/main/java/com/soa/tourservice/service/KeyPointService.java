package com.soa.tourservice.service;

import com.soa.tourservice.dto.CreateKeyPointRequest;
import com.soa.tourservice.model.KeyPoint;
import com.soa.tourservice.repository.KeyPointRepository;
import com.soa.tourservice.repository.TourRepository;
import org.springframework.stereotype.Service;
import com.soa.tourservice.model.Tour;
import java.util.List;

@Service
public class KeyPointService {

    private final KeyPointRepository keyPointRepository;
    private final TourRepository tourRepository;

    public KeyPointService(KeyPointRepository keyPointRepository, TourRepository tourRepository) {
        this.keyPointRepository = keyPointRepository;
        this.tourRepository = tourRepository;
    }

    public KeyPoint create(CreateKeyPointRequest request) {
        KeyPoint keyPoint = new KeyPoint(
                request.getTourId(),
                request.getName(),
                request.getDescription(),
                request.getImageUrl(),
                request.getLatitude(),
                request.getLongitude(),
                request.getOrder()
        );

        KeyPoint saved = keyPointRepository.save(keyPoint);
        updateTourLength(request.getTourId());
        return saved;
    }

    public List<KeyPoint> getByTourId(String tourId) {
        return keyPointRepository.findByTourIdOrderByOrderAsc(tourId);
    }

    public KeyPoint update(String id, CreateKeyPointRequest request) {
        KeyPoint keyPoint = keyPointRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Key point not found"));

        keyPoint.setTourId(request.getTourId());
        keyPoint.setName(request.getName());
        keyPoint.setDescription(request.getDescription());
        keyPoint.setImageUrl(request.getImageUrl());
        keyPoint.setLatitude(request.getLatitude());
        keyPoint.setLongitude(request.getLongitude());
        keyPoint.setOrder(request.getOrder());

        KeyPoint updated = keyPointRepository.save(keyPoint);
        updateTourLength(request.getTourId());
        return updated;
    }

    public void delete(String id) {
        KeyPoint keyPoint = keyPointRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Key point not found"));

        String tourId = keyPoint.getTourId();

        keyPointRepository.deleteById(id);

        updateTourLength(tourId);
    }

    private void updateTourLength(String tourId) {
        List<KeyPoint> points = keyPointRepository.findByTourIdOrderByOrderAsc(tourId);

        double total = 0;

        for (int i = 1; i < points.size(); i++) {
            KeyPoint previous = points.get(i - 1);
            KeyPoint current = points.get(i);

            total += calculateDistance(
                    previous.getLatitude(),
                    previous.getLongitude(),
                    current.getLatitude(),
                    current.getLongitude()
            );
        }

        Tour tour = tourRepository.findById(tourId)
                .orElseThrow(() -> new RuntimeException("Tour not found"));

        tour.setLengthInKm(total);
        tourRepository.save(tour);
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
}