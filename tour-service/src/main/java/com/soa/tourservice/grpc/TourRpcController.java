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

@GrpcService
public class TourRpcController extends TourRpcServiceGrpc.TourRpcServiceImplBase {

    private final TourService tourService;
    private final PurchaseService purchaseService;

    public TourRpcController(TourService tourService, PurchaseService purchaseService) {
        this.tourService = tourService;
        this.purchaseService = purchaseService;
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


}