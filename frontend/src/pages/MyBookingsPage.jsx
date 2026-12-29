import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/my-bookings.css';
import {
  CalendarDays,
  Monitor,
  Plus,
} from 'lucide-react';

import BookingItem from '../components/BookingItem';
import { bookingApi } from '../services/api';

const TABS = [
  {
    key: 'upcoming',
    label: 'Upcoming',
    match: (b) =>
      b.status === 'confirmed' || b.status === 'checked_in',
  },
  {
    key: 'completed',
    label: 'Completed',
    match: (b) => b.status === 'completed',
  },
  {
    key: 'cancelled',
    label: 'Cancelled',
    match: (b) => b.status === 'cancelled',
  },
  {
    key: 'all',
    label: 'All Bookings',
    match: () => true,
  },
];

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await bookingApi.getMyBookings('all');

      const bookingList = Array.isArray(data)
        ? data
        : Array.isArray(data?.bookings)
          ? data.bookings
          : [];

      setBookings(bookingList);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async (booking) => {
    setNotice('');
    setError('');

    try {
      const data = await bookingApi.cancelBooking(booking._id);
      setNotice(data.message || 'Booking cancelled successfully.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to cancel booking.');
    }
  };

  const handleCheckIn = async (booking) => {
    setNotice('');
    setError('');

    try {
      const data = await bookingApi.checkInBooking(booking._id);
      setNotice(data.message || 'Check-in successful.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to check in.');
    }
  };

  const handleCheckOut = async (booking) => {
    setNotice('');
    setError('');

    try {
      const data = await bookingApi.checkOutBooking(booking._id);
      setNotice(data.message || 'Check-out successful.');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to check out.');
    }
  };

  const current = TABS.find((t) => t.key === tab);
  const visible = bookings.filter(current.match);

  return (
    <main className="container page-shell my-bookings-page">

      {/* PAGE HEADER */}
      <header className="my-bookings-header">

        <div className="my-bookings-header__content">

          <span className="my-bookings-eyebrow">
            UNIVERSITY OF VAVUNIYA · IT CENTRE
          </span>

          <h1>My Bookings</h1>

          <p>
            Manage your computer reservations, track your
            sessions and view your booking history.
          </p>

        </div>

        <Link to="/book" className="my-bookings-new-btn">
          <Plus size={19} />
          New Booking
        </Link>

      </header>

      {/* LAB INFORMATION */}
      <section className="my-bookings-lab">

        <div className="my-bookings-lab__icon">
          <Monitor size={27} />
        </div>

        <div>
          <h2>University of Vavuniya IT Centre</h2>
          <p>Your computer reservations in one place.</p>
        </div>

      </section>

      {/* BOOKING FILTERS */}
      <section className="my-bookings-section">

        <div className="my-bookings-section__heading">
          <div>
            <h2>Reservation History</h2>
            <p>View and manage your bookings.</p>
          </div>

          <span className="my-bookings-total">
            {bookings.length} Total
          </span>
        </div>

        <div
          className="my-bookings-tabs"
          role="tablist"
          aria-label="Booking filter"
        >

          {TABS.map((t) => {
            const count = bookings.filter(t.match).length;

            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                className={`my-bookings-tab ${
                  tab === t.key ? 'is-active' : ''
                }`}
                onClick={() => setTab(t.key)}
              >
                {t.label}
                <span>{count}</span>
              </button>
            );
          })}

        </div>

      </section>

      {/* MESSAGES */}
      {notice && (
        <p className="form-notice" role="status">
          {notice}
        </p>
      )}

      {error && (
        <p className="form-alert" role="alert">
          {error}
        </p>
      )}

      {/* LOADING */}
      {loading && (
        <div className="my-bookings-empty">
          <p>Loading your bookings...</p>
        </div>
      )}

      {/* EMPTY */}
      {!loading && visible.length === 0 && (
        <div className="my-bookings-empty">

          <div className="my-bookings-empty__icon">
            <CalendarDays size={32} />
          </div>

          <h3>
            {tab === 'upcoming'
              ? 'No Upcoming Bookings'
              : 'No Bookings Found'}
          </h3>

          <p>
            Your bookings will appear here when you make
            a computer reservation.
          </p>

          <Link to="/book" className="my-bookings-new-btn">
            <Plus size={18} />
            Book a Computer
          </Link>

        </div>
      )}

      {/* BOOKING CARDS */}
      {!loading && visible.length > 0 && (
        <div className="my-bookings-list">

          {visible.map((booking) => (
            <BookingItem
              key={booking._id}
              booking={booking}
              onCancel={handleCancel}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
            />
          ))}

        </div>
      )}

    </main>
  );
}