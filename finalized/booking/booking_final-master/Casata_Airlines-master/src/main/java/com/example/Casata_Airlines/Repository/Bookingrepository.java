package com.example.Casata_Airlines.Repository;

import com.example.Casata_Airlines.Entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface Bookingrepository extends JpaRepository<Booking, Long> {

    // Used so a user can list only their own bookings instead of every
    // booking in the system (see BookingController.getMyBookings).
    List<Booking> findByUserEmail(String userEmail);
}
