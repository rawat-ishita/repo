import { flightsApi, bookingsApi } from "../api/axios";

export async function searchFlights({ source, destination, flightDate, airline, travelClass, maxPrice, nonstopOnly }) {
  const { data } = await flightsApi.post("/api/flights/search", {
    source,
    destination,
    flightDate: flightDate || null,
    airline: airline || null,
    travelClass: travelClass || null,
    maxPrice: maxPrice || null,
    nonstopOnly: nonstopOnly || null,
  });
  return data;
}

export async function getFlightById(flightId) {
  const { data } = await flightsApi.get(`/api/flights/${flightId}`);
  return data;
}

export async function getAllFlights() {
  const { data } = await flightsApi.get("/api/flights");
  return data;
}

// Seats live on the booking service (Casata_Airlines), scoped per flight -
// see SeatController. There is currently no endpoint to CREATE seats; they
// have to exist in the booking service's database already for a flight to
// be bookable.
export async function getAvailableSeatsForFlight(flightId) {
  const { data } = await bookingsApi.get(`/api/flights/${flightId}/seats`);
  return data;
}
