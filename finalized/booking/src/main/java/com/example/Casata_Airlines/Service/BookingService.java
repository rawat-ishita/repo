package com.example.Casata_Airlines.Service;

import com.example.Casata_Airlines.Client.AuthClient;
import com.example.Casata_Airlines.DTO.UserDTO;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import com.example.Casata_Airlines.Client.FlightClient;
import com.example.Casata_Airlines.DTO.BookingRequest;
import com.example.Casata_Airlines.DTO.BookingResponse;
import com.example.Casata_Airlines.DTO.FlightDTO;
import com.example.Casata_Airlines.Entity.Booking;
import com.example.Casata_Airlines.Entity.Seat;
import com.example.Casata_Airlines.Enum.BookingStatus;
import com.example.Casata_Airlines.Exception.*;
import com.example.Casata_Airlines.Mapper.BookingMapper;
import com.example.Casata_Airlines.Repository.Bookingrepository;
import com.example.Casata_Airlines.Repository.SeatRepository;
import feign.FeignException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService {

    private final Bookingrepository bookingRepository;
    private final FlightClient flightClient;
    private final SeatRepository seatRepository;
    private final BookingMapper bookingMapper;
    private final AuthClient authClient;

    public BookingService(
            Bookingrepository bookingRepository,
            FlightClient flightClient,
            SeatRepository seatRepository,
            BookingMapper bookingMapper,
            AuthClient authClient) {

        this.bookingRepository = bookingRepository;
        this.flightClient = flightClient;
        this.seatRepository = seatRepository;
        this.bookingMapper = bookingMapper;
        this.authClient = authClient;
    }

    @Transactional
    public BookingResponse createBooking(BookingRequest request, String authorizationHeader) {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        // backendAuth is the single source of truth for identity. We no
        // longer look the user up again in a locally-duplicated users
        // table - that table doesn't get populated at registration and
        // was the reason every booking used to fail with
        // UserNotFoundException.
        UserDTO userDTO = authClient.getUserByEmail(email);

        FlightDTO flight = fetchFlight(request.getFlightId());

        Seat seat = seatRepository
                .findById(request.getSeatId())
                .orElseThrow(() ->
                        new SeatNotFoundException("Seat not found"));

        // Seats are scoped per-flight (see Seat.flightId). Without this
        // check, a seat "belonging" to one flight could be booked against
        // a completely different flight.
        if (!seat.getFlightId().equals(flight.getId())) {
            throw new SeatNotFoundException(
                    "Seat does not belong to the selected flight");
        }

        if (seat.isBooked()) {
            throw new SeatAlreadyBookedException(
                    "Seat is already booked");
        }

        if (flight.getAvailableSeats() == null
                || flight.getAvailableSeats() <= 0) {
            throw new RuntimeException(
                    "No seats available");
        }

        // Decrement seat count on FlightSearch first; if this fails we
        // never touch the seat or create the booking.
        decrementFlightSeats(flight.getId(), authorizationHeader);

        try {
            seat.setBooked(true);
            seatRepository.save(seat);

            Booking booking = Booking.builder()
                    .userId(userDTO.getId())
                    .userEmail(userDTO.getEmail())
                    .flightId(flight.getId())
                    .flightNumber(flight.getFlightNumber())
                    .seat(seat)
                    .bookingStatus(
                            BookingStatus.CONFIRMED)
                    .bookingTime(
                            LocalDateTime.now())
                    .bookingRefernce(
                            "CASA" + System.currentTimeMillis())
                    .build();

            Booking savedBooking =
                    bookingRepository.save(booking);

            return bookingMapper.toResponse(savedBooking);

        } catch (RuntimeException ex) {
            // The remote FlightSearch decrement already committed and is
            // outside this local @Transactional boundary, so if anything
            // below it fails we must explicitly give the seat back rather
            // than leave FlightSearch's seat count permanently short.
            incrementFlightSeats(flight.getId(), authorizationHeader);
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingByIdForUser(Long id, String requesterEmail) {

        Booking booking = bookingRepository
                .findById(id)
                .orElseThrow(() ->
                        new BookingNotFoundException(
                                "Booking not found with id : " + id));

        assertOwnedBy(booking, requesterEmail);

        return bookingMapper.toResponse(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getBookingsForUser(String requesterEmail) {

        return bookingRepository.findByUserEmail(requesterEmail)
                .stream()
                .map(bookingMapper::toResponse)
                .toList();
    }

    @Transactional
    public void cancelBooking(Long id, String requesterEmail, String authorizationHeader) {

        Booking booking = bookingRepository
                .findById(id)
                .orElseThrow(() ->
                        new BookingNotFoundException(
                                "Booking not found with id : " + id));

        assertOwnedBy(booking, requesterEmail);

        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new IllegalStateException(
                    "Booking is already cancelled");
        }

        Seat seat = booking.getSeat();
        seat.setBooked(false);
        seatRepository.save(seat);

        // Return the seat to FlightSearch's inventory.
        incrementFlightSeats(booking.getFlightId(), authorizationHeader);

        // Keep the row (audit trail, so TicketSer can still resolve
        // bookingId -> booking for tickets already issued) and transition
        // its status instead of hard-deleting it.
        booking.setBookingStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);
    }

    private void assertOwnedBy(Booking booking, String requesterEmail) {
        if (!booking.getUserEmail().equalsIgnoreCase(requesterEmail)) {
            throw new AccessDeniedBookingException(
                    "You do not have access to this booking");
        }
    }

    private FlightDTO fetchFlight(Long flightId) {

        try {
            return flightClient.getFlightById(flightId);
        } catch (FeignException.NotFound ex) {
            throw new FlightNotFoundException(
                    "Flight not found with id: " + flightId);
        }
    }

    private void decrementFlightSeats(Long flightId, String authorizationHeader) {

        try {
            flightClient.adjustSeats(flightId, -1, authorizationHeader);
        } catch (FeignException.NotFound ex) {
            throw new FlightNotFoundException(
                    "Flight not found with id: " + flightId);
        } catch (FeignException.BadRequest ex) {
            throw new RuntimeException(
                    "No seats available");
        }
    }

    private void incrementFlightSeats(Long flightId, String authorizationHeader) {

        try {
            flightClient.adjustSeats(flightId, 1, authorizationHeader);
        } catch (FeignException.NotFound ex) {
            throw new FlightNotFoundException(
                    "Flight not found with id: " + flightId);
        }
    }
}
