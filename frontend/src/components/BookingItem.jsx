import { useState } from 'react';

import {
  CalendarDays,
  Clock,
  Copy,
  MapPin,
  Monitor,
  Timer,
} from 'lucide-react';

import StatusBadge from './StatusBadge';

import {
  durationLabel,
  formatDate,
} from '../utils/formatters';

function BookingItem({
  booking,
  onCancel,
  onCheckIn,
  onCheckOut,
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!booking) return null;

  const resource = booking.resource || {};

  const status = booking.status;

  const resourceCode =
    booking.resourceCode || resource.code || 'N/A';

  const bookingCode = booking.bookingCode || 'N/A';

  const canCancel =
    status === 'confirmed' && typeof onCancel === 'function';

  const canCheckIn =
    status === 'confirmed' && typeof onCheckIn === 'function';

  const canCheckOut =
    status === 'checked_in' && typeof onCheckOut === 'function';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(bookingCode);
      setCopied(true);

      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  const handleAction = async (action) => {
    if (busy) return;

    try {
      setBusy(true);
      await action(booking);
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }

    await handleAction(onCancel);
    setConfirming(false);
  };

  return (
    <article className="my-booking-card">

      <div className="my-booking-card__top">

        <div className="my-booking-card__computer">

          <div className="my-booking-card__computer-icon">
            <Monitor size={23} />
          </div>

          <div>
            <span className="my-booking-card__label">
              RESERVED COMPUTER
            </span>

            <h3>{resourceCode}</h3>

            <p>IT Centre Lab · Computer Reservation</p>
          </div>

        </div>

        <StatusBadge status={status} />

      </div>

      <div className="my-booking-card__divider" />

      <div className="my-booking-card__details">

        <div className="my-booking-detail">
          <CalendarDays size={19} />

          <div>
            <span>Date</span>
            <strong>{formatDate(booking.date)}</strong>
          </div>
        </div>

        <div className="my-booking-detail">
          <Clock size={19} />

          <div>
            <span>Booking Time</span>
            <strong>
              {booking.startTime} – {booking.endTime}
            </strong>
          </div>
        </div>

        <div className="my-booking-detail">
          <Timer size={19} />

          <div>
            <span>Duration</span>
            <strong>
              {durationLabel(
                booking.startTime,
                booking.endTime
              )}
            </strong>
          </div>
        </div>

        <div className="my-booking-detail">
          <MapPin size={19} />

          <div>
            <span>Location</span>
            <strong>University of Vavuniya IT Centre</strong>
          </div>
        </div>

      </div>

      {booking.purpose && (
        <div className="my-booking-purpose">
          <span>Booking Purpose</span>
          <p>{booking.purpose}</p>
        </div>
      )}

      <div className="my-booking-card__footer">

        <div className="my-booking-code">
          <span>BOOKING REFERENCE</span>

          <strong>{bookingCode}</strong>
        </div>

        <button
          type="button"
          className="my-booking-copy"
          onClick={handleCopy}
          disabled={bookingCode === 'N/A'}
        >
          <Copy size={15} />
          {copied ? 'Copied!' : 'Copy ID'}
        </button>

      </div>

      {(canCheckIn || canCheckOut || canCancel) && (

        <div className="my-booking-actions">

          {canCheckIn && (
            <button
              type="button"
              className="my-booking-action my-booking-action--primary"
              disabled={busy}
              onClick={() => handleAction(onCheckIn)}
            >
              {busy ? 'Please wait...' : 'Check In'}
            </button>
          )}

          {canCheckOut && (
            <button
              type="button"
              className="my-booking-action my-booking-action--primary"
              disabled={busy}
              onClick={() => handleAction(onCheckOut)}
            >
              {busy ? 'Please wait...' : 'Check Out'}
            </button>
          )}

          {canCancel && (
            <button
              type="button"
              className="my-booking-action my-booking-action--danger"
              disabled={busy}
              onClick={handleCancel}
            >
              {busy
                ? 'Please wait...'
                : confirming
                  ? 'Confirm Cancellation'
                  : 'Cancel Booking'}
            </button>
          )}

          {confirming && (
            <button
              type="button"
              className="my-booking-action my-booking-action--secondary"
              disabled={busy}
              onClick={() => setConfirming(false)}
            >
              Keep Booking
            </button>
          )}

        </div>
      )}

    </article>
  );
}

export default BookingItem;