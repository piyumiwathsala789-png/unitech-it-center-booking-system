import React from "react";
import "./MyBookings.css";

function MyBookings() {
  return (
    <div className="my-bookings">
      <h1>My Bookings</h1>
      <p>Manage your IT Centre reservations</p>

      <div className="booking-card">
        <h2>My Computer Booking</h2>

        <p><strong>Computer:</strong> Computer 01</p>
        <p><strong>Lab:</strong> Computer Lab 01</p>
        <p><strong>Date:</strong> 20 December 2026</p>
        <p><strong>Status:</strong> Confirmed</p>

        <div className="booking-buttons">
          <button className="check-in">Check In</button>
          <button className="check-out">Check Out</button>
        </div>
      </div>
    </div>
  );
}

export default MyBookings;