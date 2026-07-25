package com.example.Casata_Airlines.DTO;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BookingRequest {

    // Deliberately no userId here: the booking's owner is always taken from
    // the authenticated JWT (SecurityContextHolder), never from client input.
    // A client-supplied userId would just be a spoofable field.

    @NotNull(message = "flightId is required")
    private Long flightId;

    @NotNull(message = "seatId is required")
    private Long seatId;
}
