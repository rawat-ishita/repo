package com.example.Casata_Airlines.Entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "seats",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_flight_seat",
                columnNames = {"flight_id", "seat_number"}
        )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Seat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // References FlightSearch's Flight.id. Seats are only unique per-flight,
    // not globally, so the same seat number (e.g. "12A") can exist on many
    // different flights.
    @Column(name = "flight_id", nullable = false)
    private Long flightId;

    @Column(name = "seat_number", nullable = false)
    private String seatNumber;

    private boolean booked;

    // Optimistic locking: prevents two concurrent booking requests from both
    // reading booked=false and both writing booked=true for the same seat.
    @Version
    private Long version;
}
