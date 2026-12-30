import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  RefreshCw,
  Monitor,
  Search,
  CalendarDays,
  Clock3,
  MapPin,
  Cpu,
  CheckCircle2,
  XCircle,
  Wrench,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';

import StatusBadge from '../components/StatusBadge';
import useDebouncedValue from '../hooks/useDebouncedValue';
import useZones from '../hooks/useZones';
import { labApi } from '../services/api';

import {
  END_OPTIONS,
  START_OPTIONS,
  todayLocal,
  toMinutes,
  minutesToTime,
  validateSlot,
} from '../utils/dates';

import './PcAvailability.css';

const PAGE_CONFIG = {
  seat: {
    eyebrow: 'Live Floor Map',
    title: 'Seat Availability',
    description:
      'See which quiet study seats and dual-monitor docks are free for the date and time you choose. The list refreshes automatically.',
    fetcher: (query) => labApi.getSeats(query),
    tiers: [{ value: 'quiet-dock', label: 'Dual-monitor dock' }],
    bookLabel: 'Book this seat',
  },

  pc: {
    eyebrow: 'SMART COMPUTER FACILITIES',
    title: 'Computer Availability',
    description:
      'Find available desktop computers, explore their specifications and installed software, and reserve your workstation easily.',
    fetcher: (query) => labApi.getPcs(query),
    tiers: [
      { value: 'standard-pc', label: 'Standard PC' },
      { value: 'gpu-workstation', label: 'GPU workstation' },
    ],
    bookLabel: 'Book This PC',
  },
};

const REFRESH_MS = 30000;

/* PC display name - Match Live Lab naming */
function getPcDisplayName(item) {
  if (item.label) {
    return item.label;
  }

  if (item.resource?.label) {
    return item.resource.label;
  }

  const match = String(item.code || '').match(/^PC-B(\d+)$/i);

  if (match) {
    return `PC-${match[1].padStart(2, '0')}`;
  }

  return item.code;
}

function specLines(item) {
  const s = item.specs || {};

  if (item.resourceType === 'pc') {
    return [
      [s.cpu, s.ram, s.gpu].filter(Boolean).join(' • '),
      s.storage,
    ].filter(Boolean);
  }

  return [s.display, s.dockPower].filter(Boolean);
}

function tierLabel(tier) {
  if (tier === 'gpu-workstation') return 'GPU workstation';
  if (tier === 'standard-pc') return 'Standard PC';

  return 'Dual-monitor dock';
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className={`pc-stat-card pc-stat-card--${color}`}>
      <div className="pc-stat-card__icon">
        <Icon size={23} />
      </div>

      <div className="pc-stat-card__content">
        <span>{label}</span>
        <strong>{value ?? '—'}</strong>
      </div>
    </div>
  );
}

export default function AvailabilityPage({ type = 'pc' }) {
  const config = PAGE_CONFIG[type];
  const isPcPage = type === 'pc';

  const zones = useZones();

  const [filters, setFilters] = useState({
    date: todayLocal(),
    startTime: '09:00',
    endTime: '11:00',
    zone: '',
    tier: '',
    search: '',
  });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);

  const debouncedSearch = useDebouncedValue(filters.search);
  const slotError = validateSlot(filters);

  const load = useCallback(
    async (silent = false) => {
      if (slotError) return;

      if (!silent) {
        setLoading(true);
      }

      const params = new URLSearchParams({
        date: filters.date,
        startTime: filters.startTime,
        endTime: filters.endTime,
      });

      if (filters.zone) {
        params.set('zone', filters.zone);
      }

      if (filters.tier) {
        params.set('tier', filters.tier);
      }

      if (debouncedSearch.trim()) {
        params.set('search', debouncedSearch.trim());
      }

      try {
        const result = await config.fetcher(`?${params.toString()}`);

        setData(result);
        setError('');
        setUpdatedAt(new Date());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [
      config,
      filters.date,
      filters.startTime,
      filters.endTime,
      filters.zone,
      filters.tier,
      debouncedSearch,
      slotError,
    ]
  );

  useEffect(() => {
    load();

    const id = setInterval(() => load(true), REFRESH_MS);

    return () => clearInterval(id);
  }, [load]);

  const update = (field) => (event) => {
    const value = event.target.value;

    setFilters((prev) => {
      const next = {
        ...prev,
        [field]: value,
      };

      if (
        field === 'startTime' &&
        toMinutes(next.endTime) <= toMinutes(value)
      ) {
        next.endTime = minutesToTime(
          Math.min(toMinutes(value) + 120, 22 * 60)
        );
      }

      return next;
    });
  };

  const items = data?.items || [];
  const summary = data?.summary;

  // ==========================================
  // SEAT AVAILABILITY PAGE
  // ==========================================

  if (!isPcPage) {
    return (
      <div className="container page-shell">
        <div className="page-header-banner">
          <div>
            <span className="eyebrow">{config.eyebrow}</span>

            <h1 style={{ marginBlockStart: '0.6rem' }}>
              {config.title}
            </h1>

            <p
              style={{
                color: 'var(--text-secondary)',
                marginBlockStart: '0.4rem',
                maxInlineSize: '60ch',
              }}
            >
              {config.description}
            </p>
          </div>

          <Link to="/book" className="btn btn-primary">
            <span>Go to booking</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <form
          className="filter-bar surface-card"
          onSubmit={(e) => e.preventDefault()}
          aria-label="Availability filters"
        >
          <div className="field-group">
            <label className="field-label" htmlFor="f-date">
              Date
            </label>

            <input
              id="f-date"
              type="date"
              className="field-input"
              min={todayLocal()}
              value={filters.date}
              onChange={update('date')}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-start">
              From
            </label>

            <select
              id="f-start"
              className="field-input"
              value={filters.startTime}
              onChange={update('startTime')}
            >
              {START_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-end">
              To
            </label>

            <select
              id="f-end"
              className="field-input"
              value={filters.endTime}
              onChange={update('endTime')}
            >
              {END_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="f-zone">
              Lab zone
            </label>

            <select
              id="f-zone"
              className="field-input"
              value={filters.zone}
              onChange={update('zone')}
            >
              <option value="">All zones</option>

              {zones.map((z) => (
                <option key={z.code} value={z.code}>
                  {z.code} – {z.name}
                </option>
              ))}
            </select>
          </div>

          {config.tiers.length > 1 && (
            <div className="field-group">
              <label className="field-label" htmlFor="f-tier">
                Type
              </label>

              <select
                id="f-tier"
                className="field-input"
                value={filters.tier}
                onChange={update('tier')}
              >
                <option value="">All types</option>

                {config.tiers.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="field-group">
            <label className="field-label" htmlFor="f-search">
              Search
            </label>

            <input
              id="f-search"
              type="search"
              className="field-input"
              placeholder="Code, CPU, GPU or software"
              value={filters.search}
              onChange={update('search')}
            />
          </div>
        </form>

        {slotError && (
          <p className="form-alert" role="alert">
            {slotError}
          </p>
        )}

        {error && (
          <p className="form-alert" role="alert">
            {error}
          </p>
        )}

        {summary && !slotError && (
          <div className="stat-row" aria-live="polite">
            <span className="stat-chip">
              <strong>{summary.total}</strong> total
            </span>

            <span className="stat-chip stat-chip--available">
              <strong>{summary.available}</strong> available
            </span>

            <span className="stat-chip stat-chip--occupied">
              <strong>{summary.occupied}</strong> occupied
            </span>

            <span className="stat-chip stat-chip--maintenance">
              <strong>{summary.maintenance}</strong> maintenance
            </span>

            <span className="stat-chip__updated">
              <RefreshCw size={13} aria-hidden="true" />

              {updatedAt
                ? `Updated ${updatedAt.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : ''}
            </span>
          </div>
        )}

        {loading && !data && (
          <p className="state-box" role="status">
            Loading availability…
          </p>
        )}

        {!loading && !slotError && data && items.length === 0 && (
          <p className="state-box">
            No seats match these filters.
          </p>
        )}

        <ul className="resource-grid">
          {items.map((item) => {
            const status = item.availabilityStatus;

            const bookParams = new URLSearchParams({
              type,
              zone: item.zoneCode,
              date: filters.date,
              start: filters.startTime,
              end: filters.endTime,
              resource: item.code,
            });

            return (
              <li
                key={item._id || item.code}
                className={`resource-card surface-card resource-card--${status}`}
              >
                <div className="resource-card__head">
                  <div>
                    <h2 className="resource-card__code">
                      {item.code}
                    </h2>

                    <p className="resource-card__zone">
                      {item.zoneCode} · {tierLabel(item.tier)}
                    </p>
                  </div>

                  <StatusBadge status={status} />
                </div>

                <ul className="resource-card__specs">
                  {specLines(item).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>

                {item.software?.length > 0 && (
                  <ul
                    className="chip-list"
                    aria-label="Installed software"
                  >
                    {item.software.slice(0, 5).map((s) => (
                      <li key={s} className="chip">
                        {s}
                      </li>
                    ))}

                    {item.software.length > 5 && (
                      <li className="chip chip--more">
                        +{item.software.length - 5}
                      </li>
                    )}
                  </ul>
                )}

                {status === 'occupied' && item.activeSlot && (
                  <p className="resource-card__note">
                    Busy {item.activeSlot.startTime} –{' '}
                    {item.activeSlot.endTime}
                  </p>
                )}

                {status === 'maintenance' && item.maintenanceNote && (
                  <p className="resource-card__note">
                    {item.maintenanceNote}
                  </p>
                )}

                {status === 'available' ? (
                  <Link
                    to={`/book?${bookParams.toString()}`}
                    className="btn btn-primary btn-sm"
                  >
                    <span>{config.bookLabel}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled
                  >
                    Not available
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  // ==========================================
  // PC AVAILABILITY PAGE
  // ==========================================

  return (
    <div className="pc-availability-page">

      {/* HERO SECTION */}

      <section className="pc-hero">
        <div className="pc-container pc-hero__inner">

          <div className="pc-hero__content">
            <span className="pc-hero__eyebrow">
              <span className="pc-live-dot" />
              {config.eyebrow}
            </span>

            <h1>
              Find Your Perfect
              <span> Workstation</span>
            </h1>

            <p>{config.description}</p>

            <div className="pc-hero__actions">
              <a href="#pc-list" className="pc-hero__button">
                Explore Computers
                <ArrowRight size={17} />
              </a>

              <span className="pc-hero__refresh">
                <RefreshCw size={15} />
                Auto-updates every 30 seconds
              </span>
            </div>
          </div>

          <div className="pc-hero__visual">
            <div className="pc-hero__circle pc-hero__circle--one" />
            <div className="pc-hero__circle pc-hero__circle--two" />

            <div className="pc-hero__monitor">
              <Monitor size={105} strokeWidth={1.25} />
              <span className="pc-hero__monitor-dot" />
            </div>

            <div className="pc-floating-card pc-floating-card--top">
              <CheckCircle2 size={19} />
              <span>Smart Workstations</span>
            </div>

            <div className="pc-floating-card pc-floating-card--bottom">
              <Zap size={18} />
              <span>Easy Reservations</span>
            </div>
          </div>

        </div>
      </section>

      <main className="pc-container pc-main">

        {/* STATISTICS */}

        <section
          className="pc-stats"
          aria-label="Computer statistics"
        >
          <StatCard
            icon={Monitor}
            label="Total Computers"
            value={summary?.total}
            color="blue"
          />

          <StatCard
            icon={CheckCircle2}
            label="Available"
            value={summary?.available}
            color="green"
          />

          <StatCard
            icon={XCircle}
            label="Occupied"
            value={summary?.occupied}
            color="orange"
          />

          <StatCard
            icon={Wrench}
            label="Maintenance"
            value={summary?.maintenance}
            color="purple"
          />
        </section>

        {/* FILTER SECTION */}

        <section className="pc-filter-panel">

          <div className="pc-section-heading">
            <div>
              <span className="pc-section-eyebrow">
                FIND A COMPUTER
              </span>

              <h2>Search & Filter</h2>

              <p>
                Choose your preferred date, time and workstation.
              </p>
            </div>

            <SlidersHorizontal size={25} />
          </div>

          <form
            className="pc-filter-grid"
            onSubmit={(e) => e.preventDefault()}
            aria-label="Computer availability filters"
          >

            <div className="pc-field">
              <label htmlFor="f-date">
                <CalendarDays size={15} />
                Date
              </label>

              <input
                id="f-date"
                type="date"
                min={todayLocal()}
                value={filters.date}
                onChange={update('date')}
              />
            </div>

            <div className="pc-field">
              <label htmlFor="f-start">
                <Clock3 size={15} />
                From
              </label>

              <select
                id="f-start"
                value={filters.startTime}
                onChange={update('startTime')}
              >
                {START_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="pc-field">
              <label htmlFor="f-end">
                <Clock3 size={15} />
                To
              </label>

              <select
                id="f-end"
                value={filters.endTime}
                onChange={update('endTime')}
              >
                {END_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="pc-field">
              <label htmlFor="f-zone">
                <MapPin size={15} />
                Lab Zone
              </label>

              <select
                id="f-zone"
                value={filters.zone}
                onChange={update('zone')}
              >
                <option value="">All zones</option>

                {zones.map((z) => (
                  <option key={z.code} value={z.code}>
                    {z.code} – {z.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="pc-field">
              <label htmlFor="f-tier">
                <Cpu size={15} />
                Computer Type
              </label>

              <select
                id="f-tier"
                value={filters.tier}
                onChange={update('tier')}
              >
                <option value="">All types</option>

                {config.tiers.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="pc-field pc-field--search">
              <label htmlFor="f-search">
                <Search size={15} />
                Search Computer
              </label>

              <input
                id="f-search"
                type="search"
                placeholder="Search by code, CPU, GPU..."
                value={filters.search}
                onChange={update('search')}
              />
            </div>

          </form>

          {slotError && (
            <p className="pc-error" role="alert">
              {slotError}
            </p>
          )}

          {error && (
            <p className="pc-error" role="alert">
              {error}
            </p>
          )}

        </section>

        {/* COMPUTER LIST */}

        <section id="pc-list" className="pc-list-section">

          <div className="pc-list-heading">
            <div>
              <span className="pc-section-eyebrow">
                LIVE COMPUTER STATUS
              </span>

              <h2>Available Workstations</h2>

              <p>
                Browse computers and check their current status.
              </p>
            </div>

            <div className="pc-updated">
              <RefreshCw size={14} />

              {updatedAt
                ? `Updated ${updatedAt.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : 'Waiting for data'}
            </div>
          </div>

          <div className="pc-status-legend">
            <span>
              <i className="pc-legend-dot pc-legend-dot--available" />
              Available
            </span>

            <span>
              <i className="pc-legend-dot pc-legend-dot--occupied" />
              Occupied
            </span>

            <span>
              <i className="pc-legend-dot pc-legend-dot--maintenance" />
              Maintenance
            </span>
          </div>

          {loading && !data && (
            <div className="pc-state-box" role="status">
              <RefreshCw
                className="pc-loading-icon"
                size={27}
              />

              <h3>Loading computers...</h3>

              <p>
                Please wait while we check the latest availability.
              </p>
            </div>
          )}

          {!loading && !slotError && data && items.length === 0 && (
            <div className="pc-state-box">
              <Search size={32} />

              <h3>No computers found</h3>

              <p>
                No computers match your selected filters.
                Try changing your search.
              </p>
            </div>
          )}

          {data && items.length > 0 && (
            <div className="pc-computer-grid">

              {items.map((item) => {
                const status = item.availabilityStatus;

                const bookParams = new URLSearchParams({
                  type,
                  zone: item.zoneCode,
                  date: filters.date,
                  start: filters.startTime,
                  end: filters.endTime,
                  resource: item.code,
                });

                return (
                  <article
                    key={item._id || item.code}
                    className={`pc-computer-card pc-computer-card--${status}`}
                  >

                    <div className="pc-computer-card__top">

                      <div className="pc-computer-icon">
                        <Monitor size={25} />
                      </div>

                      <StatusBadge status={status} />

                    </div>

                    <div className="pc-computer-card__identity">

                      <span>WORKSTATION</span>

                      <h3>{getPcDisplayName(item)}</h3>

                      <p>
                        <MapPin size={14} />
                        {item.zoneCode} · {tierLabel(item.tier)}
                      </p>

                    </div>

                    <div className="pc-computer-card__divider" />

                    <div className="pc-computer-card__specs">

                      <h4>
                        <Cpu size={16} />
                        Specifications
                      </h4>

                      {specLines(item).length > 0 ? (
                        specLines(item).map((line) => (
                          <p key={line}>{line}</p>
                        ))
                      ) : (
                        <p>Specifications not provided</p>
                      )}

                    </div>

                    {item.software?.length > 0 && (
                      <div className="pc-software">

                        <h4>Installed Software</h4>

                        <div className="pc-software__chips">

                          {item.software.slice(0, 5).map((s) => (
                            <span key={s}>{s}</span>
                          ))}

                          {item.software.length > 5 && (
                            <span>
                              +{item.software.length - 5}
                            </span>
                          )}

                        </div>

                      </div>
                    )}

                    {status === 'occupied' && item.activeSlot && (
                      <p className="pc-card-note">
                        Busy {item.activeSlot.startTime} –{' '}
                        {item.activeSlot.endTime}
                      </p>
                    )}

                    {status === 'maintenance' && item.maintenanceNote && (
                      <p className="pc-card-note">
                        {item.maintenanceNote}
                      </p>
                    )}

                    <div className="pc-computer-card__footer">

                      {status === 'available' ? (
                        <Link
                          to={`/book?${bookParams.toString()}`}
                          className="pc-book-button"
                        >
                          {config.bookLabel}
                          <ArrowRight size={16} />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className="pc-disabled-button"
                          disabled
                        >
                          {status === 'maintenance'
                            ? 'Under Maintenance'
                            : 'Currently Occupied'}
                        </button>
                      )}

                    </div>

                  </article>
                );
              })}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}