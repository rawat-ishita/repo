package com.example.Casata_Airlines.DTO;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class BookingRequest {

    @NotNull(message = "flightId is required")
    private Long flightId;

    // One booking can now cover multiple seats (a group booking under one
    // PNR). A single-passenger booking is just a list with one seatId.
    @NotEmpty(message = "At least one seatId is required")
    private List<Long> seatIds;
}
