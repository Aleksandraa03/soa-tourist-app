package com.soa.tourservice.service;

import com.soa.tourservice.dto.CreateKeyPointRequest;
import com.soa.tourservice.model.KeyPoint;
import com.soa.tourservice.repository.KeyPointRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class KeyPointService {

    private final KeyPointRepository keyPointRepository;

    public KeyPointService(KeyPointRepository keyPointRepository) {
        this.keyPointRepository = keyPointRepository;
    }

    public KeyPoint create(CreateKeyPointRequest request) {
        KeyPoint keyPoint = new KeyPoint(
                request.getTourId(),
                request.getName(),
                request.getDescription(),
                request.getImageUrl(),
                request.getLatitude(),
                request.getLongitude()
        );

        return keyPointRepository.save(keyPoint);
    }

    public List<KeyPoint> getByTourId(String tourId) {
        return keyPointRepository.findByTourId(tourId);
    }
}
