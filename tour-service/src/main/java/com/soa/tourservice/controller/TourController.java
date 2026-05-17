package com.soa.tourservice.controller;

import com.soa.tourservice.dto.CreateTourRequest;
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
}
