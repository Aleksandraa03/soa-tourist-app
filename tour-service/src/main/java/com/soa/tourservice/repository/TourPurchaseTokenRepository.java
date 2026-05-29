package com.soa.tourservice.repository;

import com.soa.tourservice.model.TourPurchaseToken;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TourPurchaseTokenRepository extends MongoRepository<TourPurchaseToken, String> {
    boolean existsByTouristIdAndTourId(Long touristId, String tourId);

    List<TourPurchaseToken> findByTouristId(Long touristId);
}