package com.soa.tourservice.controller;

import com.soa.tourservice.dto.CreateReviewRequest;
import com.soa.tourservice.model.Review;
import com.soa.tourservice.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tours/{tourId}/reviews")
@CrossOrigin(origins = "http://localhost:4200")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Review createReview(@PathVariable String tourId, @Valid @RequestBody CreateReviewRequest req) {
        if (!tourId.equals(req.getTourId())) {
            throw new IllegalArgumentException("tourId in path must match request body");
        }
        if (req.getRating() < 1 || req.getRating() > 5) {
            throw new IllegalArgumentException("rating must be between 1 and 5");
        }
        return reviewService.createReview(req);
    }

    @GetMapping
    public List<Review> getReviews(@PathVariable String tourId) {
        return reviewService.getReviewsByTour(tourId);
    }
}
