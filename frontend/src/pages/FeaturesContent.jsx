import React from 'react';
import { Link } from 'react-router-dom';

import {
  ArrowRight,
  Monitor,
  CalendarCheck,
  Clock,
  QrCode,
  History,
  Armchair,
  ShieldCheck,
  LayoutDashboard,
  Users,
  Settings,
  BarChart3,
  CheckCircle2,
  Zap,
  Star,
  Laptop,
  Sparkles,
} from 'lucide-react';

import './Features.css';

// ======================================
// STUDENT FEATURES
// ======================================

const studentFeatures = [
  {
    icon: Monitor,
    title: 'Real-time Availability',
    description:
      'Check available computers and seats instantly before visiting the IT Centre.',
    tag: 'Live Updates',
    to: '/pcs',
  },
  {
    icon: CalendarCheck,
    title: 'Easy Online Reservations',
    description:
      'Reserve your preferred computer online without waiting in queues.',
    tag: 'Quick Booking',
    to: '/book',
  },
  {
    icon: Clock,
    title: 'Flexible Booking',
    description:
      'Choose your preferred date and time according to your academic needs.',
    tag: 'Time Saving',
    to: '/book',
  },
  {
    icon: QrCode,
    title: 'QR Code Check-in',
    description:
      'Use the IT Centre QR code to conveniently check in and check out.',
    tag: 'Smart Access',
    to: '/qr-scanner',
  },
  {
    icon: History,
    title: 'Booking History',
    description:
      'View your previous and upcoming computer reservations in one place.',
    tag: 'Easy Tracking',
    to: '/my-bookings',
  },
  {
    icon: Armchair,
    title: 'Seat Availability',
    description:
      'Check available study seats before arriving at the IT Centre.',
    tag: 'Convenient',
    to: '/seats',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Student Access',
    description:
      'Access your personal dashboard through secure student authentication.',
    tag: 'Secure System',
    to: '/login',
  },
  {
    icon: Laptop,
    title: 'Computer Information',
    description:
      'Explore computer availability and resource information easily.',
    tag: 'Smart Access',
    to: '/pcs',
  },
];

// ======================================
// ADMIN FEATURES
// ======================================

const adminFeatures = [
  {
    icon: LayoutDashboard,
    title: 'Admin Dashboard',
    description:
      'Monitor important IT Centre activities and system information from one dashboard.',
    tag: 'Central Control',
  },
  {
    icon: CalendarCheck,
    title: 'Booking Management',
    description:
      'View and manage student bookings and reservation activities.',
    tag: 'Easy Management',
  },
  {
    icon: Monitor,
    title: 'Computer Management',
    description:
      'Monitor computer availability and manage computer maintenance status.',
    tag: 'Resource Control',
  },
  {
    icon: Users,
    title: 'Student Management',
    description:
      'View registered students and access their booking information.',
    tag: 'Student Records',
  },
];

// ======================================
// WHY CHOOSE US
// ======================================

const benefits = [
  'Save valuable time',
  'Easy online reservations',
  'Better computer management',
  'Convenient student experience',
];

// ======================================
// MAIN COMPONENT
// ======================================

export default function FeaturesContent() {
  return (
    <div className="features-page">

      {/* ================================= */}
      {/* HERO SECTION */}
      {/* ================================= */}

      <section className="features-hero">

        <div className="features-hero-content">

          <span className="features-eyebrow">
            <Sparkles size={16} />
            SMART UNIVERSITY IT CENTRE
          </span>

          <h1>
            Powerful Features for a
            <span> Smarter IT Centre</span>
          </h1>

          <p>
            Discover a smarter way to access university
            computer facilities, manage reservations and
            improve your IT Centre experience.
          </p>

          <div className="features-hero-buttons">

            <Link to="/register" className="features-primary-btn">
              Get Started
              <ArrowRight size={18} />
            </Link>

            <Link to="/pcs" className="features-secondary-btn">
              Explore Computers
            </Link>

          </div>

        </div>

      </section>

      {/* ================================= */}
      {/* STUDENT FEATURES */}
      {/* ================================= */}

      <section className="features-section">

        <div className="features-section-heading">

          <span className="features-label">
            STUDENT FEATURES
          </span>

          <div className="heading-row">

            <h2>
              Everything Made Easy for You
            </h2>

          </div>

          <p>
            Enjoy convenient access to IT Centre facilities
            with smart and student-friendly features.
          </p>

        </div>

        <div className="features-grid">

          {studentFeatures.map((feature, index) => {

            const Icon = feature.icon;

            return (
              <article
                className="feature-card"
                key={feature.title}
                style={{
                  animationDelay: `${index * 0.08}s`,
                }}
              >

                <div className="feature-card-icon">

                  <Icon size={27} />

                </div>

                <span className="feature-tag">
                  {feature.tag}
                </span>

                <h3>
                  {feature.title}
                </h3>

                <p>
                  {feature.description}
                </p>

                <Link
                  to={feature.to}
                  className="feature-card-link"
                >
                  Explore Feature
                  <ArrowRight size={16} />
                </Link>

              </article>
            );

          })}

        </div>

      </section>

      {/* ================================= */}
      {/* ADMIN FEATURES */}
      {/* ================================= */}

      <section className="features-section admin-features-section">

        <div className="features-section-heading">

          <span className="features-label">
            ADMINISTRATOR FEATURES
          </span>

          <h2>
            Powerful Tools for Better Management
          </h2>

          <p>
            Help administrators manage IT Centre operations
            efficiently through a centralized platform.
          </p>

        </div>

        <div className="features-grid admin-features-grid">

          {adminFeatures.map((feature, index) => {

            const Icon = feature.icon;

            return (
              <article
                className="feature-card admin-feature-card"
                key={feature.title}
                style={{
                  animationDelay: `${index * 0.08}s`,
                }}
              >

                <div className="feature-card-icon">

                  <Icon size={27} />

                </div>

                <span className="feature-tag">
                  {feature.tag}
                </span>

                <h3>
                  {feature.title}
                </h3>

                <p>
                  {feature.description}
                </p>

              </article>
            );

          })}

        </div>

      </section>

      {/* ================================= */}
      {/* WHY CHOOSE US */}
      {/* ================================= */}

      <section className="why-section">

        <div className="why-content">

          <span className="why-label">
            WHY CHOOSE US?
          </span>

          <h2>
            A Smarter Way to
            <span> Manage Your IT Centre</span>
          </h2>

          <p>
            Our system connects students and administrators
            through a simple, modern and efficient platform.
          </p>

          <ul className="benefit-list">

            {benefits.map((benefit) => (

              <li key={benefit}>

                <CheckCircle2 size={20} />

                <span>
                  {benefit}
                </span>

              </li>

            ))}

          </ul>

        </div>

        {/* RIGHT SIDE VISUAL */}

        <div className="why-visual">

          <div className="visual-circle">

            <div className="visual-inner">

              <div className="visual-monitor">

                <Monitor size={58} />

              </div>

              <h3>
                SMART
              </h3>

              <h4>
                IT CENTRE
              </h4>

              <div className="visual-line" />

              <span className="visual-caption">
                UNIVERSITY OF VAVUNIYA
              </span>

            </div>

          </div>

          {/* REAL-TIME CARD */}

          <div className="floating-card floating-top">

            <span className="floating-icon">
              <Zap size={20} />
            </span>

            <strong>
              Real-time Updates
            </strong>

          </div>

          {/* RESERVATION CARD */}

          <div className="floating-card floating-bottom">

            <span className="floating-icon">
              <CheckCircle2 size={20} />
            </span>

            <strong>
              Easy Reservations
            </strong>

          </div>

          {/* DECORATIVE ELEMENTS */}

          <div className="why-decoration why-decoration-one" />

          <div className="why-decoration why-decoration-two" />

        </div>

      </section>

      {/* ================================= */}
      {/* CALL TO ACTION */}
      {/* ================================= */}

      <section className="features-cta">

        <div className="features-cta-icon">

          <RocketIcon />

        </div>

        <span className="features-label">
          GET STARTED TODAY
        </span>

        <h2>
          Ready for a Smarter IT Centre Experience?
        </h2>

        <p>
          Join the Smart University IT Centre Management
          System and enjoy convenient access to university
          computer facilities.
        </p>

        <div className="features-cta-buttons">

          <Link
            to="/register"
            className="features-primary-btn"
          >
            Create Student Account
            <ArrowRight size={18} />
          </Link>

          <Link
            to="/login"
            className="features-secondary-btn"
          >
            Student Login
          </Link>

        </div>

      </section>

    </div>
  );
}

// ======================================
// ROCKET ICON
// ======================================

function RocketIcon() {
  return <Zap size={35} />;
}