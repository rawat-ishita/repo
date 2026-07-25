package com.example.Casata_Airlines.Entity;

import com.example.Casata_Airlines.Enum.BookingStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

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

    // backendAuth is the single source of truth for identity. We no longer
    // keep a locally duplicated User entity/table (see UserController /
    // UserRepository / UserService removal) - we just store the id and
    // email backendAuth gave us for this booking.
    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "user_email", nullable = false)
    private String userEmail;

    // FlightSearch is the single source of truth for flight data, so we
    // store just enough to reference and display the flight, rather than a
    // JPA relation to a locally-owned Flight entity.
    @Column(name = "flight_id", nullable = false)
    private Long flightId;

    @Column(name = "flight_number", nullable = false)
    private String flightNumber;

    @OneToOne
    @JoinColumn(name = "seat_id")
    private Seat seat;
}
