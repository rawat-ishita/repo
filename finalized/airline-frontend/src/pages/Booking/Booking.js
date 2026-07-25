import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import PassengerForm from "../../components/PassengerForm/PassengerForm";
import BookingSummary from "../../components/BookingSummary/BookingSummary";
import Loader from "../../components/Loader/Loader";
import { getFlightById, getAvailableSeatsForFlight } from "../../services/flightService";
import { createBooking, cancelBooking } from "../../services/bookingService";
import { submitAddons } from "../../services/addonsService";
import { generateTicketFromBooking } from "../../services/ticketService";
import { extractErrorMessage } from "../../api/axios";
import "./Booking.css";

function emptyPassenger() {
  return {
    firstName: "",
    lastName: "",
    gender: "",
    age: "",
    dob: "",
    nationality: "",
    passportNumber: "",
    email: "",
    phone: "",
    seatId: null,
    seatNumber: "",
    addons: {
      windowSeat: false,
      extraLegroom: false,
      priorityBoarding: false,
      loungeAccess: false,
      travelInsurance: false,
      wheelchairAssistance: false,
      mealPreference: "No Meal",
      extraBaggageKg: 0,
    },
  };
}

export default function Booking() {
  const { flightId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const passengerCount = Number(searchParams.get("passengers")) || 1;

  const [flight, setFlight] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [step, setStep] = useState("details"); // details | summary
  const [passengers, setPassengers] = useState(() =>
    Array.from({ length: passengerCount }, () => emptyPassenger())
  );
  const [fieldErrors, setFieldErrors] = useState([]);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitProgress, setSubmitProgress] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError("");
      try {
        const [flightData, seatData] = await Promise.all([
          getFlightById(flightId),
          getAvailableSeatsForFlight(flightId),
        ]);
        if (cancelled) return;
        setFlight(flightData);
        setSeats(seatData);
      } catch (err) {
        if (!cancelled) setLoadError(extractErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [flightId]);

  const selectedSeatIds = useMemo(() => passengers.map((p) => p.seatId).filter(Boolean), [passengers]);

  function updatePassenger(index, updated) {
    setPassengers((prev) => prev.map((p, i) => (i === index ? updated : p)));
  }

  function validate() {
    const errors = passengers.map((p) => {
      const e = {};
      if (!p.firstName.trim()) e.firstName = "Required";
      if (!p.lastName.trim()) e.lastName = "Required";
      if (!p.gender) e.gender = "Required";
      if (!p.age || Number(p.age) <= 0) e.age = "Required";
      if (!p.seatId) e.seatId = "Choose a seat for this passenger";
      return e;
    });
    setFieldErrors(errors);
    return errors.every((e) => Object.keys(e).length === 0);
  }

  function handleContinue() {
    if (validate()) {
      setStep("summary");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // One booking now covers the whole group of passengers/seats under a
  // single bookingId/PNR. The sequence is: one createBooking call for all
  // seats -> per-passenger add-ons (each keyed by bookingId + their own
  // seatNumber, so they don't collide) -> one generateTicketFromBooking
  // call with the full passenger list, which produces ONE ticket/PNR with
  // one TicketPassenger row per passenger.
  async function handleConfirm() {
    setSubmitError("");
    setSubmitting(true);
    let bookingId = null;

    try {
      setSubmitProgress("Reserving seats…");
      const booking = await createBooking({
        flightId: Number(flightId),
        seatIds: passengers.map((p) => p.seatId),
      });
      bookingId = booking.bookingId;

      setSubmitProgress("Saving passenger add-ons…");
      for (const p of passengers) {
        try {
          await submitAddons(bookingId, p.seatNumber, {
            mealType:
              p.addons.mealPreference && p.addons.mealPreference !== "No Meal"
                ? { mealType: p.addons.mealPreference, meals: [] }
                : null,
            drinks: null,
            extraBaggage:
              Number(p.addons.extraBaggageKg) > 0
                ? { extraSpace: true, amount: Number(p.addons.extraBaggageKg) }
                : { extraSpace: false, amount: 0 },
            travelInsurance: p.addons.travelInsurance,
            specialAids: p.addons.wheelchairAssistance
              ? { aid_req: true, aid_type: "Wheelchair", description: "Wheelchair assistance requested" }
              : { aid_req: false, aid_type: "", description: "" },
            loungeAccess: p.addons.loungeAccess,
            priorityBoarding: p.addons.priorityBoarding,
          });
        } catch (addonErr) {
          // Add-ons are a nice-to-have on top of a confirmed seat - don't
          // fail the whole booking over one passenger's add-ons call.
          console.warn("Add-ons failed for", p.firstName, addonErr);
        }
      }

      setSubmitProgress("Issuing your ticket…");
      const ticket = await generateTicketFromBooking(
        bookingId,
        passengers.map((p) => ({
          name: `${p.firstName} ${p.lastName}`,
          age: Number(p.age),
          gender: p.gender,
          seatNumber: p.seatNumber,
          seatClass: flight.travelClass || "ECONOMY",
          mealPreference: p.addons.mealPreference,
          extraBaggage: Number(p.addons.extraBaggageKg) > 0 ? `${p.addons.extraBaggageKg}kg` : null,
        }))
      );

      navigate("/booking/confirmation", { state: { flight, tickets: [ticket] } });
    } catch (err) {
      setSubmitError(extractErrorMessage(err));
      // Only one booking was ever created this run now - roll back that
      // one if anything downstream (add-ons don't count - only ticket
      // generation failing gets us here) failed.
      if (bookingId) {
        try {
          await cancelBooking(bookingId);
        } catch (rollbackErr) {
          console.error("Failed to roll back booking", bookingId, rollbackErr);
        }
      }
    } finally {
      setSubmitting(false);
      setSubmitProgress("");
    }
  }

  if (loading) return <Loader label="Loading flight…" />;
  if (loadError) {
    return (
      <div className="container booking-error">
        <p className="field-error">{loadError}</p>
      </div>
    );
  }
  if (!flight) return null;

  return (
    <div className="container booking-page">
      <div className="booking-page-header">
        <span className="badge badge-neutral mono">{flight.flightNumber}</span>
        <h2>
          {flight.source} → {flight.destination}
        </h2>
        <p className="booking-page-sub">
          {flight.flightDate} · {passengers.length} passenger{passengers.length > 1 ? "s" : ""}
        </p>
      </div>

      {step === "details" && (
        <>
          {passengers.map((p, i) => (
            <PassengerForm
              key={i}
              index={i}
              passenger={p}
              onChange={(updated) => updatePassenger(i, updated)}
              seats={seats}
              otherSelectedSeatIds={selectedSeatIds.filter((id) => id !== p.seatId)}
              errors={fieldErrors[i] || {}}
            />
          ))}
          <div className="booking-page-actions">
            <button className="btn btn-primary" onClick={handleContinue}>
              Continue to summary
            </button>
          </div>
        </>
      )}

      {step === "summary" && (
        <>
          {submitError && <p className="field-error booking-submit-error">{submitError}</p>}
          {submitting && submitProgress && <p className="booking-progress">{submitProgress}</p>}
          <BookingSummary
            flight={flight}
            passengers={passengers}
            onEdit={() => setStep("details")}
            onConfirm={handleConfirm}
            submitting={submitting}
          />
        </>
      )}
    </div>
  );
}
