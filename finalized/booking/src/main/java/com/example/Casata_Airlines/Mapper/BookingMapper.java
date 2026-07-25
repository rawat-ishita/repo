package com.example.Casata_Airlines.Mapper;

import com.example.Casata_Airlines.DTO.BookingResponse;
import com.example.Casata_Airlines.Entity.Booking;
import org.springframework.stereotype.Component;

@Component
public class BookingMapper {

    public BookingResponse toResponse(
            Booking booking) {

        return BookingResponse.builder()
                .bookingId(booking.getBookingId())
                .bookingRefernce(
                        booking.getBookingRefernce())
                .userId(
                        booking.getUserId())
                .userEmail(
                        booking.getUserEmail())
                .flightId(
                        booking.getFlightId())
                .flightNumber(
                        booking.getFlightNumber())
                .seatNumber(
                        booking.getSeat()
                                .getSeatNumber())
                .bookingStatus(
                        booking.getBookingStatus())
                .build();
    }
}
