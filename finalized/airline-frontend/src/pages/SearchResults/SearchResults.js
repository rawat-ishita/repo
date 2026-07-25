import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import FlightSearch from "../../components/FlightSearch/FlightSearch";
import FlightCard from "../../components/FlightCard/FlightCard";
import Loader from "../../components/Loader/Loader";
import LoginModal from "../../components/LoginModal/LoginModal";
import { useAuth } from "../../context/AuthContext";
import { searchFlights } from "../../services/flightService";
import { extractErrorMessage } from "../../api/axios";
import "./SearchResults.css";

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingFlight, setPendingFlight] = useState(null);

  const initialValues = {
    source: searchParams.get("source") || "",
    destination: searchParams.get("destination") || "",
    flightDate: searchParams.get("flightDate") || "",
    passengers: Number(searchParams.get("passengers")) || 1,
  };

  useEffect(() => {
    if (initialValues.source && initialValues.destination) {
      runSearch(initialValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runSearch(values) {
    setLoading(true);
    setError("");
    setSearchParams({
      source: values.source,
      destination: values.destination,
      flightDate: values.flightDate || "",
      passengers: values.passengers,
    });
    try {
      const results = await searchFlights({
        source: values.source,
        destination: values.destination,
        flightDate: values.flightDate || null,
      });
      setFlights(Array.isArray(results) ? results : []);
    } catch (err) {
      setFlights([]);
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function goToBooking(flight) {
    const passengers = searchParams.get("passengers") || 1;
    navigate(`/booking/${flight.id}?passengers=${passengers}`);
  }

  function handleBookNow(flight) {
    if (isAuthenticated) {
      goToBooking(flight);
    } else {
      setPendingFlight(flight);
    }
  }

  function handleLoginSuccess() {
    const flight = pendingFlight;
    setPendingFlight(null);
    if (flight) goToBooking(flight);
  }

  return (
    <div className="search-results container">
      <FlightSearch onSearch={runSearch} initialValues={initialValues} loading={loading} />

      <div className="search-results-list">
        {loading && <Loader label="Checking the board…" />}

        {!loading && error && <p className="field-error search-results-error">{error}</p>}

        {!loading && !error && flights.length === 0 && (
          <div className="panel search-results-empty">
            <h3>No flights match yet</h3>
            <p>Try a different date, or double-check the city names.</p>
          </div>
        )}

        {!loading &&
          flights.map((flight, i) => (
            <FlightCard key={flight.id} flight={flight} index={i} onBookNow={handleBookNow} />
          ))}
      </div>

      {pendingFlight && (
        <LoginModal onSuccess={handleLoginSuccess} onClose={() => setPendingFlight(null)} />
      )}
    </div>
  );
}
