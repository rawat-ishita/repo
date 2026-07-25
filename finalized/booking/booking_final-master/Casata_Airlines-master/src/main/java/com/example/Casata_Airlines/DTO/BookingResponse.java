package com.example.Casata_Airlines.DTO;

import com.example.Casata_Airlines.Enum.BookingStatus;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class BookingResponse {
    private Long bookingId;
    private String bookingRefernce;
    private Long userId;
    private String userEmail;
    private Long flightId;
    private String flightNumber;
    private List<String> seatNumbers;
    private BookingStatus bookingStatus;
}
