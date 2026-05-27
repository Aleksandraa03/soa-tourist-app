package com.soa.tourservice.repository;

import com.soa.tourservice.model.Tour;
import com.soa.tourservice.model.TourStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TourRepository extends MongoRepository<Tour, String> {

    List<Tour> findByAuthorId(Long authorId);
    List<Tour> findByStatus(TourStatus status);

}