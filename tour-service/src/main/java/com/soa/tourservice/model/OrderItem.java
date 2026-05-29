package com.soa.tourservice.model;

public class OrderItem {

    private String tourId;
    private String tourName;
    private double price;

    public OrderItem() {
    }

    public OrderItem(String tourId, String tourName, double price) {
        this.tourId = tourId;
        this.tourName = tourName;
        this.price = price;
    }

    public String getTourId() {
        return tourId;
    }

    public void setTourId(String tourId) {
        this.tourId = tourId;
    }

    public String getTourName() {
        return tourName;
    }

    public void setTourName(String tourName) {
        this.tourName = tourName;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(double price) {
        this.price = price;
    }
}