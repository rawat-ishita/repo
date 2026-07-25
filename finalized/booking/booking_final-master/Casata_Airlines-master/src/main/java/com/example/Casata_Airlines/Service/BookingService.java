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

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        UserDTO userDTO = authClient.getUserByEmail(email);

        FlightDTO flight = fetchFlight(request.getFlightId());

        List<Seat> seats = seatRepository.findAllById(request.getSeatIds());

        if (seats.size() != request.getSeatIds().size()) {
            throw new SeatNotFoundException("One or more seats could not be found");
        }

        for (Seat seat : seats) {
            if (!seat.getFlightId().equals(flight.getId())) {
                throw new SeatNotFoundException(
                        "Seat " + seat.getSeatNumber() + " does not belong to the selected flight");
            }
            if (seat.isBooked()) {
                throw new SeatAlreadyBookedException(
                        "Seat " + seat.getSeatNumber() + " is already booked");
            }
        }

        long distinctSeatCount = seats.stream().map(Seat::getId).distinct().count();
        if (distinctSeatCount != seats.size()) {
            throw new SeatAlreadyBookedException("Duplicate seatId in the same booking request");
        }

        int seatCount = seats.size();

        if (flight.getAvailableSeats() == null || flight.getAvailableSeats() < seatCount) {
            throw new RuntimeException(
                    "Only " + (flight.getAvailableSeats() == null ? 0 : flight.getAvailableSeats())
                            + " seat(s) available, but " + seatCount + " were requested");
        }
        decrementFlightSeats(flight.getId(), seatCount, authorizationHeader);

        try {
            Booking booking = Booking.builder()
                    .userId(userDTO.getId())
                    .userEmail(userDTO.getEmail())
                    .flightId(flight.getId())
                    .flightNumber(flight.getFlightNumber())
                    .bookingStatus(BookingStatus.CONFIRMED)
                    .bookingTime(LocalDateTime.now())
                    .bookingRefernce("CASA" + System.currentTimeMillis())
                    .build();

            Booking savedBooking = bookingRepository.save(booking);

            for (Seat seat : seats) {
                seat.setBooked(true);
                seat.setBooking(savedBooking);
            }
            seatRepository.saveAll(seats);

            return bookingMapper.toResponse(savedBooking);

        } catch (RuntimeException ex) {
            incrementFlightSeats(flight.getId(), seatCount, authorizationHeader);
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingByIdForUser(Long id, String requesterEmail) {

        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with id : " + id));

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

        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found with id : " + id));

        assertOwnedBy(booking, requesterEmail);

        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new IllegalStateException("Booking is already cancelled");
        }

        List<Seat> seats = booking.getSeats();
        for (Seat seat : seats) {
            seat.setBooked(false);
            seat.setBooking(null);
        }
        seatRepository.saveAll(seats);

        incrementFlightSeats(booking.getFlightId(), seats.size(), authorizationHeader);

        booking.setBookingStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);
    }

    private void assertOwnedBy(Booking booking, String requesterEmail) {
        if (!booking.getUserEmail().equalsIgnoreCase(requesterEmail)) {
            throw new AccessDeniedBookingException("You do not have access to this booking");
        }
    }

    private FlightDTO fetchFlight(Long flightId) {
        try {
            return flightClient.getFlightById(flightId);
        } catch (FeignException.NotFound ex) {
            throw new FlightNotFoundException("Flight not found with id: " + flightId);
        }
    }

    private void decrementFlightSeats(Long flightId, int count, String authorizationHeader) {
        try {
            flightClient.adjustSeats(flightId, -count, authorizationHeader);
        } catch (FeignException.NotFound ex) {
            throw new FlightNotFoundException("Flight not found with id: " + flightId);
        } catch (FeignException.BadRequest ex) {
            throw new RuntimeException("No seats available");
        }
    }

    private void incrementFlightSeats(Long flightId, int count, String authorizationHeader) {
        try {
            flightClient.adjustSeats(flightId, count, authorizationHeader);
        } catch (FeignException.NotFound ex) {
            throw new FlightNotFoundException("Flight not found with id: " + flightId);
        }
    }
}
