import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Database, Server } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

export default function ModuleStarterPage({
  eyebrow,
  title,
  description,
  endpoint,
  plannedFeatures = [],
}) {
  return (
    <div className="container page-shell">
      <div className="page-header-banner">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h1 style={{ marginBlockStart: '0.6rem' }}>{title}</h1>
          <p style={{ color: 'var(--text-secondary)', marginBlockStart: '0.4rem', maxInlineSize: '60ch' }}>
            {description}
          </p>
        </div>
        <StatusBadge status="available" customLabel="Frontend Route Ready" />
      </div>

      <section className="surface-card starter-panel" aria-labelledby="module-details-heading">
        <h2 id="module-details-heading">Module Scaffold &amp; Planned Integration</h2>
        <div className="starter-panel__meta">
          <span className="status-badge status-badge--maintenance">
            <Server size={14} aria-hidden="true" />
            <span className="mono">Express API: {endpoint}</span>
          </span>
          <span className="status-badge status-badge--available">
            <Database size={14} aria-hidden="true" />
            <span>MongoDB Backed</span>
          </span>
        </div>

        <ul className="tier-software-list" style={{ display: 'grid', gap: '0.5rem', color: 'var(--text-secondary)' }}>
          {plannedFeatures.map((item) => (
            <li key={item}>• {item}</li>
          ))}
        </ul>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)', paddingBlockStart: '0.5rem' }}>
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Homepage</span>
          </Link>
          <Link to="/book" className="btn btn-primary">
            <span>Go to Seat &amp; PC Booking</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
