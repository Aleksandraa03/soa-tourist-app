package com.soa.tourservice.repository;

import com.soa.tourservice.model.TourExecution;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TourExecutionRepository extends MongoRepository<TourExecution, String> {
}
