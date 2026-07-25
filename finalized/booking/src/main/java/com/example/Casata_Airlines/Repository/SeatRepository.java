package com.example.Casata_Airlines.Repository;

import com.example.Casata_Airlines.Entity.Seat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Long> {

    List<Seat> findByBookedFalse();

    // Used by the new SeatController to list available seats for a
    // specific flight (seats are scoped per-flight, not global).
    List<Seat> findByFlightIdAndBookedFalse(Long flightId);

    List<Seat> findByFlightId(Long flightId);
}
