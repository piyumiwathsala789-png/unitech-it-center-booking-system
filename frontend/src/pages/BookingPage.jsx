import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import {
  CalendarDays,
  Clock3,
  Monitor,
  CheckCircle2,
  ArrowRight,
  CalendarCheck,
  Cpu,
  MemoryStick,
  Sparkles,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

import { bookingApi, labApi } from '../services/api';

import {
  END_OPTIONS,
  START_OPTIONS,
  durationLabel,
  formatDate,
  todayLocal,
  validateSlot,
} from '../utils/dates';

import './BookingPage.css';

// ==========================================
// PC DISPLAY NAME
// PC-B01 -> PC-01
// PC-B02 -> PC-02
// ==========================================

function getPcDisplayName(item) {
  if (!item) return 'Not selected';

  const rawCode =
    item.code ||
    item.resourceCode ||
    item.label ||
    '';

  const code = String(rawCode).trim();

  const match = code.match(/^PC-B(\d+)$/i);

  if (match) {
    return `PC-${match[1].padStart(2, '0')}`;
  }

  // Also check label if code did not match
  const label = String(item.label || '').trim();
  const labelMatch = label.match(/^PC-B(\d+)$/i);

  if (labelMatch) {
    return `PC-${labelMatch[1].padStart(2, '0')}`;
  }

  return code || label || 'Computer';
}

// ==========================================
// COMPUTER SPECIFICATIONS
// ==========================================

function shortSpec(item) {
  const specs = item.specs || {};

  return [
    specs.cpu,
    specs.ram,
    specs.gpu,
  ].filter(Boolean).join(' • ') || 'Desktop Computer';
}

export default function BookingPage() {
  const [params] = useSearchParams();

  const [form, setForm] = useState({
    date: params.get('date') || todayLocal(),
    startTime: params.get('start') || '09:00',
    endTime: params.get('end') || '11:00',
    resourceCode: params.get('resource') || '',
    purpose: '',
  });

  const [options, setOptions] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [optionsError, setOptionsError] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [confirmation, setConfirmation] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const slotError = validateSlot(form);

  // ==========================================
  // LOAD AVAILABLE COMPUTERS
  // ==========================================

  useEffect(() => {
    if (slotError) {
      setOptions([]);
      return undefined;
    }

    let cancelled = false;

    setLoadingOptions(true);
    setOptionsError('');

    const query = new URLSearchParams({
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
    });

    labApi.getPcs(`?${query.toString()}`)
      .then((data) => {
        if (cancelled) return;

        const available = (data.items || []).filter(
          (item) => item.availabilityStatus === 'available'
        );

        setOptions(available);
      })
      .catch((error) => {
        if (!cancelled) {
          setOptionsError(error.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingOptions(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    form.date,
    form.startTime,
    form.endTime,
    slotError,
    reloadKey,
  ]);

  // ==========================================
  // SELECTED COMPUTER
  // ==========================================

  const selected = options.find(
    (item) => item.code === form.resourceCode
  );

  // ==========================================
  // FORM UPDATE
  // ==========================================

  const update = (field) => (event) => {
    const value = event.target.value;

    setSubmitError('');

    setForm((previous) => ({
      ...previous,
      [field]: value,
      ...(field === 'resourceCode' ? {} : { resourceCode: '' }),
    }));
  };

  // ==========================================
  // SUBMIT BOOKING
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (slotError || !selected) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      const data = await bookingApi.createBooking({
        resourceId: selected._id,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        purpose: form.purpose.trim() || undefined,
      });

      setConfirmation(data.booking);

    } catch (error) {
      setSubmitError(error.message);
      setReloadKey((key) => key + 1);

    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // START ANOTHER BOOKING
  // ==========================================

  const startAnother = () => {
    setConfirmation(null);

    setForm((previous) => ({
      ...previous,
      resourceCode: '',
      purpose: '',
    }));

    setReloadKey((key) => key + 1);
  };

  // ==========================================
  // BOOKING SUCCESS PAGE
  // ==========================================

  if (confirmation) {
    return (
      <div className="booking-page">
        <div className="booking-container">

          <section className="booking-success">

            <div className="booking-success__icon">
              <CheckCircle2 size={48} />
            </div>

            <span className="booking-success__badge">
              Reservation Successful
            </span>

            <h1>Booking Confirmed!</h1>

            <p className="booking-success__description">
              Your computer has been successfully reserved.
              We look forward to seeing you at the IT Centre.
            </p>

            <div className="booking-success__reference">
              <span>BOOKING REFERENCE</span>
              <strong>{confirmation.bookingCode}</strong>
            </div>

            <div className="booking-success__details">

              <div>
                <span>Computer</span>

                <strong>
                  {getPcDisplayName({
                    code: confirmation.resourceCode,
                  })}
                </strong>
              </div>

              <div>
                <span>Location</span>
                <strong>IT Centre Lab</strong>
              </div>

              <div>
                <span>Date</span>
                <strong>{formatDate(confirmation.date)}</strong>
              </div>

              <div>
                <span>Time</span>

                <strong>
                  {confirmation.startTime} – {confirmation.endTime}
                </strong>
              </div>

            </div>

            <div className="booking-success__actions">

              <Link
                to="/my-bookings"
                className="booking-btn booking-btn--primary"
              >
                View My Bookings
                <ArrowRight size={18} />
              </Link>

              <button
                type="button"
                className="booking-btn booking-btn--secondary"
                onClick={startAnother}
              >
                Book Another Computer
              </button>

            </div>

          </section>

        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN BOOKING PAGE
  // ==========================================

  return (
    <div className="booking-page">

      <div className="booking-container">

        {/* HERO */}

        <section className="booking-hero">

          <div className="booking-hero__content">

            <span className="booking-hero__eyebrow">
              <Sparkles size={15} />
              UNIVERSITY OF VAVUNIYA · IT CENTRE
            </span>

            <h1>
              Reserve Your
              <span> Computer</span>
            </h1>

            <p>
              Secure your workspace in just a few steps.
              Choose your preferred date, time and computer
              before visiting the IT Centre.
            </p>

            <div className="booking-hero__features">

              <span>
                <ShieldCheck size={17} />
                Secure Reservation
              </span>

              <span>
                <Clock3 size={17} />
                Real-time Availability
              </span>

            </div>

          </div>

          <div className="booking-hero__visual">
            <div className="booking-hero__circle">

              <Monitor size={85} strokeWidth={1.3} />

              <div className="booking-hero__status">
                <span />
                Booking Open
              </div>

            </div>
          </div>

        </section>

        {/* BOOKING FORM */}

        <form
          className="booking-layout"
          onSubmit={handleSubmit}
          noValidate
        >

          <div className="booking-main">

            {/* STEP 01 - DATE AND TIME */}

            <section className="booking-panel">

              <div className="booking-section-heading">

                <div className="booking-section-icon">
                  <CalendarDays size={21} />
                </div>

                <div>
                  <span>STEP 01</span>
                  <h2>Select Date & Time</h2>
                  <p>Choose when you need the computer.</p>
                </div>

              </div>

              <div className="booking-fields">

                <div className="booking-field">

                  <label htmlFor="b-date">
                    Reservation Date
                  </label>

                  <div className="booking-input-wrapper">

                    <CalendarDays size={19} />

                    <input
                      id="b-date"
                      type="date"
                      min={todayLocal()}
                      value={form.date}
                      onChange={update('date')}
                      required
                    />

                  </div>

                </div>

                <div className="booking-field">

                  <label htmlFor="b-start">
                    Start Time
                  </label>

                  <div className="booking-input-wrapper">

                    <Clock3 size={19} />

                    <select
                      id="b-start"
                      value={form.startTime}
                      onChange={update('startTime')}
                    >
                      {START_OPTIONS
                        .filter(
                          (time) => time >= '07:30' && time < '20:30'
                        )
                        .map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                    </select>

                  </div>

                </div>

                <div className="booking-field">

                  <label htmlFor="b-end">
                    End Time
                  </label>

                  <div className="booking-input-wrapper">

                    <Clock3 size={19} />

                    <select
                      id="b-end"
                      value={form.endTime}
                      onChange={update('endTime')}
                    >
                      {END_OPTIONS
                        .filter((time) => time <= '20:30')
                        .map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                    </select>

                  </div>

                </div>

              </div>

              {slotError ? (

                <div className="booking-alert">
                  {slotError}
                </div>

              ) : (

                <div className="booking-duration">

                  <Clock3 size={17} />

                  <span>
                    Booking Duration:
                    {' '}
                    <strong>
                      {durationLabel(
                        form.startTime,
                        form.endTime
                      )}
                    </strong>
                  </span>

                  <span className="booking-duration__hours">
                    07:30 AM – 08:30 PM
                  </span>

                </div>

              )}

            </section>

            {/* STEP 02 - COMPUTER SELECTION */}

            <section className="booking-panel">

              <div className="booking-section-heading">

                <div className="booking-section-icon">
                  <Monitor size={21} />
                </div>

                <div>
                  <span>STEP 02</span>
                  <h2>Choose Your Computer</h2>
                  <p>Select one available computer.</p>
                </div>

              </div>

              <div className="booking-availability">

                <div>
                  <span className="booking-live-dot" />
                  Live Availability
                </div>

                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  disabled={loadingOptions || Boolean(slotError)}
                >
                  <RefreshCw
                    size={15}
                    className={loadingOptions ? 'booking-spin' : ''}
                  />
                  Refresh
                </button>

              </div>

              {loadingOptions && (

                <div className="booking-empty">

                  <RefreshCw
                    size={28}
                    className="booking-spin"
                  />

                  <strong>Checking available computers...</strong>

                  <span>Please wait a moment.</span>

                </div>

              )}

              {optionsError && (

                <div className="booking-alert">
                  {optionsError}
                </div>

              )}

              {!loadingOptions &&
                !optionsError &&
                !slotError &&
                options.length === 0 && (

                  <div className="booking-empty">

                    <Monitor size={35} />

                    <strong>No computers available</strong>

                    <span>
                      Please select another date or time.
                    </span>

                  </div>

                )}

              {!slotError && !loadingOptions && (

                <div
                  className="booking-pc-grid"
                  role="radiogroup"
                  aria-label="Available computers"
                >

                  {options.map((item) => {

                    const active =
                      item.code === form.resourceCode;

                    return (

                      <button
                        key={item._id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`booking-pc-card ${
                          active
                            ? 'booking-pc-card--selected'
                            : ''
                        }`}
                        onClick={() => {

                          setSubmitError('');

                          setForm((previous) => ({
                            ...previous,
                            resourceCode: item.code,
                          }));

                        }}
                      >

                        <div className="booking-pc-card__top">

                          <div className="booking-pc-card__icon">
                            <Monitor size={25} />
                          </div>

                          {active ? (

                            <CheckCircle2
                              size={22}
                              className="booking-pc-card__check"
                            />

                          ) : (

                            <span className="booking-pc-card__available">
                              Available
                            </span>

                          )}

                        </div>

                        <h3>{getPcDisplayName(item)}</h3>

                        <p>IT Centre · Standard PC</p>

                        <div className="booking-pc-card__spec">

                          <Cpu size={14} />

                          <span>{shortSpec(item)}</span>

                        </div>

                        <div className="booking-pc-card__bottom">

                          {active
                            ? 'Selected'
                            : 'Select Computer'}

                          <ArrowRight size={15} />

                        </div>

                      </button>

                    );

                  })}

                </div>

              )}

            </section>

            {/* STEP 03 - PURPOSE */}

            <section className="booking-panel">

              <div className="booking-section-heading">

                <div className="booking-section-icon">
                  <MemoryStick size={21} />
                </div>

                <div>
                  <span>STEP 03</span>
                  <h2>Booking Purpose</h2>
                  <p>Tell us what you will use the computer for.</p>
                </div>

              </div>

              <div className="booking-field">

                <label htmlFor="b-purpose">

                  Purpose of Reservation

                  <span className="booking-optional">
                    Optional
                  </span>

                </label>

                <textarea
                  id="b-purpose"
                  maxLength={120}
                  rows={3}
                  placeholder="e.g. Assignment, project development, programming practice..."
                  value={form.purpose}
                  onChange={(event) => {

                    setSubmitError('');

                    setForm((previous) => ({
                      ...previous,
                      purpose: event.target.value,
                    }));

                  }}
                />

                <span className="booking-character-count">
                  {form.purpose.length}/120 characters
                </span>

              </div>

            </section>

            {submitError && (

              <div className="booking-alert" role="alert">
                {submitError}
              </div>

            )}

          </div>

          {/* BOOKING SUMMARY */}

          <aside className="booking-sidebar">

            <div className="booking-summary">

              <div className="booking-summary__header">

                <span>YOUR RESERVATION</span>

                <CalendarCheck size={23} />

              </div>

              <h2>Booking Summary</h2>

              <p className="booking-summary__description">
                Review your reservation details before confirming.
              </p>

              <div className="booking-summary__divider" />

              <div className="booking-summary__item">

                <span>Date</span>

                <strong>
                  {form.date
                    ? formatDate(form.date)
                    : 'Not selected'}
                </strong>

              </div>

              <div className="booking-summary__item">

                <span>Start Time</span>

                <strong>{form.startTime}</strong>

              </div>

              <div className="booking-summary__item">

                <span>End Time</span>

                <strong>{form.endTime}</strong>

              </div>

              <div className="booking-summary__item">

                <span>Duration</span>

                <strong>
                  {durationLabel(
                    form.startTime,
                    form.endTime
                  )}
                </strong>

              </div>

              <div className="booking-summary__item">

                <span>Computer</span>

                <strong className="booking-summary__pc">

                  {selected
                    ? getPcDisplayName(selected)
                    : 'Not selected'}

                </strong>

              </div>

              <div className="booking-summary__divider" />

              <div className="booking-summary__location">

                <div>
                  <Monitor size={20} />
                </div>

                <span>

                  <strong>IT Centre Lab</strong>

                  <small>University of Vavuniya</small>

                </span>

              </div>

              <button
                type="submit"
                className="booking-confirm-btn"
                disabled={
                  submitting ||
                  Boolean(slotError) ||
                  !selected ||
                  loadingOptions
                }
              >

                {submitting ? (

                  <>
                    <RefreshCw
                      size={18}
                      className="booking-spin"
                    />

                    Processing...
                  </>

                ) : (

                  <>
                    <CalendarCheck size={18} />

                    Confirm Booking

                    <ArrowRight size={17} />
                  </>

                )}

              </button>

              <div className="booking-summary__secure">

                <ShieldCheck size={16} />

                Secure reservation system

              </div>

              <p className="booking-summary__note">
                Your reservation is confirmed only after successful submission.
              </p>

            </div>

          </aside>

        </form>

      </div>

    </div>
  );
}