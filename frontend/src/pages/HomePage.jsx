import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Armchair,
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Facebook,
  GraduationCap,
  Landmark,
  Linkedin,
  Mail,
  Monitor,
  Rocket,
  Star,
  Users,
  Youtube,
  Zap,
} from 'lucide-react';

import PhotoWithFallback from '../components/PhotoWithFallback';

import {
  BuildingIllustration,
  LabIllustration,
} from '../components/HomeIllustrations';

import {
  AboutSection,
  ContactSection,
  HowItWorksSection,
} from './HomeSections';

import FeaturesContent from './FeaturesContent';
import { SOCIAL } from '../data/homeContent';
import { useAuth } from '../context/AuthContext';
import { labApi } from '../services/api';

import './HomePage.css';
import './HomeLanding.css';


const QUICK_ACCESS = [
  {
    to: '/seats',
    label: 'Check Seats',
    Icon: Armchair,
    tone: 'blue',
  },
  {
    to: '/pcs',
    label: 'Check Computers',
    Icon: Monitor,
    tone: 'green',
  },
  {
    to: '/book',
    label: 'Make Reservation',
    Icon: CalendarCheck,
    tone: 'violet',
  },
  {
    to: '/my-bookings',
    label: 'My Bookings',
    Icon: ClipboardList,
    tone: 'orange',
  },
];


const WHY_CHOOSE_US = [
  'Real-time Availability',
  'Easy Reservation Process',
  'User Friendly Interface',
  'Manage Resources Efficiently',
];


function pad(n) {
  return String(n).padStart(2, '0');
}


function localDate(offsetDays = 0) {
  const d = new Date();

  d.setDate(d.getDate() + offsetDays);

  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}


/* Current IT Centre availability window */
function currentWindow() {
  const now = new Date();

  const minutes =
    now.getHours() * 60 + now.getMinutes();

  const open = 7 * 60 + 30;
  const close = 20 * 60;

  const toTime = (m) =>
    `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

  // Before opening
  if (minutes < open) {
    return {
      date: localDate(0),
      startTime: '07:30',
      endTime: '20:00',
      caption: 'when we open (07:30)',
    };
  }

  // During opening hours
  if (minutes < close) {
    const start = Math.floor(minutes / 30) * 30;
    const end = Math.min(start + 60, close);

    return {
      date: localDate(0),
      startTime: toTime(start),
      endTime: toTime(end),
      caption: 'right now',
    };
  }

  // After closing
  return {
    date: localDate(1),
    startTime: '07:30',
    endTime: '20:00',
    caption: 'when we open (07:30)',
  };
}


/* Load live homepage statistics */
function useHomeStats() {
  const [stats, setStats] = useState({
    loading: true,
  });

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const win = currentWindow();

        const query =
          `?date=${win.date}` +
          `&startTime=${win.startTime}` +
          `&endTime=${win.endTime}`;

        const [seats, pcs, center] =
          await Promise.allSettled([
            labApi.getSeats(query),
            labApi.getPcs(query),
            labApi.getStats(),
          ]);

        if (cancelled) return;

        setStats({
          loading: false,
          caption: win.caption,

          seats:
            seats.status === 'fulfilled'
              ? seats.value.summary
              : null,

          pcs:
            pcs.status === 'fulfilled'
              ? pcs.value.summary
              : null,

          center:
            center.status === 'fulfilled'
              ? center.value
              : null,
        });
      } catch {
        if (!cancelled) {
          setStats({
            loading: false,
            caption: 'Live availability',
            seats: null,
            pcs: null,
            center: null,
          });
        }
      }
    };

    load();

    // Refresh every minute
    const id = setInterval(load, 60000);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return stats;
}


function ratio(summary) {
  return summary
    ? `${summary.available} / ${summary.total}`
    : '—';
}


/* HOME PAGE */
export default function HomePage() {
  const { isAuthenticated } = useAuth();

  const stats = useHomeStats();

  const statItems = [
    {
      label: 'Available Seats',
      value: ratio(stats.seats),
      caption: stats.caption,
      Icon: Armchair,
      tone: 'blue',
    },
    {
      label: 'Available Computers',
      value: ratio(stats.pcs),
      caption: stats.caption,
      Icon: Monitor,
      tone: 'green',
    },
    {
      label: "Today's Bookings",
      value: stats.center
        ? stats.center.todaysBookings
        : '—',
      caption: 'confirmed so far',
      Icon: CalendarDays,
      tone: 'violet',
    },
    {
      label: 'Total Students',
      value: stats.center
        ? stats.center.totalStudents
        : '—',
      caption: 'registered',
      Icon: Users,
      tone: 'orange',
    },
  ];

  const noLiveData =
    !stats.loading &&
    !stats.seats &&
    !stats.pcs &&
    !stats.center;

  return (
    <div className="hl-page">

      {/* HERO SECTION */}
      <section
        className="hl-hero"
        aria-labelledby="hero-heading"
      >
        <div className="container hl-hero__grid">

          <div className="hl-hero__copy">

            <span className="hl-hero__eyebrow">
              Smart University
            </span>

            <h1
              id="hero-heading"
              className="hl-hero__title"
            >
              IT Center Management{' '}
              <span className="hl-hero__accent">
                System
              </span>
            </h1>

            <p className="hl-hero__text">
              Check availability, reserve seats and computers,
              and manage IT Center resources easily!
            </p>

            <div className="hl-hero__actions">

              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="hl-btn hl-btn--primary"
              >
                <Rocket size={17} aria-hidden="true" />

                <span>
                  {isAuthenticated
                    ? 'Go to Dashboard'
                    : 'Get Started'}
                </span>

                <ArrowRight size={16} aria-hidden="true" />
              </Link>

              <Link
                to="/pcs"
                className="hl-btn hl-btn--outline"
              >
                <Monitor size={17} aria-hidden="true" />

                <span>
                  Check Availability
                </span>
              </Link>

            </div>
          </div>


          {/* HERO IMAGE */}
          <div className="hl-hero__media">

            <PhotoWithFallback
              src="/images/it-centre.jpg"
              alt="University of Vavuniya IT Center computer lab"
              className="hl-hero__photo"
            >
              <LabIllustration />
            </PhotoWithFallback>

          </div>

        </div>
      </section>


      {/* LIVE STATISTICS */}
      <section
        className="container hl-stats-wrap"
        aria-label="IT Center at a glance"
      >

        <ul className="hl-stats">

          {statItems.map(
            ({ label, value, caption, Icon, tone }) => (
              <li
                key={label}
                className="hl-stat"
              >

                <span
                  className={`hl-stat__icon hl-tone--${tone}`}
                >
                  <Icon
                    size={24}
                    aria-hidden="true"
                  />
                </span>

                <div>

                  <p className="hl-stat__label">
                    {label}
                  </p>

                  <p className="hl-stat__value">
                    {value}
                  </p>

                  <p className="hl-stat__caption">
                    {caption}
                  </p>

                </div>

              </li>
            )
          )}

        </ul>

        {noLiveData && (
          <p
            className="hl-note"
            role="status"
          >
            Live numbers are unavailable right now.
            Please make sure the backend server is running.
          </p>
        )}

      </section>


      {/* ABOUT AND QUICK ACCESS CARDS */}
      <section
        id="overview"
        className="container hl-cards"
        aria-label="About and quick access"
      >

        {/* ABOUT CARD */}
        <article className="hl-card">

          <header className="hl-card__head">

            <Landmark
              size={18}
              aria-hidden="true"
            />

            <h2>
              About Our IT Center
            </h2>

          </header>

          <div className="hl-card__body hl-about">

            <div>

              <p>
                The University IT Center provides modern
                computer facilities for students. Our Smart
                Management System helps you easily check
                availability and make reservations for seats
                and computers.
              </p>

              <a
                href="#about"
                className="hl-btn hl-btn--small"
              >
                Learn More

                <ArrowRight
                  size={14}
                  aria-hidden="true"
                />
              </a>

            </div>

            <div className="hl-about__photo">

              <PhotoWithFallback
                src="/images/university-building.jpg"
                alt="University of Vavuniya Building"
              >
                <BuildingIllustration />
              </PhotoWithFallback>

            </div>

          </div>

        </article>


        {/* QUICK ACCESS CARD */}
        <article className="hl-card">

          <header className="hl-card__head">

            <Zap
              size={18}
              aria-hidden="true"
            />

            <h2>
              Quick Access
            </h2>

          </header>

          <div className="hl-card__body">

            <ul className="hl-quick">

              {QUICK_ACCESS.map(
                ({ to, label, Icon, tone }) => (
                  <li key={to}>

                    <Link
                      to={to}
                      className={`hl-quick__tile hl-quick__tile--${tone}`}
                    >

                      <Icon
                        size={22}
                        aria-hidden="true"
                      />

                      <span>
                        {label}
                      </span>

                    </Link>

                  </li>
                )
              )}

            </ul>

          </div>

        </article>


        {/* WHY CHOOSE US CARD */}
        <article className="hl-card">

          <header className="hl-card__head">

            <Star
              size={18}
              aria-hidden="true"
            />

            <h2>
              Why Choose Us?
            </h2>

          </header>

          <div className="hl-card__body hl-why">

            <ul className="hl-why__list">

              {WHY_CHOOSE_US.map((item) => (
                <li key={item}>

                  <CheckCircle2
                    size={18}
                    aria-hidden="true"
                  />

                  <span>
                    {item}
                  </span>

                </li>
              ))}

            </ul>

            <span
              className="hl-why__badge"
              aria-hidden="true"
            >
              <GraduationCap size={54} />
            </span>

          </div>

        </article>

      </section>


      {/* ABOUT SECTION */}
      <AboutSection />


      {/* FEATURES SECTION */}
      <FeaturesContent />


      {/* HOW IT WORKS SECTION */}
      <HowItWorksSection />


      {/* CONTACT SECTION */}
      <ContactSection />


      {/* FOOTER */}
      <div className="hl-tagline">

        <div className="container hl-tagline__inner">

          <p className="hl-tagline__copy">
            © 2026 Smart University IT Center Management
            System | University of Vavuniya
          </p>

          <p className="hl-tagline__motto">
            Smart Solutions for a Smarter Campus...
          </p>

          <ul
            className="hl-social"
            aria-label="Social media"
          >

            {SOCIAL.map(({ label, href }) => {

              const Icon = {
                Facebook,
                YouTube: Youtube,
                LinkedIn: Linkedin,
                Email: Mail,
              }[label];

              if (!Icon) return null;

              return (
                <li key={label}>

                  <a
                    href={href}
                    aria-label={label}
                    target={
                      href.startsWith('http')
                        ? '_blank'
                        : undefined
                    }
                    rel="noopener noreferrer"
                  >

                    <Icon
                      size={16}
                      aria-hidden="true"
                    />

                  </a>

                </li>
              );
            })}

          </ul>

        </div>

      </div>

    </div>
  );
}