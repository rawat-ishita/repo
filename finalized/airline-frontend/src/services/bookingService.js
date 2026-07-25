import { bookingsApi } from "../api/axios";

// A booking can now cover a group of seats under one bookingId/PNR (see
// the multi-seat booking change) - seatIds is a list, one per passenger.
export async function createBooking({ flightId, seatIds }) {
  const { data } = await bookingsApi.post("/api/bookings", { flightId, seatIds });
  return data; // { bookingId, seatNumbers: [...], ... }
}

export async function getMyBookings() {
  const { data } = await bookingsApi.get("/api/bookings/my");
  return data;
}

export async function getBookingById(bookingId) {
  const { data } = await bookingsApi.get(`/api/bookings/${bookingId}`);
  return data;
}

export async function cancelBooking(bookingId) {
  const { data } = await bookingsApi.patch(`/api/bookings/${bookingId}/cancel`);
  return data;
}
