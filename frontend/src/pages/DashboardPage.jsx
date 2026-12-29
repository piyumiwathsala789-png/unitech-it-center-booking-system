import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  CalendarCheck,
  CalendarClock,
  Cpu,
  Monitor,
  History,
  ArrowRight,
  QrCode,
  Sparkles,
  GraduationCap,
  Activity,
  RefreshCw,
  ShieldCheck,
  Clock,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react';

import BookingItem from '../components/BookingItem';
import { useAuth } from '../context/AuthContext';
import { bookingApi } from '../services/api';

import './DashboardPage.css';

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function formatFirstName(name) {
  if (!name) return '';

  const firstName = name.trim().split(/\s+/)[0];

  return (
    firstName.charAt(0).toUpperCase() +
    firstName.slice(1).toLowerCase()
  );
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';

  return 'Good Evening';
}

function formatCountdown(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(
    remainingSeconds
  ).padStart(2, '0')}`;
}

function formatBookingDate(date) {
  if (!date) return '—';

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// ==========================================
// STUDENT DASHBOARD
// ==========================================

export default function DashboardPage() {
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // =====================================
  // SINGLE QR STATE
  // =====================================

  const [qrBooking, setQrBooking] = useState(null);
  const [qrLoading, setQrLoading] = useState(true);
  const [qrError, setQrError] = useState('');
  const [qrCountdown, setQrCountdown] = useState(600);
  const [qrRefreshKey, setQrRefreshKey] = useState(0);

  // =====================================
  // LOAD STUDENT DASHBOARD
  // =====================================

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const result = await bookingApi.getStudentDashboard();

        if (!cancelled) {
          setData(result);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load dashboard.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  // =====================================
  // GENERATE ONLY LATEST BOOKING QR
  // =====================================

  const generateStudentQr = useCallback(async () => {
    setQrLoading(true);
    setQrError('');

    try {
      const result = await bookingApi.getMyQr();

      if (!result?.success) {
        throw new Error(
          result?.message || 'Unable to generate booking QR code.'
        );
      }

      // Backend returns only the latest booking QR.
      // Keep backward compatibility with the old response.

      const latestQr = Array.isArray(result.qrCodes)
        ? result.qrCodes[0] || null
        : result.qrImage
          ? {
              ...result.booking,
              qrImage: result.qrImage,
            }
          : null;

      setQrBooking(latestQr);
      setQrCountdown(result.expiresIn || 600);
    } catch (err) {
      setQrBooking(null);

      setQrError(
        err.message || 'Unable to load your booking QR code.'
      );
    } finally {
      setQrLoading(false);
    }
  }, []);

  // =====================================
  // GENERATE QR WHEN DASHBOARD OPENS
  // =====================================

  useEffect(() => {
    generateStudentQr();
  }, [generateStudentQr, qrRefreshKey]);

  // =====================================
  // QR COUNTDOWN AND AUTO REFRESH
  // =====================================

  useEffect(() => {
    if (qrLoading || !qrBooking?.qrImage) return;

    const timer = setInterval(() => {
      setQrCountdown((previous) => {
        if (previous <= 1) {
          clearInterval(timer);

          setTimeout(() => {
            setQrRefreshKey((key) => key + 1);
          }, 0);

          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [qrBooking, qrLoading]);

  // =====================================
  // STUDENT INFORMATION
  // =====================================

  const student = user || data?.student || {};

  const firstName = formatFirstName(student.fullName);

  const studentId = student.studentId || '';
  const department = student.department || '';
  const email = student.email || '';

  const upcoming = Array.isArray(data?.upcomingBookings)
    ? data.upcomingBookings.slice(0, 4)
    : [];

  const recent = Array.isArray(data?.recentBookings)
    ? data.recentBookings.slice(0, 3)
    : [];

  const metrics = data?.metrics || {
    upcomingCount: Number(data?.upcomingBookings) || 0,
    completedCount: Number(data?.completedCount) || 0,
    totalBookings: Number(data?.totalBookings) || 0,
    operationalPcs: Number(data?.totalPcs) || 0,
  };

  // =====================================
  // DASHBOARD STATISTICS
  // =====================================

  const metricCards = [
    {
      label: 'Upcoming Bookings',
      value: metrics.upcomingCount ?? 0,
      description: 'Your scheduled sessions',
      Icon: CalendarClock,
      color: 'blue',
    },
    {
      label: 'Completed Sessions',
      value: metrics.completedCount ?? 0,
      description: 'Successfully completed',
      Icon: CalendarCheck,
      color: 'green',
    },
    {
      label: 'Total Bookings',
      value: metrics.totalBookings ?? 0,
      description: 'Your booking activity',
      Icon: History,
      color: 'purple',
    },
    {
      label: 'Working PCs',
      value: metrics.operationalPcs ?? metrics.totalPcs ?? 0,
      description: 'Operational computers',
      Icon: Cpu,
      color: 'orange',
    },
  ];

  // =====================================
  // RENDER
  // =====================================

  return (
    <main className="student-dashboard">

      <div className="dashboard-container">

        {/* =====================================
            WELCOME HERO
        ====================================== */}

        <section className="dashboard-hero">

          <div className="dashboard-hero-content">

            <div className="dashboard-greeting">
              <Sparkles size={16} />
              <span>{getGreeting()}, Welcome Back!</span>
            </div>

            <h1>
              Hello, <span>{firstName || 'Student'}!</span>
            </h1>

            <p>
              Welcome to your Smart IT Centre Dashboard.
              Manage your computer bookings and explore
              available facilities from one place.
            </p>

            <div className="dashboard-student-details">

              {studentId && (
                <span>
                  <GraduationCap size={16} />
                  {studentId}
                </span>
              )}

              {department && (
                <span>
                  <Monitor size={15} />
                  {department}
                </span>
              )}

            </div>

            <Link to="/book" className="dashboard-hero-button">
              <Monitor size={18} />
              Book a Computer
              <ArrowRight size={17} />
            </Link>

          </div>

          <div className="dashboard-hero-visual">

            <div className="dashboard-visual-circle circle-one" />
            <div className="dashboard-visual-circle circle-two" />

            <div className="dashboard-monitor-card">

              <div className="dashboard-monitor-top">
                <span />
                <span />
                <span />
              </div>

              <div className="dashboard-monitor-screen">

                <Monitor size={65} strokeWidth={1.3} />

                <div className="dashboard-monitor-status">
                  <Activity size={14} />
                  Smart IT Centre
                </div>

              </div>

              <div className="dashboard-monitor-stand" />

            </div>

            <div className="dashboard-floating-card">

              <div className="dashboard-floating-icon">
                <CalendarCheck size={20} />
              </div>

              <div>
                <strong>Smart Booking</strong>
                <span>Easy & Convenient</span>
              </div>

            </div>

          </div>

        </section>

        {/* =====================================
            STUDENT PROFILE
        ====================================== */}

        <section className="dashboard-profile-strip">

          <div className="dashboard-profile-avatar">
            {firstName ? firstName.charAt(0) : 'S'}
          </div>

          <div className="dashboard-profile-info">
            <strong>
              {student.fullName || 'Student Account'}
            </strong>

            <span>
              {email || 'University Student'}
            </span>
          </div>

          <div className="dashboard-profile-status">
            <span className="dashboard-status-dot" />
            Student Account
          </div>

        </section>

        {/* =====================================
            LOADING
        ====================================== */}

        {loading && (
          <div className="dashboard-loading" role="status">
            <div className="dashboard-spinner" />
            <span>Loading your dashboard...</span>
          </div>
        )}

        {/* =====================================
            ERROR
        ====================================== */}

        {error && (
          <div className="dashboard-error" role="alert">

            <span>{error}</span>

            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              <RefreshCw size={15} />
              Reload
            </button>

          </div>
        )}

        {/* =====================================
            LATEST BOOKING QR CODE
        ====================================== */}

        <section className="student-dashboard-qr-section">

          <div className="student-dashboard-qr-heading">

            <div>

              <span className="dashboard-section-label">
                SECURE BOOKING ACCESS
              </span>

              <h2>Your Latest Booking QR Code</h2>

              <p>
                Your latest computer reservation QR code.
                Present this QR code to the IT Centre administrator.
              </p>

            </div>

            <div className="student-dashboard-qr-badge">
              <ShieldCheck size={18} />
              Verified Student
            </div>

          </div>

          {/* QR LOADING */}

          {qrLoading ? (

            <div className="student-dashboard-qr-loading">
              <LoaderCircle size={38} className="qr-spin" />
              <span>Generating your secure booking QR code...</span>
            </div>

          ) : qrError ? (

            <div className="student-dashboard-qr-empty">

              <AlertCircle size={38} />

              <h3>QR Code Unavailable</h3>

              <p>{qrError}</p>

              <button
                type="button"
                className="student-dashboard-qr-book-button"
                onClick={() => setQrRefreshKey((key) => key + 1)}
              >
                <RefreshCw size={16} />
                Try Again
              </button>

            </div>

          ) : !qrBooking?.qrImage ? (

            <div className="student-dashboard-qr-empty">

              <div className="student-dashboard-qr-empty-icon">
                <CalendarClock size={38} />
              </div>

              <span className="qr-empty-label">
                RESERVATION STATUS
              </span>

              <h3>No Active Reservation</h3>

              <p>
                You don't have an upcoming booking with an available QR code.
                Your latest booking QR code will appear here after making
                a reservation.
              </p>

              <Link
                to="/book"
                className="student-dashboard-qr-book-button"
              >
                <Monitor size={17} />
                Book a Computer
                <ArrowRight size={16} />
              </Link>

            </div>

          ) : (

            <>

              {/* QR TIMER */}

              <div className="student-dashboard-qr-timer">

                <div className="student-dashboard-qr-timer-icon">
                  <Clock size={19} />
                </div>

                <div className="student-dashboard-qr-timer-info">

                  <span>QR code refreshes in</span>

                  <strong>
                    {formatCountdown(qrCountdown)}
                  </strong>

                </div>

                <button
                  type="button"
                  onClick={() => setQrRefreshKey((key) => key + 1)}
                  disabled={qrLoading}
                  title="Generate a new QR code"
                >
                  <RefreshCw size={16} />
                  Refresh QR
                </button>

              </div>

              {/* SINGLE QR CARD */}

              <div className="student-dashboard-qr-grid">

                <article
                  className="student-dashboard-qr-card"
                  key={qrBooking.bookingId || qrBooking.bookingCode}
                >

                  {/* QR CARD HEADER */}

                  <div className="student-dashboard-qr-title">

                    <div className="student-dashboard-qr-icon">
                      <QrCode size={23} />
                    </div>

                    <div>
                      <h3>Reservation QR Code</h3>
                      <p>
                        {qrBooking.bookingCode || 'Booking Verification'}
                      </p>
                    </div>

                  </div>

                  {/* QR IMAGE */}

                  <div className="student-dashboard-qr-display">

                    <div className="student-dashboard-qr-image-wrapper">

                      <img
                        src={qrBooking.qrImage}
                        alt={`QR code for booking ${qrBooking.bookingCode || ''}`}
                        className="student-dashboard-qr-image"
                      />

                      <div className="qr-verified-label">
                        <ShieldCheck size={15} />
                        Secure QR
                      </div>

                    </div>

                  </div>

                  {/* BOOKING DETAILS */}

                  <div className="student-dashboard-qr-details">

                    <div className="student-dashboard-qr-details-heading">

                      <div className="qr-details-heading-icon">
                        <CalendarCheck size={20} />
                      </div>

                      <div>
                        <h3>Reservation Details</h3>
                        <p>Latest booking information</p>
                      </div>

                    </div>

                    <div className="student-dashboard-qr-info-list">

                      <div>
                        <span>Booking Reference</span>
                        <strong>{qrBooking.bookingCode || '—'}</strong>
                      </div>

                      <div>
                        <span>Computer</span>
                        <strong>{qrBooking.resourceCode || '—'}</strong>
                      </div>

                      <div>
                        <span>Reservation Date</span>
                        <strong>{formatBookingDate(qrBooking.date)}</strong>
                      </div>

                      <div>
                        <span>Start Time</span>
                        <strong>{qrBooking.startTime || '—'}</strong>
                      </div>

                      <div>
                        <span>End Time</span>
                        <strong>{qrBooking.endTime || '—'}</strong>
                      </div>

                      <div>
                        <span>Reservation Status</span>

                        <strong className="student-dashboard-qr-status">
                          {qrBooking.status?.replace('_', ' ') || 'Confirmed'}
                        </strong>
                      </div>

                    </div>

                    <div className="student-dashboard-qr-reminder">

                      <ShieldCheck size={18} />

                      <p>
                        Present this QR code to the administrator
                        for your check-in and check-out.
                      </p>

                    </div>

                  </div>

                </article>

              </div>

            </>

          )}

        </section>

        {/* =====================================
            DASHBOARD STATISTICS
        ====================================== */}

        {!loading && (

          <section className="dashboard-stats-section">

            <div className="dashboard-section-heading">

              <div>

                <span className="dashboard-section-label">
                  OVERVIEW
                </span>

                <h2>Your Activity at a Glance</h2>

                <p>
                  Track your reservations and IT Centre activities.
                </p>

              </div>

            </div>

            <div className="dashboard-stats-grid">

              {metricCards.map(
                ({ label, value, description, Icon, color }) => (

                  <article
                    className="dashboard-stat-card"
                    key={label}
                  >

                    <div className={`dashboard-stat-icon ${color}`}>
                      <Icon size={23} />
                    </div>

                    <div className="dashboard-stat-value">
                      {value}
                    </div>

                    <h3>{label}</h3>

                    <p>{description}</p>

                  </article>

                )
              )}

            </div>

          </section>

        )}

        {/* =====================================
            BOOKING MANAGEMENT
        ====================================== */}

        {!loading && data && (

          <section className="dashboard-bookings-section">

            <div className="dashboard-section-heading">

              <div>

                <span className="dashboard-section-label">
                  YOUR ACTIVITY
                </span>

                <h2>Booking Management</h2>

                <p>
                  Keep track of your upcoming and previous bookings.
                </p>

              </div>

              <Link
                to="/my-bookings"
                className="dashboard-view-all"
              >
                View All Bookings
                <ArrowRight size={16} />
              </Link>

            </div>

            <div className="dashboard-booking-columns">

              {/* UPCOMING BOOKINGS */}

              <div className="dashboard-content-card">

                <div className="dashboard-content-card-header">

                  <div className="dashboard-content-title">

                    <div className="dashboard-content-icon blue">
                      <CalendarClock size={20} />
                    </div>

                    <div>
                      <h3>Upcoming Bookings</h3>
                      <p>Your next scheduled sessions</p>
                    </div>

                  </div>

                  <span className="dashboard-count-badge">
                    {upcoming.length}
                  </span>

                </div>

                {upcoming.length === 0 ? (

                  <div className="dashboard-empty-state">

                    <div className="dashboard-empty-icon">
                      <CalendarClock size={29} />
                    </div>

                    <h4>No Upcoming Bookings</h4>

                    <p>
                      You haven't made any upcoming reservations yet.
                    </p>

                    <Link to="/book">
                      Book a Computer
                      <ArrowRight size={15} />
                    </Link>

                  </div>

                ) : (

                  <ul className="booking-list">

                    {upcoming.map((booking) => (
                      <BookingItem
                        key={booking._id}
                        booking={booking}
                      />
                    ))}

                  </ul>

                )}

              </div>

              {/* RECENT ACTIVITY */}

              <div className="dashboard-content-card">

                <div className="dashboard-content-card-header">

                  <div className="dashboard-content-title">

                    <div className="dashboard-content-icon purple">
                      <History size={20} />
                    </div>

                    <div>
                      <h3>Recent Activity</h3>
                      <p>Your latest booking history</p>
                    </div>

                  </div>

                  <span className="dashboard-count-badge purple-badge">
                    {recent.length}
                  </span>

                </div>

                {recent.length === 0 ? (

                  <div className="dashboard-empty-state">

                    <div className="dashboard-empty-icon purple-empty">
                      <History size={29} />
                    </div>

                    <h4>No Recent Activity</h4>

                    <p>
                      Your booking history will appear here.
                    </p>

                    <Link to="/book">
                      Make Your First Booking
                      <ArrowRight size={15} />
                    </Link>

                  </div>

                ) : (

                  <ul className="booking-list">

                    {recent.map((booking) => (
                      <BookingItem
                        key={booking._id}
                        booking={booking}
                      />
                    ))}

                  </ul>

                )}

              </div>

            </div>

          </section>

        )}

        {/* =====================================
            QUICK ACTIONS
        ====================================== */}

        <section className="dashboard-quick-section">

          <div className="dashboard-section-heading">

            <div>

              <span className="dashboard-section-label">
                QUICK ACCESS
              </span>

              <h2>Student Services</h2>

              <p>
                Access your frequently used IT Centre services.
              </p>

            </div>

          </div>

          <div className="dashboard-quick-grid">

            <Link
              to="/book"
              className="dashboard-quick-card"
            >

              <div className="dashboard-quick-icon blue">
                <Monitor size={24} />
              </div>

              <div>
                <h3>Book a Computer</h3>
                <p>Reserve your preferred computer.</p>
              </div>

              <ArrowRight
                size={19}
                className="dashboard-quick-arrow"
              />

            </Link>

            <Link
              to="/pcs"
              className="dashboard-quick-card"
            >

              <div className="dashboard-quick-icon green">
                <Cpu size={24} />
              </div>

              <div>
                <h3>PC Availability</h3>
                <p>Explore available computers.</p>
              </div>

              <ArrowRight
                size={19}
                className="dashboard-quick-arrow"
              />

            </Link>

            <Link
              to="/my-bookings"
              className="dashboard-quick-card"
            >

              <div className="dashboard-quick-icon purple">
                <CalendarCheck size={24} />
              </div>

              <div>
                <h3>My Bookings</h3>
                <p>View and manage reservations.</p>
              </div>

              <ArrowRight
                size={19}
                className="dashboard-quick-arrow"
              />

            </Link>

          </div>

        </section>

        {/* =====================================
            FOOTER
        ====================================== */}

        <footer className="dashboard-footer">

          <div className="dashboard-footer-brand">

            <div className="dashboard-footer-icon">
              <Monitor size={19} />
            </div>

            <div>
              <strong>Smart IT Centre</strong>
              <span>University of Vavuniya</span>
            </div>

          </div>

          <p>
            Making campus computer reservations smarter and easier.
          </p>

          <span className="dashboard-footer-copy">
            © 2026 Smart IT Centre Management System
          </span>

        </footer>

      </div>

    </main>
  );
}