package com.example.Casata_Airlines.Controller;

import com.example.Casata_Airlines.DTO.BookingRequest;
import com.example.Casata_Airlines.DTO.BookingResponse;
import com.example.Casata_Airlines.Service.BookingService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// CORS is configured once, centrally, in SecurityConfig.corsConfigurationSource().
// Do not add a second @CrossOrigin here - two disagreeing CORS declarations
// (one on this controller, one in SecurityConfig) was the exact bug that used
// to block the frontend depending on which port it ran on.
@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(
            BookingService bookingService) {

        this.bookingService = bookingService;
    }

    @PostMapping
    public BookingResponse createBooking(
            @Valid @RequestBody BookingRequest request,
            @RequestHeader("Authorization") String authorizationHeader) {

        return bookingService.createBooking(request, authorizationHeader);
    }

    // Ownership-checked: a caller can only fetch their own booking.
    @GetMapping("/{id}")
    public BookingResponse getBookingById(
            @PathVariable Long id,
            Authentication authentication) {

        return bookingService.getBookingByIdForUser(id, authentication.getName());
    }

    // Scoped to the caller's own bookings only - replaces the old
    // unscoped getAllBookings() which returned every booking in the system.
    @GetMapping("/my")
    public List<BookingResponse> getMyBookings(
            Authentication authentication) {

        return bookingService.getBookingsForUser(authentication.getName());
    }

    // Cancels (status -> CANCELLED, seat released, flight seat count
    // restored) instead of hard-deleting the row.
    @PatchMapping("/{id}/cancel")
    public String cancelBooking(
            @PathVariable Long id,
            Authentication authentication,
            @RequestHeader("Authorization") String authorizationHeader) {

        bookingService.cancelBooking(id, authentication.getName(), authorizationHeader);

        return "Booking cancelled successfully";
    }
}
