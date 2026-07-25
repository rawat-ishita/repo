package com.example.Casata_Airlines.Client;

import com.example.Casata_Airlines.DTO.FlightDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "flight-search", url = "${flightsearch.service.url}")
public interface FlightClient {

    @GetMapping("/api/flights/{id}")
    FlightDTO getFlightById(@PathVariable("id") Long id);

    @PutMapping("/api/flights/{id}/seats")
    FlightDTO adjustSeats(
            @PathVariable("id") Long id,
            @RequestParam("delta") int delta,
            @RequestHeader("Authorization") String authorizationHeader);
}