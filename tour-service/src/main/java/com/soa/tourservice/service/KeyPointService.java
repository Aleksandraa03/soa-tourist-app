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
                request.getLongitude(),
                request.getOrder()
        );

        return keyPointRepository.save(keyPoint);
    }

    public List<KeyPoint> getByTourId(String tourId) {
        return keyPointRepository.findByTourIdOrderByOrderAsc(tourId);
    }

    public KeyPoint update(String id, CreateKeyPointRequest request) {
        KeyPoint keyPoint = keyPointRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Key point not found"));

        keyPoint.setTourId(request.getTourId());
        keyPoint.setName(request.getName());
        keyPoint.setDescription(request.getDescription());
        keyPoint.setImageUrl(request.getImageUrl());
        keyPoint.setLatitude(request.getLatitude());
        keyPoint.setLongitude(request.getLongitude());
        keyPoint.setOrder(request.getOrder());

        return keyPointRepository.save(keyPoint);
    }

    public void delete(String id) {
        if (!keyPointRepository.existsById(id)) {
            throw new RuntimeException("Key point not found");
        }

        keyPointRepository.deleteById(id);
    }
}