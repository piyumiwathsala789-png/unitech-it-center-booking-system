import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import PhotoWithFallback from '../components/PhotoWithFallback';
import { CENTER_HOURS } from '../data/itCenterData';
import { BuildingIllustration } from '../components/HomeIllustrations';
import { ABOUT, CONTACT, FEATURES, HOW_IT_WORKS } from '../data/homeContent';
import './HomeSections.css';

function SectionHeader({ eyebrow, title, subtitle, id }) {
  return (
    <header className="hs-header">
      <span className="hs-eyebrow">{eyebrow}</span>
      <h2 id={id} className="hs-title">{title}</h2>
      {subtitle && <p className="hs-subtitle">{subtitle}</p>}
    </header>
  );
}

export function AboutSection() {
  return (
    <section id="about" className="container hs-section" aria-labelledby="about-heading">
      <div className="hs-about">
        <div className="hs-about__media">
                    <PhotoWithFallback
  src="/images/university-building.jpg"
  alt="University of Vavuniya Building"
>
  <BuildingIllustration />
</PhotoWithFallback>
          <p className="hs-about__badge">
            <Clock size={16} aria-hidden="true" />
            <span>Open for bookings 07:30 – 20.30</span>
          </p>
        </div>

        <div className="hs-about__copy">
          <span className="hs-eyebrow">{ABOUT.eyebrow}</span>
          <h2 id="about-heading" className="hs-title hs-title--left">
            {ABOUT.title}
          </h2>
          {ABOUT.paragraphs.map((text) => (
            <p key={text} className="hs-about__text">
              {text}
            </p>
          ))}

          <ul className="hs-about__list">
            {ABOUT.highlights.map((item) => (
              <li key={item}>
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <ul className="hs-about__facts">
            {ABOUT.facts.map(({ value, label }) => (
              <li key={label}>
                <strong>{value}</strong>
                <span>{label}</span>
              </li>
            ))}
          </ul>

          <div className="hs-about__actions">
            <Link to="/book" className="btn btn-primary">
              <span>Book a seat or PC</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/pcs" className="btn btn-secondary">
              Check availability
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" className="container hs-section" aria-labelledby="features-heading">
      <SectionHeader
        id="features-heading"
        eyebrow="Features"
        title="Everything you need to use the IT Center smartly"
        subtitle="No more walking across campus to find every seat taken. Check, reserve and manage your sessions online."
      />
      <ul className="hs-features">
        {FEATURES.map(({ id, title, text, Icon, status }) => (
          <li key={id} className="hs-feature">
            <span className="hs-feature__icon">
              <Icon size={24} aria-hidden="true" />
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
            {status === 'soon' && <span className="hs-badge">Coming soon</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="container hs-section" aria-labelledby="how-heading">
      <SectionHeader
        id="how-heading"
        eyebrow="How it works"
        title="Four simple steps"
        subtitle="From checking availability to sitting at your reserved computer."
      />
      <ol className="hs-steps">
        {HOW_IT_WORKS.map(({ title, text, Icon, to }, index) => (
          <li key={title} className="hs-step">
            <span className="hs-step__number" aria-hidden="true">{index + 1}</span>
            <span className="hs-step__icon">
              <Icon size={26} aria-hidden="true" />
            </span>
            <h3>
              <Link to={to}>{title}</Link>
            </h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}



export function ContactSection() {
  return (
    <section id="contact" className="container hs-section" aria-labelledby="contact-heading">
      <SectionHeader
        id="contact-heading"
        eyebrow="Contact"
        title="Visit or contact the IT Center"
        subtitle="Our help desk can assist with accounts, bookings and lab access."
      />
      <div className="hs-contact">
        <article className="hs-contact__card">
          <h3>
            <Clock size={18} aria-hidden="true" /> Opening hours
          </h3>
          <ul className="hs-hours">
            {CENTER_HOURS.map((row) => (
              <li key={row.day}>
                <span>{row.day}</span>
                <strong>{row.hours}</strong>
              </li>
            ))}
          </ul>
        </article>

        <article className="hs-contact__card">
          <h3>Help desk</h3>
          <ul className="hs-info">
            <li>
              <MapPin size={18} aria-hidden="true" />
              <span>{CONTACT.location}</span>
            </li>
            <li>
              <Mail size={18} aria-hidden="true" />
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </li>
            <li>
              <Phone size={18} aria-hidden="true" />
              <span>{CONTACT.phone}</span>
            </li>
          </ul>
        </article>
      </div>
    </section>
  );
}
