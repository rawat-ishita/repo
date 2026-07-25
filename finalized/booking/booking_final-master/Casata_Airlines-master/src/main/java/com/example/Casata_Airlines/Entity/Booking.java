package com.example.Casata_Airlines.Entity;

import com.example.Casata_Airlines.Enum.BookingStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "bookings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long bookingId;

    private String bookingRefernce;

    private LocalDateTime bookingTime;

    @Enumerated(EnumType.STRING)
    private BookingStatus bookingStatus;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "user_email", nullable = false)
    private String userEmail;

    @Column(name = "flight_id", nullable = false)
    private Long flightId;

    @Column(name = "flight_number", nullable = false)
    private String flightNumber;

    // One booking can now cover a group of seats (e.g. a family booking
    // together) instead of exactly one. Seat is the owning side of this
    // relationship (see Seat.booking), so mappedBy points there.
    @Builder.Default
    @OneToMany(mappedBy = "booking", fetch = FetchType.LAZY)
    private List<Seat> seats = new ArrayList<>();
}
