package com.soa.tourservice.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.soa.tourservice.model.KeyPoint;

import java.util.List;

public interface KeyPointRepository extends MongoRepository<KeyPoint, String> {
    List<KeyPoint> findByTourIdOrderByOrderAsc(String tourId);
}