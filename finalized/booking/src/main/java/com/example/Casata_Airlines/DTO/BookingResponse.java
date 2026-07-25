package com.example.Casata_Airlines.DTO;

import com.example.Casata_Airlines.Enum.BookingStatus;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class BookingResponse {
    private Long bookingId;
    private String bookingRefernce;
    private Long userId;
    private String userEmail;
    private Long flightId;
    private String flightNumber;
    private String seatNumber;
    private BookingStatus bookingStatus;
}
