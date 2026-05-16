package com.soa.tourservice.service;

import com.soa.tourservice.dto.CreateTourRequest;
import com.soa.tourservice.model.Tour;
import com.soa.tourservice.repository.TourRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class TourService {

    private final TourRepository tourRepository;

    public TourService(TourRepository tourRepository) {
        this.tourRepository = tourRepository;
    }

    public Tour createTour(CreateTourRequest request) {
        List<String> tags = request.getTags();


        Tour tour = new Tour(
                request.getName(),
                request.getDescription(),
                request.getDifficulty(),
                tags,
                request.getAuthorId()
        );

        return tourRepository.save(tour);
    }

    public List<Tour> getToursByAuthor(Long authorId) {
        return tourRepository.findByAuthorId(authorId);
    }
}