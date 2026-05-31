package com.soa.tourservice.controller;

import com.soa.tourservice.model.TourExecution;
import com.soa.tourservice.service.TourExecutionService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tour-executions")
@CrossOrigin(origins = "http://localhost:4200")
public class TourExecutionController {

    private final TourExecutionService tourExecutionService;

    public TourExecutionController(TourExecutionService tourExecutionService) {
        this.tourExecutionService = tourExecutionService;
    }

    @GetMapping("/{executionId}")
    public TourExecution getById(@PathVariable String executionId) {
        return tourExecutionService.getById(executionId);
    }

    @PostMapping("/{executionId}/complete")
    public TourExecution complete(@PathVariable String executionId) {
        return tourExecutionService.completeExecution(executionId);
    }

    @PostMapping("/{executionId}/abandon")
    public TourExecution abandon(@PathVariable String executionId) {
        return tourExecutionService.abandonExecution(executionId);
    }
}