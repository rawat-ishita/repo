package com.example.Casata_Airlines.Controller;

import com.example.Casata_Airlines.Entity.Seat;
import com.example.Casata_Airlines.Repository.SeatRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;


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
