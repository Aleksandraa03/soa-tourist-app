package com.soa.tourservice.controller;

import com.soa.tourservice.dto.CreateTourRequest;
import com.soa.tourservice.model.Tour;
import com.soa.tourservice.service.TourService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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

    @GetMapping("/author/{authorId}")
    public List<Tour> getToursByAuthor(@PathVariable Long authorId) {
        return tourService.getToursByAuthor(authorId);
    }
}
