import React, { useState } from "react";
import "./FlightSearch.css";

export default function FlightSearch({ onSearch, initialValues, loading }) {
  const [values, setValues] = useState({
    source: initialValues?.source || "",
    destination: initialValues?.destination || "",
    flightDate: initialValues?.flightDate || "",
    passengers: initialValues?.passengers || 1,
  });
  const [error, setError] = useState("");

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!values.source.trim() || !values.destination.trim()) {
      setError("Enter both a departure and destination city.");
      return;
    }
    if (values.source.trim().toLowerCase() === values.destination.trim().toLowerCase()) {
      setError("Departure and destination can't be the same.");
      return;
    }
    setError("");
    onSearch(values);
  }

  return (
    <form className="flight-search panel" onSubmit={handleSubmit}>
      <div className="flight-search-row">
        <div className="field">
          <label htmlFor="source">From</label>
          <input
            id="source"
            placeholder="Delhi"
            value={values.source}
            onChange={(e) => update("source", e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="destination">To</label>
          <input
            id="destination"
            placeholder="Mumbai"
            value={values.destination}
            onChange={(e) => update("destination", e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="flightDate">Departure date</label>
          <input
            id="flightDate"
            type="date"
            value={values.flightDate}
            onChange={(e) => update("flightDate", e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="passengers">Passengers</label>
          <select
            id="passengers"
            value={values.passengers}
            onChange={(e) => update("passengers", Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary flight-search-submit" disabled={loading}>
          {loading ? "Searching…" : "Search flights"}
        </button>
      </div>
      {error && <p className="field-error">{error}</p>}
    </form>
  );
}
