package com.soa.tourservice.grpc;

import com.soa.tourservice.model.Tour;
import com.soa.tourservice.service.TourService;
import io.grpc.stub.StreamObserver;
import net.devh.boot.grpc.server.service.GrpcService;

@GrpcService
public class TourRpcController extends TourRpcServiceGrpc.TourRpcServiceImplBase {

    private final TourService tourService;

    public TourRpcController(TourService tourService) {
        this.tourService = tourService;
    }

    @Override
    public void publishTour(TourIdRequest request, StreamObserver<TourRpcResponse> responseObserver) {
        try {
            Tour tour = tourService.publishTour(request.getTourId());

            TourRpcResponse response = TourRpcResponse.newBuilder()
                    .setId(tour.getId())
                    .setName(tour.getName())
                    .setStatus(tour.getStatus().name())
                    .build();

            responseObserver.onNext(response);
            responseObserver.onCompleted();
        } catch (Exception e) {
            e.printStackTrace();

            responseObserver.onError(
                    io.grpc.Status.INVALID_ARGUMENT
                            .withDescription(e.getMessage())
                            .asRuntimeException()
            );
        }
    }

    @Override
    public void archiveTour(TourIdRequest request, StreamObserver<TourRpcResponse> responseObserver) {
        try {
            Tour tour = tourService.archiveTour(request.getTourId());

            TourRpcResponse response = TourRpcResponse.newBuilder()
                    .setId(tour.getId())
                    .setName(tour.getName())
                    .setStatus(tour.getStatus().name())
                    .build();

            responseObserver.onNext(response);
            responseObserver.onCompleted();
        } catch (Exception e) {
            e.printStackTrace();

            responseObserver.onError(
                    io.grpc.Status.INVALID_ARGUMENT
                            .withDescription(e.getMessage())
                            .asRuntimeException()
            );
        }
    }


}