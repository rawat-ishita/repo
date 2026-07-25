import React from "react";
import "./BookingSummary.css";

const BASE_TAX_RATE = 0.08;
const ADDON_PRICES = {
  windowSeat: 0,
  extraLegroom: 600,
  priorityBoarding: 400,
  loungeAccess: 1200,
  travelInsurance: 350,
  wheelchairAssistance: 0,
  extraBaggagePerKg: 150,
};

export function calculateFare(flight, passengers) {
  const baseFare = Number(flight.price) * passengers.length;
  let addonsCost = 0;

  passengers.forEach((p) => {
    Object.entries(ADDON_PRICES).forEach(([key, price]) => {
      if (key === "extraBaggagePerKg") return;
      if (p.addons[key]) addonsCost += price;
    });
    const kg = Number(p.addons.extraBaggageKg || 0);
    addonsCost += kg * ADDON_PRICES.extraBaggagePerKg;
  });

  const taxes = Math.round(baseFare * BASE_TAX_RATE);
  const total = baseFare + taxes + addonsCost;

  return { baseFare, taxes, addonsCost, total };
}

export default function BookingSummary({ flight, passengers, onEdit, onConfirm, submitting }) {
  const { baseFare, taxes, addonsCost, total } = calculateFare(flight, passengers);

  return (
    <div className="booking-summary">
      <div className="panel booking-summary-section">
        <h3>Flight</h3>
        <div className="booking-summary-flight">
          <div>
            <div className="mono booking-summary-code">{flight.flightNumber}</div>
            <div className="booking-summary-muted">{flight.airline}</div>
          </div>
          <div className="booking-summary-route">
            <span className="mono">{flight.source}</span>
            <span>→</span>
            <span className="mono">{flight.destination}</span>
          </div>
          <div className="booking-summary-muted">
            {flight.flightDate} · {flight.departureTime?.slice(0, 5)} – {flight.arrivalTime?.slice(0, 5)}
          </div>
        </div>
      </div>

      <div className="panel booking-summary-section">
        <h3>Passengers</h3>
        {passengers.map((p, i) => (
          <div key={i} className="booking-summary-passenger">
            <div className="booking-summary-passenger-head">
              <strong>
                {p.firstName} {p.lastName}
              </strong>
              <span className="mono">Seat {p.seatNumber}</span>
            </div>
            <div className="booking-summary-muted">
              {p.age} yrs · {p.gender} · {p.addons.mealPreference}
            </div>
            <div className="booking-summary-addons">
              {addonLabels(p.addons).map((label) => (
                <span key={label} className="badge badge-neutral">
                  {label}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="panel booking-summary-section">
        <h3>Fare</h3>
        <div className="booking-summary-fare-row">
          <span>Base fare ({passengers.length} × ₹{Number(flight.price).toLocaleString("en-IN")})</span>
          <span className="mono">₹{baseFare.toLocaleString("en-IN")}</span>
        </div>
        <div className="booking-summary-fare-row">
          <span>Taxes &amp; fees</span>
          <span className="mono">₹{taxes.toLocaleString("en-IN")}</span>
        </div>
        <div className="booking-summary-fare-row">
          <span>Additional services</span>
          <span className="mono">₹{addonsCost.toLocaleString("en-IN")}</span>
        </div>
        <div className="booking-summary-fare-row booking-summary-total">
          <span>Total</span>
          <span className="mono">₹{total.toLocaleString("en-IN")}</span>
        </div>
      </div>

      <div className="booking-summary-actions">
        <button className="btn btn-ghost" onClick={onEdit} disabled={submitting}>
          Edit booking
        </button>
        <button className="btn btn-primary" onClick={onConfirm} disabled={submitting}>
          {submitting ? "Confirming…" : "Confirm booking"}
        </button>
      </div>
    </div>
  );
}

function addonLabels(addons) {
  const labels = [];
  if (addons.windowSeat) labels.push("Window seat");
  if (addons.extraLegroom) labels.push("Extra legroom");
  if (addons.priorityBoarding) labels.push("Priority boarding");
  if (addons.loungeAccess) labels.push("Lounge access");
  if (addons.travelInsurance) labels.push("Travel insurance");
  if (addons.wheelchairAssistance) labels.push("Wheelchair assistance");
  if (Number(addons.extraBaggageKg) > 0) labels.push(`+${addons.extraBaggageKg}kg baggage`);
  return labels.length ? labels : ["No add-ons"];
}
