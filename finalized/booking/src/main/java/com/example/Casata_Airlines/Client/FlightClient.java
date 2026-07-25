package com.example.Casata_Airlines.Client;

import com.example.Casata_Airlines.DTO.FlightDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;

/**
 * Feign client for FlightSearch, which is now the single source of truth
 * for flight data. Casata_Airlines no longer stores flights locally.
 */
@FeignClient(name = "flight-search", url = "${flightsearch.service.url}")
public interface FlightClient {

    // FlightSearch leaves flight lookups public, so no auth header needed here.
    @GetMapping("/api/flights/{id}")
    FlightDTO getFlightById(@PathVariable("id") Long id);

    /**
     * Adjusts available seats on the given flight by delta.
     * Pass a negative delta when booking, a positive delta when cancelling.
     *
     * FlightSearch now requires authentication for this mutation, so the
     * caller's original bearer token must be forwarded through.
     */
    @PatchMapping("/api/flights/{id}/seats")
    FlightDTO adjustSeats(
            @PathVariable("id") Long id,
            @RequestParam("delta") int delta,
            @RequestHeader("Authorization") String authorizationHeader);
}
