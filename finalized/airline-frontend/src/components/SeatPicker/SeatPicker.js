import React from "react";
import "./SeatPicker.css";

// Your booking service only returns a flat list of available seat numbers
// per flight (no row/column layout exists in the data yet), so this renders
// a grid of seat buttons rather than a realistic cabin map.
export default function SeatPicker({ seats, selectedSeatId, otherSelectedSeatIds = [], onSelect }) {
  if (!seats.length) {
    return <p className="seat-picker-empty">No seats are available for this flight right now.</p>;
  }

  return (
    <div className="seat-picker">
      <div className="seat-picker-grid">
        {seats.map((seat) => {
          const isSelected = seat.id === selectedSeatId;
          const isTakenByOtherPassenger = otherSelectedSeatIds.includes(seat.id);
          return (
            <button
              type="button"
              key={seat.id}
              disabled={isTakenByOtherPassenger}
              className={`seat-btn mono ${isSelected ? "seat-btn-selected" : ""} ${
                isTakenByOtherPassenger ? "seat-btn-taken" : ""
              }`}
              onClick={() => onSelect(seat)}
              title={isTakenByOtherPassenger ? "Already chosen for another passenger" : seat.seatNumber}
            >
              {seat.seatNumber}
            </button>
          );
        })}
      </div>
      <div className="seat-picker-legend">
        <span>
          <i className="seat-swatch" /> Available
        </span>
        <span>
          <i className="seat-swatch seat-swatch-selected" /> Selected
        </span>
        <span>
          <i className="seat-swatch seat-swatch-taken" /> Taken
        </span>
      </div>
    </div>
  );
}
