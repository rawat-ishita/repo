import React, { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { downloadTicketPdf } from "../../services/ticketService";
import "./Confirmation.css";

export default function Confirmation() {
  const location = useLocation();
  const { flight, tickets } = location.state || {};
  const [downloadingFor, setDownloadingFor] = useState(null);
  const [downloadError, setDownloadError] = useState("");

  if (!flight || !tickets) {
    // Someone landed here directly (refresh, bookmark) with no booking in
    // memory - there's nowhere useful to reconstruct that from, so send
    // them back rather than showing a broken page.
    return <Navigate to="/" replace />;
  }

  async function handleDownload(ticketNumber) {
    setDownloadError("");
    setDownloadingFor(ticketNumber);
    try {
      await downloadTicketPdf(ticketNumber);
    } catch (err) {
      setDownloadError("Couldn't download that boarding pass. Try again in a moment.");
    } finally {
      setDownloadingFor(null);
    }
  }

  return (
    <div className="container confirmation-page">
      <div className="confirmation-hero">
        <span className="badge badge-success">Booking confirmed</span>
        <h2>You're all set to fly.</h2>
        <p className="confirmation-sub">
          {flight.source} → {flight.destination} · {flight.flightDate}
        </p>
      </div>

      {tickets.map((ticket) => (
        <div key={ticket.pnr} className="panel confirmation-ticket">
          <div className="confirmation-ticket-top">
            <div>
              <div className="confirmation-label">PNR</div>
              <div className="mono flap confirmation-pnr">{ticket.pnr}</div>
            </div>
            <span className="badge badge-success">{ticket.status}</span>
          </div>

          <div className="confirmation-grid">
            <div>
              <div className="confirmation-label">Flight</div>
              <div className="mono">{ticket.flightNumber}</div>
            </div>
            <div>
              <div className="confirmation-label">Route</div>
              <div>
                {ticket.origin} → {ticket.destination}
              </div>
            </div>
            <div>
              <div className="confirmation-label">Departure</div>
              <div>{new Date(ticket.departureTime).toLocaleString()}</div>
            </div>
          </div>

          <div className="confirmation-passengers">
            {ticket.passengers.map((p) => (
              <div key={p.ticketNumber} className="confirmation-passenger-row">
                <div>
                  <strong>{p.passengerName}</strong>
                  <div className="confirmation-label">
                    Seat {p.seatNumber} ({p.seatClass}) · Ticket {p.ticketNumber}
                  </div>
                </div>
                <button
                  className="btn btn-ghost no-print"
                  onClick={() => handleDownload(p.ticketNumber)}
                  disabled={downloadingFor === p.ticketNumber}
                >
                  {downloadingFor === p.ticketNumber ? "Preparing…" : "Download ticket"}
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}

      {downloadError && <p className="field-error">{downloadError}</p>}

      <div className="confirmation-actions no-print">
        <Link to="/profile" className="btn btn-ghost">
          View my bookings
        </Link>
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
      </div>
    </div>
  );
}
