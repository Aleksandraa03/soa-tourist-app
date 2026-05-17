package com.soa.tourservice.controller;

import com.soa.tourservice.dto.CreateKeyPointRequest;
import com.soa.tourservice.model.KeyPoint;
import com.soa.tourservice.service.KeyPointService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/key-points")
@CrossOrigin(origins = "*")
public class KeyPointController {

    private final KeyPointService keyPointService;

    public KeyPointController(KeyPointService keyPointService) {
        this.keyPointService = keyPointService;
    }

    @PostMapping
    public KeyPoint create(@RequestBody CreateKeyPointRequest request) {
        return keyPointService.create(request);
    }

    @GetMapping("/tour/{tourId}")
    public List<KeyPoint> getByTourId(@PathVariable String tourId) {
        return keyPointService.getByTourId(tourId);
    }

    @PutMapping("/{id}")
    public KeyPoint update(@PathVariable String id, @RequestBody CreateKeyPointRequest request) {
        return keyPointService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        keyPointService.delete(id);
    }
}