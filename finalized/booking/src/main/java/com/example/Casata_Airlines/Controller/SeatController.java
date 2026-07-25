package com.example.Casata_Airlines.Controller;

import com.example.Casata_Airlines.Entity.Seat;
import com.example.Casata_Airlines.Repository.SeatRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// This endpoint did not exist before - there was no way for a client to
// discover which seats are available on a given flight before submitting
// BookingRequest.seatId.
@RestController
@RequestMapping("/api/flights/{flightId}/seats")
public class SeatController {

    private final SeatRepository seatRepository;

    public SeatController(SeatRepository seatRepository) {
        this.seatRepository = seatRepository;
    }

    @GetMapping
    public List<Seat> getAvailableSeats(@PathVariable Long flightId) {
        return seatRepository.findByFlightIdAndBookedFalse(flightId);
    }

    @GetMapping("/all")
    public List<Seat> getAllSeatsForFlight(@PathVariable Long flightId) {
        return seatRepository.findByFlightId(flightId);
    }
}
