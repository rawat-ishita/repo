import React from "react";
import SeatPicker from "../SeatPicker/SeatPicker";
import "./PassengerForm.css";

const MEAL_OPTIONS = ["No Meal", "Vegetarian", "Non-Vegetarian", "Vegan", "Jain"];

export default function PassengerForm({
  index,
  passenger,
  onChange,
  seats,
  otherSelectedSeatIds,
  errors = {},
}) {
  function update(field, value) {
    onChange({ ...passenger, [field]: value });
  }

  function updateAddon(field, value) {
    onChange({ ...passenger, addons: { ...passenger.addons, [field]: value } });
  }

  return (
    <div className="passenger-form panel">
      <h3 className="passenger-form-title">Passenger {index + 1}</h3>

      <div className="passenger-form-grid">
        <div className="field">
          <label>First name</label>
          <input value={passenger.firstName} onChange={(e) => update("firstName", e.target.value)} />
          {errors.firstName && <span className="field-error">{errors.firstName}</span>}
        </div>
        <div className="field">
          <label>Last name</label>
          <input value={passenger.lastName} onChange={(e) => update("lastName", e.target.value)} />
          {errors.lastName && <span className="field-error">{errors.lastName}</span>}
        </div>
        <div className="field">
          <label>Gender</label>
          <select value={passenger.gender} onChange={(e) => update("gender", e.target.value)}>
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          {errors.gender && <span className="field-error">{errors.gender}</span>}
        </div>
        <div className="field">
          <label>Age</label>
          <input type="number" min="0" max="120" value={passenger.age} onChange={(e) => update("age", e.target.value)} />
          {errors.age && <span className="field-error">{errors.age}</span>}
        </div>
        <div className="field">
          <label>Date of birth</label>
          <input type="date" value={passenger.dob} onChange={(e) => update("dob", e.target.value)} />
        </div>
        <div className="field">
          <label>Nationality</label>
          <input value={passenger.nationality} onChange={(e) => update("nationality", e.target.value)} />
        </div>
        <div className="field">
          <label>Passport number (optional)</label>
          <input value={passenger.passportNumber} onChange={(e) => update("passportNumber", e.target.value)} />
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" value={passenger.email} onChange={(e) => update("email", e.target.value)} />
        </div>
        <div className="field">
          <label>Phone number</label>
          <input value={passenger.phone} onChange={(e) => update("phone", e.target.value)} />
        </div>
      </div>

      <h4 className="passenger-form-subtitle">Seat</h4>
      <SeatPicker
        seats={seats}
        selectedSeatId={passenger.seatId}
        otherSelectedSeatIds={otherSelectedSeatIds}
        onSelect={(seat) => onChange({ ...passenger, seatId: seat.id, seatNumber: seat.seatNumber })}
      />
      {errors.seatId && <span className="field-error">{errors.seatId}</span>}

      <h4 className="passenger-form-subtitle">Additional services</h4>
      <div className="passenger-addons">
        <label className="addon-checkbox">
          <input
            type="checkbox"
            checked={passenger.addons.windowSeat}
            onChange={(e) => updateAddon("windowSeat", e.target.checked)}
          />
          Window seat
        </label>
        <label className="addon-checkbox">
          <input
            type="checkbox"
            checked={passenger.addons.extraLegroom}
            onChange={(e) => updateAddon("extraLegroom", e.target.checked)}
          />
          Extra legroom
        </label>
        <label className="addon-checkbox">
          <input
            type="checkbox"
            checked={passenger.addons.priorityBoarding}
            onChange={(e) => updateAddon("priorityBoarding", e.target.checked)}
          />
          Priority boarding
        </label>
        <label className="addon-checkbox">
          <input
            type="checkbox"
            checked={passenger.addons.loungeAccess}
            onChange={(e) => updateAddon("loungeAccess", e.target.checked)}
          />
          Lounge access
        </label>
        <label className="addon-checkbox">
          <input
            type="checkbox"
            checked={passenger.addons.travelInsurance}
            onChange={(e) => updateAddon("travelInsurance", e.target.checked)}
          />
          Travel insurance
        </label>
        <label className="addon-checkbox">
          <input
            type="checkbox"
            checked={passenger.addons.wheelchairAssistance}
            onChange={(e) => updateAddon("wheelchairAssistance", e.target.checked)}
          />
          Wheelchair assistance
        </label>

        <div className="field addon-select">
          <label>Meal preference</label>
          <select
            value={passenger.addons.mealPreference}
            onChange={(e) => updateAddon("mealPreference", e.target.value)}
          >
            {MEAL_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="field addon-select">
          <label>Extra baggage (kg)</label>
          <input
            type="number"
            min="0"
            max="50"
            value={passenger.addons.extraBaggageKg}
            onChange={(e) => updateAddon("extraBaggageKg", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
