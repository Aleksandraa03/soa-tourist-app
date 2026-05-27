package com.soa.tourservice.controller;

import com.soa.tourservice.dto.CreateTourRequest;
import com.soa.tourservice.dto.TouristTourDetailsDto;
import com.soa.tourservice.model.Tour;
import com.soa.tourservice.service.TourService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/tours")
@CrossOrigin(origins = "http://localhost:4200")
public class TourController {

    private final TourService tourService;

    public TourController(TourService tourService) {
        this.tourService = tourService;
    }

    @PostMapping
    public Tour createTour(@Valid @RequestBody CreateTourRequest request) {
        return tourService.createTour(request);
    }

    @GetMapping
    public List<Tour> getAllTours() {
        return tourService.getAllTours();
    }

    @GetMapping("/published/{tourId}")
    public TouristTourDetailsDto getPublishedTourForTourist(@PathVariable String tourId) {
        return tourService.getPublishedTourForTourist(tourId);
    }

    @GetMapping("/{tourId}")
    public ResponseEntity<Tour> getTourById(@PathVariable String tourId) {
        Optional<Tour> tour = tourService.getTourById(tourId);
        return tour.map(ResponseEntity::ok)
                   .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @GetMapping("/author/{authorId}")
    public List<Tour> getToursByAuthor(@PathVariable Long authorId) {
        return tourService.getToursByAuthor(authorId);
    }

    @PutMapping("/{tourId}/publish")
    public Tour publishTour(@PathVariable String tourId) {
        return tourService.publishTour(tourId);
    }

    @PutMapping("/{tourId}/archive")
    public Tour archiveTour(@PathVariable String tourId) {
        return tourService.archiveTour(tourId);
    }

    @GetMapping("/published")
    public List<Tour> getPublishedTours() {
        return tourService.getPublishedTours();
    }

    @PutMapping("/{tourId}/activate")
    public Tour activateTour(@PathVariable String tourId) {
        return tourService.activateTour(tourId);
    }
}
