import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Monitor,
  Wrench,
} from 'lucide-react';

import { labApi } from '../services/api';
import './LabLivePreview.css';

/* Get current Sri Lanka date and time */
function getSriLankaDateTime() {
  const now = new Date();

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Colombo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  const values = {};

  parts.forEach((part) => {
    if (part.type !== 'literal') {
      values[part.type] = part.value;
    }
  });

  const date = `${values.year}-${values.month}-${values.day}`;
  const startTime = `${values.hour}:${values.minute}`;

  const totalMinutes =
    Number(values.hour) * 60 +
    Number(values.minute) +
    1;

  const endHour = Math.floor(totalMinutes / 60);
  const endMinute = totalMinutes % 60;

  const endTime =
    endHour >= 24
      ? '24:00'
      : `${String(endHour).padStart(2, '0')}:${String(
          endMinute
        ).padStart(2, '0')}`;

  return {
    date,
    startTime,
    endTime,
  };
}

/* Status icon */
function getStatusIcon(status) {
  if (status === 'available') {
    return <CheckCircle2 size={15} aria-hidden="true" />;
  }

  if (status === 'occupied') {
    return <Clock size={15} aria-hidden="true" />;
  }

  return <Wrench size={15} aria-hidden="true" />;
}

/* Status label */
function getStatusLabel(status) {
  if (status === 'available') return 'Available';
  if (status === 'occupied') return 'Occupied';
  return 'Maintenance';
}

export default function LabLivePreview() {
  const [lab, setLab] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchLabAvailability() {
      try {
        const {
          date,
          startTime,
          endTime,
        } = getSriLankaDateTime();

        const [zoneData, pcData] = await Promise.all([
          labApi.getZones(),

          labApi.getPcs(
            `?date=${date}&startTime=${startTime}&endTime=${endTime}`
          ),
        ]);

        if (cancelled) return;

        if (
          !Array.isArray(zoneData?.zones) ||
          zoneData.zones.length === 0
        ) {
          setLab(null);
          return;
        }

        const backendLab =
          zoneData.zones.find((zone) => zone.code === 'LAB-B') ||
          zoneData.zones[0];

        const pcList = Array.isArray(pcData?.items)
          ? pcData.items
          : [];

        /* Create PC lookup map */
        const pcMap = new Map();

        pcList.forEach((pc) => {
          if (pc.code) {
            pcMap.set(String(pc.code), pc);
          }

          if (pc._id) {
            pcMap.set(String(pc._id), pc);
          }

          if (pc.id) {
            pcMap.set(String(pc.id), pc);
          }
        });

        /* Update computer availability */
        const units = (backendLab.units || []).map((resource) => {
          const code = String(
            resource.code || resource._id || resource.id
          );

          const livePc =
            pcMap.get(code) ||
            pcMap.get(String(resource._id)) ||
            pcMap.get(String(resource.id));

          const rawStatus =
            livePc?.availabilityStatus ||
            resource.availabilityStatus ||
            resource.status ||
            'available';

          const status = [
            'available',
            'occupied',
            'maintenance',
          ].includes(rawStatus)
            ? rawStatus
            : 'available';

          return {
            id: resource._id || resource.id || resource.code,
            code,
            label: resource.label || resource.code || 'Computer',
            kind: resource.kind || resource.type || 'Desktop PC',
            status,
            spec: resource.specs?.cpu || 'Desktop Computer',
          };
        });

        const updatedLab = {
          ...backendLab,
          units,
        };

        setLab(updatedLab);

        setSelectedUnit((previous) => {
          if (previous) {
            const updatedSelection = units.find(
              (unit) => unit.id === previous.id
            );

            if (updatedSelection) return updatedSelection;
          }

          return (
            units.find((unit) => unit.status === 'available') ||
            units[0] ||
            null
          );
        });
      } catch (error) {
        console.error('Lab availability error:', error);

        if (!cancelled) {
          setLab(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchLabAvailability();

    /* Refresh availability every 30 seconds */
    const interval = setInterval(
      fetchLabAvailability,
      30000
    );

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  if (loading) {
    return (
      <aside className="lab-preview surface-card">
        <p>Loading IT Centre availability...</p>
      </aside>
    );
  }

  if (!lab) {
    return (
      <aside className="lab-preview surface-card">
        <h3>IT Centre</h3>
        <p>Lab availability is currently unavailable.</p>
      </aside>
    );
  }

  const units = lab.units || [];

  const availableCount = units.filter(
    (unit) => unit.status === 'available'
  ).length;

  const occupiedCount = units.filter(
    (unit) => unit.status === 'occupied'
  ).length;

  const maintenanceCount = units.filter(
    (unit) => unit.status === 'maintenance'
  ).length;

  return (
    <aside
      className="lab-preview surface-card"
      aria-label="University of Vavuniya IT Centre Lab"
    >
      <div className="lab-preview__top">
        <div>
          <span className="lab-preview__kicker">
            <span className="pulse-dot" aria-hidden="true" />
            Live Lab Snapshot
          </span>

          <h2 className="lab-preview__title">
            {lab.name || 'University of Vavuniya IT Centre'}
          </h2>

          <p className="lab-preview__subtitle">
            {lab.floor || 'IT Centre'} •{' '}
            {lab.type || lab.category || 'Computer Laboratory'}
          </p>
        </div>

        <div className="lab-preview__total">
          <Monitor size={22} aria-hidden="true" />

          <div>
            <strong>{units.length}</strong>
            <span>Total Computers</span>
          </div>
        </div>
      </div>

      <div className="lab-summary">
        <div className="lab-summary__item lab-summary__item--available">
          <CheckCircle2 size={22} aria-hidden="true" />

          <div>
            <strong>{availableCount}</strong>
            <span>Available</span>
          </div>
        </div>

        <div className="lab-summary__item lab-summary__item--occupied">
          <Clock size={22} aria-hidden="true" />

          <div>
            <strong>{occupiedCount}</strong>
            <span>Occupied</span>
          </div>
        </div>

        <div className="lab-summary__item lab-summary__item--maintenance">
          <Wrench size={22} aria-hidden="true" />

          <div>
            <strong>{maintenanceCount}</strong>
            <span>Maintenance</span>
          </div>
        </div>
      </div>

      <div className="lab-preview__section-heading">
        <div>
          <h3>Computer Availability</h3>
          <p>Select a computer to view its details.</p>
        </div>

        <span className="lab-preview__station-count">
          {units.length} Stations
        </span>
      </div>

      <div
        className="unit-grid"
        role="group"
        aria-label="IT Centre computers"
      >
        {units.map((unit, index) => {
          const isSelected = selectedUnit?.id === unit.id;

          return (
            <button
              key={unit.id || index}
              type="button"
              className={`unit-tile unit-tile--${unit.status}${
                isSelected ? ' unit-tile--selected' : ''
              }`}
              onClick={() => setSelectedUnit(unit)}
              aria-pressed={isSelected}
              aria-label={`${unit.label}, ${getStatusLabel(unit.status)}`}
            >
              <span className="unit-tile__head">
                <span className="mono">{unit.label}</span>
                {getStatusIcon(unit.status)}
              </span>

              <span className="unit-tile__kind">
                {unit.kind}
              </span>

              <span className="unit-tile__status">
                {getStatusLabel(unit.status)}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className="lab-legend"
        aria-label="Computer status legend"
      >
        <span>
          <span className="legend-dot legend-dot--available" />
          Available
        </span>

        <span>
          <span className="legend-dot legend-dot--occupied" />
          Occupied
        </span>

        <span>
          <span className="legend-dot legend-dot--maintenance" />
          Maintenance
        </span>
      </div>

      {selectedUnit && (
        <div className="lab-selection-bar">
          <div className="lab-selection-bar__info">
            <div className="lab-selection-bar__icon">
              <Monitor size={20} aria-hidden="true" />
            </div>

            <div>
              <strong className="mono">
                {selectedUnit.code}
              </strong>

              <span>{selectedUnit.spec}</span>
            </div>
          </div>

          {selectedUnit.status === 'available' ? (
            <Link
              to={`/book?zone=${encodeURIComponent(
                lab.code
              )}&unit=${encodeURIComponent(selectedUnit.code)}`}
              className="btn btn-primary btn-sm lab-reserve-btn"
            >
              Reserve Computer
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          ) : (
            <span className="lab-preview__station-count">
              {getStatusLabel(selectedUnit.status)}
            </span>
          )}
        </div>
      )}
    </aside>
  );
}