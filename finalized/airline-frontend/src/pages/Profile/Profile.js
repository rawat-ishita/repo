import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getMyBookings, cancelBooking } from "../../services/bookingService";
import { extractErrorMessage } from "../../api/axios";
import Loader from "../../components/Loader/Loader";
import "./Profile.css";

export default function Profile() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(bookingId) {
    setCancellingId(bookingId);
    try {
      await cancelBooking(bookingId);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div className="container profile-page">
      <h2>My bookings</h2>
      <p className="profile-email mono">{user?.email}</p>

      {loading && <Loader label="Loading your bookings…" />}
      {!loading && error && <p className="field-error">{error}</p>}

      {!loading && !error && bookings.length === 0 && (
        <div className="panel profile-empty">
          <p>No bookings yet. Once you book a flight, it'll show up here.</p>
        </div>
      )}

      <div className="profile-bookings">
        {bookings.map((b) => (
          <div key={b.bookingId} className="panel profile-booking-row">
            <div>
              <div className="mono profile-booking-ref">{b.bookingRefernce}</div>
              <div className="profile-booking-meta">
                Flight {b.flightNumber} · Seat {b.seatNumber}
              </div>
            </div>
            <span
              className={`badge ${
                b.bookingStatus === "CONFIRMED"
                  ? "badge-success"
                  : b.bookingStatus === "CANCELLED"
                  ? "badge-danger"
                  : "badge-neutral"
              }`}
            >
              {b.bookingStatus}
            </span>
            {b.bookingStatus === "CONFIRMED" && (
              <button
                className="btn btn-danger"
                onClick={() => handleCancel(b.bookingId)}
                disabled={cancellingId === b.bookingId}
              >
                {cancellingId === b.bookingId ? "Cancelling…" : "Cancel"}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
