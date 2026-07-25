# Casata Airlines — Frontend

React (Create React App) frontend for the Casata Airlines booking system, talking directly to your five Spring Boot services (no API gateway exists yet, so this hits each one on its own port).

## Setup

```bash
npm install
cp .env.example .env.local   # adjust ports if any of yours differ
npm start
```

Runs on `http://localhost:3000` by default — which matters, because that's the exact `frontend.origin` value your backend services are configured to allow via CORS. If you run this on a different port, update `frontend.origin` in **every** backend service's `application.properties` to match, and restart them.

## Before you can actually book anything

1. All five backend services need to be running (`backendAuth` :8080, `FlightSearch` :8098, `Casata_Airlines` (booking) :8099, `AdditionalService` :8000, `TicketSer` :8084).
2. At least one flight needs to exist in FlightSearch's database, and **seats need to exist for that flight in the booking service's database** — there's still no API to create seats, so this requires a direct SQL insert into the `seats` table (see the backend conversation history for the exact `INSERT` statement). Without seats, `Booking`'s seat picker will just show "No seats are available."

## Architecture notes / assumptions baked into this frontend

**One booking = one seat = one passenger.** Your `Casata_Airlines` `Booking` entity is `@OneToOne` with `Seat` — there's no way to represent "one booking, multiple passengers" in the current backend. So when someone books for N passengers, the `Booking` page makes **N separate `POST /api/bookings` calls** (one per passenger/seat), then N separate add-ons submissions, then N separate ticket-generation calls. The Confirmation page displays these as a list of tickets under one flight, not as sub-rows of a single PNR. If you want a true "one PNR, multiple passengers" model, that requires a backend change first.

**Add-on and fare pricing is invented client-side.** `components/BookingSummary/BookingSummary.js` has an `ADDON_PRICES` constant with made-up prices for extra legroom, lounge access, etc. Your backend has no pricing fields on `AdditionalService` at all — it only stores booleans and amounts (e.g. "is extra baggage requested" and "how many kg"), never a price. If you want the total shown to be real, backend work is needed to add and return pricing.

**Seat selection is a flat grid, not a cabin map.** `SeatController` (the endpoint I added to the booking service earlier) returns a flat list of seat numbers per flight with no row/column/aisle data, so `SeatPicker` renders a grid of buttons rather than a realistic airplane layout.

**Rollback on partial failure.** If a multi-passenger booking fails partway through (say, passenger 2's ticket generation fails after passenger 1's booking succeeded), the frontend calls `cancelBooking` on everything already created in that run, so nobody is left holding a seat they were never shown a confirmation for. It does not retry automatically — the user sees the error and has to search again.

**Add-ons failing doesn't fail the whole booking.** If `POST /services` fails for a passenger (e.g. `AdditionalService` is down), the booking and ticket still go through — the add-ons are just silently skipped for that passenger (logged to the console). This mirrors how your backend itself already treats `AdditionalService` as a "nice to have" elsewhere (its Feign fallback returns `null` rather than blocking ticket/PDF generation).

## Folder structure

```
src/
├── api/axios.js          # one Axios instance per backend service, JWT interceptor, 401 handling
├── components/           # Navbar, Footer, FlightCard, FlightSearch, PassengerForm,
│                          # BookingSummary, LoginModal, Loader, ProtectedRoute, SeatPicker
├── pages/                 # Home, Login, Register, SearchResults, Booking, Confirmation, Profile
├── context/AuthContext.js # JWT storage, current user, login/register/logout
├── services/              # authService, flightService, bookingService, addonsService, ticketService
├── hooks/, utils/, assets/ # empty for now - add as the app grows
├── App.js                 # routing
└── index.js
```

## Design direction

Departure-board aesthetic: deep navy background, amber accent, monospace flight codes/times/PNRs (IBM Plex Mono), display type in Sora. The one recurring signature motif is a split-flap "flip-in" animation, used for flight result rows loading and for the PNR reveal on the confirmation page — deliberately not scattered elsewhere.

## Known gaps (not fixed here — frontend can't fix a missing backend endpoint)

- No seat-creation UI (no backend endpoint exists yet)
- No payment step (your backend has no payment service - bookings go straight to `CONFIRMED`)
- `getAllTicketsByUserId` on the backend doesn't verify the `userId` in the URL belongs to the caller (flagged in the earlier backend review) - not something the frontend can fix, since it's a backend authorization gap
