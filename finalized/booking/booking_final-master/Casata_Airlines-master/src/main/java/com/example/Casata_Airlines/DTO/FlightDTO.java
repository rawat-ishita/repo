package com.example.Casata_Airlines.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Mirrors FlightSearch's FlightResponse contract (GET /api/flights/{id}).
 * This is the shape Casata_Airlines receives back over Feign; it is not an
 * entity, since Casata_Airlines no longer owns flight data.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class FlightDTO {

    private Long id;

    private String flightNumber;

    private String airline;

    private String source;

    private String destination;

    private LocalDate flightDate;

    private LocalTime departureTime;

    private LocalTime arrivalTime;

    private Double price;

    private String travelClass;

    private Integer duration;

    private Boolean refundable;

    private Integer availableSeats;
}
