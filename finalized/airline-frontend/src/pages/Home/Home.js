import React from "react";
import { useNavigate } from "react-router-dom";
import FlightSearch from "../../components/FlightSearch/FlightSearch";
import "./Home.css";

export default function Home() {
  const navigate = useNavigate();

  function handleSearch(values) {
    const params = new URLSearchParams({
      source: values.source,
      destination: values.destination,
      flightDate: values.flightDate || "",
      passengers: values.passengers,
    });
    navigate(`/search?${params.toString()}`);
  }

  return (
    <div className="home">
      <section className="home-hero">
        <div className="container home-hero-inner">
          <span className="home-eyebrow mono">ON TIME, EVERY TIME</span>
          <h1 className="home-title">
            The board never lies. <span className="flap">Neither do we.</span>
          </h1>
          <p className="home-subtitle">
            Search real-time fares across every route Casata flies, and book in minutes.
          </p>
        </div>
      </section>

      <div className="container home-search-wrap">
        <FlightSearch onSearch={handleSearch} />
      </div>

      <section className="container home-highlights">
        <div className="panel home-highlight">
          <div className="home-highlight-mark mono">01</div>
          <h3>Transparent fares</h3>
          <p>No hidden fees. Taxes and add-ons are itemized before you confirm.</p>
        </div>
        <div className="panel home-highlight">
          <div className="home-highlight-mark mono">02</div>
          <h3>Pick your own seat</h3>
          <p>Every passenger chooses their own seat, every time - no auto-assignment.</p>
        </div>
        <div className="panel home-highlight">
          <div className="home-highlight-mark mono">03</div>
          <h3>Instant boarding pass</h3>
          <p>Download a print-ready ticket the moment your booking is confirmed.</p>
        </div>
      </section>
    </div>
  );
}
