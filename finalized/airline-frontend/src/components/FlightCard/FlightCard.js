import React from "react";
import "./FlightCard.css";

export default function FlightCard({ flight, onBookNow, index = 0 }) {
  return (
    <article className="flight-card panel" style={{ animationDelay: `${index * 60}ms` }}>
      <div className="flight-card-main">
        <div className="flight-card-airline">
          <div className="flight-card-code mono flap">{flight.flightNumber}</div>
          <div className="flight-card-airline-name">{flight.airline}</div>
        </div>

        <div className="flight-card-route">
          <div className="flight-card-time">
            <div className="mono flap">{formatTime(flight.departureTime)}</div>
            <div className="flight-card-city">{flight.source}</div>
          </div>
          <div className="flight-card-duration">
            <div className="flight-card-line" />
            <span>{formatDuration(flight.duration)}</span>
          </div>
          <div className="flight-card-time">
            <div className="mono flap">{formatTime(flight.arrivalTime)}</div>
            <div className="flight-card-city">{flight.destination}</div>
          </div>
        </div>

        <div className="flight-card-meta">
          <span className="badge badge-neutral">{flight.travelClass}</span>
          <span className={`badge ${flight.availableSeats > 0 ? "badge-success" : "badge-danger"}`}>
            {flight.availableSeats > 0 ? `${flight.availableSeats} seats left` : "Sold out"}
          </span>
        </div>
      </div>

      <div className="flight-card-side">
        <div className="flight-card-price mono">₹{Number(flight.price).toLocaleString("en-IN")}</div>
        <button
          className="btn btn-primary"
          disabled={!flight.availableSeats}
          onClick={() => onBookNow(flight)}
        >
          Book now
        </button>
      </div>
    </article>
  );
}

function formatTime(t) {
  if (!t) return "--:--";
  return t.slice(0, 5);
}

function formatDuration(minutes) {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}
