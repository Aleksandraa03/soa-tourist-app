package com.soa.tourservice.model;

public class TourDuration {
    private TransportType transportType;
    private int durationInMinutes;

    public TourDuration() {
    }

    public TourDuration(TransportType transportType, int durationInMinutes) {
        this.transportType = transportType;
        this.durationInMinutes = durationInMinutes;
    }

    public TransportType getTransportType() {
        return transportType;
    }

    public int getDurationInMinutes() {
        return durationInMinutes;
    }

    public void setTransportType(TransportType transportType) {
        this.transportType = transportType;
    }

    public void setDurationInMinutes(int durationInMinutes) {
        this.durationInMinutes = durationInMinutes;
    }
}