package com.soa.tourservice.service;

import com.soa.tourservice.dto.CreateReviewRequest;
import com.soa.tourservice.model.Review;
import com.soa.tourservice.repository.ReviewRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;

    public ReviewService(ReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    public Review createReview(CreateReviewRequest req) {
        Review r = new Review(
                req.getTourId(),
                req.getTouristId(),
                req.getTouristName(),
                req.getRating(),
                req.getComment(),
                req.getDateVisited(),
                req.getImages()
        );

        return reviewRepository.save(r);
    }

    public List<Review> getReviewsByTour(String tourId) {
        return reviewRepository.findByTourId(tourId);
    }
}
