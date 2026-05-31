package com.soa.tourservice.grpc;

import com.soa.tourservice.dto.CheckoutResponseDto;
import com.soa.tourservice.model.OrderItem;
import com.soa.tourservice.model.ShoppingCart;
import com.soa.tourservice.model.TourPurchaseToken;
import com.soa.tourservice.model.Tour;
import com.soa.tourservice.service.PurchaseService;
import com.soa.tourservice.service.TourService;
import io.grpc.stub.StreamObserver;
import net.devh.boot.grpc.server.service.GrpcService;
import com.soa.tourservice.model.TourExecution;
import com.soa.tourservice.service.TourExecutionService;

@GrpcService
public class TourRpcController extends TourRpcServiceGrpc.TourRpcServiceImplBase {

    private final TourService tourService;
    private final PurchaseService purchaseService;
    private final TourExecutionService tourExecutionService;

    public TourRpcController(TourService tourService, PurchaseService purchaseService,TourExecutionService tourExecutionService) {
        this.tourService = tourService;
        this.purchaseService = purchaseService;
        this.tourExecutionService = tourExecutionService;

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

    @Override
    public void addToCart(AddToCartRequest request, StreamObserver<ShoppingCartResponse> responseObserver) {
        try {
            Long touristId = Long.valueOf(request.getTouristId());
            ShoppingCart cart = purchaseService.addToCart(touristId, request.getTourId());

            responseObserver.onNext(toShoppingCartResponse(cart));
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
    public void checkout(CheckoutRequest request, StreamObserver<CheckoutResponse> responseObserver) {
        try {
            Long touristId = Long.valueOf(request.getTouristId());
            CheckoutResponseDto checkoutResponse = purchaseService.checkout(touristId);

            CheckoutResponse.Builder responseBuilder = CheckoutResponse.newBuilder()
                    .setCart(toShoppingCartResponse(checkoutResponse.getCart()));

            for (TourPurchaseToken token : checkoutResponse.getTokens()) {
                responseBuilder.addTokens(
                        TourPurchaseTokenResponse.newBuilder()
                                .setId(token.getId())
                                .setTouristId(String.valueOf(token.getTouristId()))
                                .setTourId(token.getTourId())
                                .setTourName(token.getTourName())
                                .setPurchasedAt(token.getPurchasedAt() != null ? token.getPurchasedAt().toString() : "")
                                .build()
                );
            }

            responseObserver.onNext(responseBuilder.build());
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

    private ShoppingCartResponse toShoppingCartResponse(ShoppingCart cart) {
        ShoppingCartResponse.Builder builder = ShoppingCartResponse.newBuilder()
                .setId(cart.getId() != null ? cart.getId() : "")
                .setTouristId(String.valueOf(cart.getTouristId()))
                .setTotalPrice(cart.getTotalPrice())
                .setUpdatedAt(cart.getUpdatedAt() != null ? cart.getUpdatedAt().toString() : "");

        for (OrderItem item : cart.getItems()) {
            builder.addItems(
                    OrderItemResponse.newBuilder()
                            .setTourId(item.getTourId())
                            .setTourName(item.getTourName())
                            .setPrice(item.getPrice())
                            .build()
            );
        }

        return builder.build();
    }


    @Override
    public void startTourExecution(
            StartTourExecutionRequest request,
            StreamObserver<TourExecutionResponse> responseObserver
    ) {
        try {
            TourExecution execution = tourExecutionService.startTour(
                    Long.valueOf(request.getTouristId()),
                    request.getTourId(),
                    request.getLatitude(),
                    request.getLongitude()
            );

            TourExecutionResponse response = TourExecutionResponse.newBuilder()
                    .setId(execution.getId())
                    .setTouristId(String.valueOf(execution.getTouristId()))
                    .setTourId(execution.getTourId())
                    .setStatus(execution.getStatus().name())
                    .setStartedAt(execution.getStartedAt() != null ? execution.getStartedAt().toString() : "")
                    .setLastActivityAt(execution.getLastActivityAt() != null ? execution.getLastActivityAt().toString() : "")
                    .build();

            responseObserver.onNext(response);
            responseObserver.onCompleted();

        } catch (Exception e) {
            responseObserver.onError(
                    io.grpc.Status.INVALID_ARGUMENT
                            .withDescription(e.getMessage())
                            .asRuntimeException()
            );
        }
    }

    @Override
    public void checkKeyPointReached(
            CheckKeyPointReachedRequest request,
            StreamObserver<CheckKeyPointReachedResponse> responseObserver
    ) {
        try {
            TourExecutionService.CheckResult result = tourExecutionService.checkKeyPointReached(
                    request.getExecutionId(),
                    request.getLatitude(),
                    request.getLongitude()
            );

            CheckKeyPointReachedResponse.Builder response = CheckKeyPointReachedResponse.newBuilder()
                    .setExecutionId(result.getExecution().getId())
                    .setReached(result.isReached())
                    .setLastActivityAt(
                            result.getExecution().getLastActivityAt() != null
                                    ? result.getExecution().getLastActivityAt().toString()
                                    : ""
                    );

            if (result.getKeyPoint() != null) {
                response.setKeyPointId(result.getKeyPoint().getId());
                response.setKeyPointName(result.getKeyPoint().getName());
                response.setReachedAt(java.time.Instant.now().toString());
            }

            responseObserver.onNext(response.build());
            responseObserver.onCompleted();

        } catch (Exception e) {
            responseObserver.onError(
                    io.grpc.Status.INVALID_ARGUMENT
                            .withDescription(e.getMessage())
                            .asRuntimeException()
            );
        }
    }



}