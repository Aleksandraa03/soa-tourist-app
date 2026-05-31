package com.soa.tourservice.service;

import com.soa.tourservice.dto.CreateTourRequest;
import com.soa.tourservice.dto.TourPurchaseViewDto;
import com.soa.tourservice.model.Tour;
import com.soa.tourservice.model.KeyPoint;
import com.soa.tourservice.model.TourStatus;
import com.soa.tourservice.repository.KeyPointRepository;
import com.soa.tourservice.repository.TourRepository;
import org.springframework.stereotype.Service;

//import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class TourService {

    private final TourRepository tourRepository;
    private final KeyPointRepository keyPointRepository;

    public TourService(TourRepository tourRepository, KeyPointRepository keyPointRepository) {
        this.tourRepository = tourRepository;
        this.keyPointRepository = keyPointRepository;
    }

    public Tour createTour(CreateTourRequest request) {
        List<String> tags = request.getTags();
        double price = request.getPrice() != null && request.getPrice() > 0 ? request.getPrice() : 10;


        Tour tour = new Tour(
                request.getName(),
                request.getDescription(),
                request.getDifficulty(),
                tags,
                request.getAuthorId(),
            request.getDurations(),
            price
        );

        return tourRepository.save(tour);
    }

    public List<Tour> getToursByAuthor(Long authorId) {
        return tourRepository.findByAuthorId(authorId);
    }

    public List<Tour> getAllTours() {
        return tourRepository.findAll();
    }

    public Optional<Tour> getTourById(String tourId) {
        return tourRepository.findById(tourId);
    }

    public Tour publishTour(String tourId) {
        Tour tour = tourRepository.findById(tourId)
                .orElseThrow(() -> new RuntimeException("Tour not found"));

        if (tour.getStatus() != TourStatus.DRAFT) {
            throw new RuntimeException("Only draft tour can be published");
        }

        if (tour.getName() == null || tour.getName().isBlank()
                || tour.getDescription() == null || tour.getDescription().isBlank()
                || tour.getDifficulty() == null
                || tour.getTags() == null || tour.getTags().isEmpty()) {
            throw new RuntimeException("Tour must contain name, description, difficulty and tags");
        }

        List<KeyPoint> keyPoints = keyPointRepository.findByTourIdOrderByOrderAsc(tourId);

        if (keyPoints.size() < 2) {
            throw new RuntimeException("Tour must contain at least two key points");
        }

        if (tour.getDurations() == null || tour.getDurations().isEmpty()) {
            throw new RuntimeException("Tour must contain at least one duration");
        }

        return tourRepository.save(tour.publish());
    }

    public Tour archiveTour(String tourId) {
        Tour tour = tourRepository.findById(tourId)
                .orElseThrow(() -> new RuntimeException("Tour not found"));

        if (tour.getStatus() != TourStatus.PUBLISHED) {
            throw new RuntimeException("Only published tour can be archived");
        }

        return tourRepository.save(tour.archive());
    }

    public Tour activateTour(String tourId) {
        Tour tour = tourRepository.findById(tourId)
                .orElseThrow(() -> new RuntimeException("Tour not found"));

        if (tour.getStatus() != TourStatus.ARCHIVED) {
            throw new RuntimeException("Only archived tour can be activated");
        }

        return tourRepository.save(tour.activate());
    }

    public List<Tour> getPublishedTours() {
        return tourRepository.findByStatus(TourStatus.PUBLISHED);
    }

    public TourPurchaseViewDto getPublishedTourForTourist(String tourId) {
        Tour tour = tourRepository.findById(tourId)
                .orElseThrow(() -> new RuntimeException("Tour not found"));

        if (tour.getStatus() != TourStatus.PUBLISHED) {
            throw new RuntimeException("Tour is not published");
        }

        List<KeyPoint> keyPoints = keyPointRepository.findByTourIdOrderByOrderAsc(tourId);
        List<KeyPoint> visibleKeyPoints = keyPoints.isEmpty() ? List.of() : List.of(keyPoints.get(0));
        KeyPoint firstKeyPoint = visibleKeyPoints.isEmpty() ? null : visibleKeyPoints.get(0);

        return new TourPurchaseViewDto(
                tour.getId(),
                tour.getName(),
                tour.getDescription(),
                tour.getDifficulty(),
                tour.getTags(),
                tour.getLengthInKm(),
                tour.getDurations(),
                firstKeyPoint,
                visibleKeyPoints,
                false,
                tour.getStatus(),
                tour.getPrice()
        );
    }
}