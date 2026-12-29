import {
  Ban,
  CheckCircle2,
  CircleCheck,
  Clock,
  LogIn,
  Wrench,
  CircleHelp,
} from 'lucide-react';

const STATUS_CONFIG = {
  // PC / Seat availability
  available: {
    label: 'Available',
    className: 'status-badge--available',
    Icon: CheckCircle2,
  },

  occupied: {
    label: 'Occupied',
    className: 'status-badge--occupied',
    Icon: Clock,
  },

  maintenance: {
    label: 'Maintenance',
    className: 'status-badge--maintenance',
    Icon: Wrench,
  },

  // Booking statuses
  confirmed: {
    label: 'Confirmed',
    className: 'status-badge--info',
    Icon: CircleCheck,
  },

  checked_in: {
    label: 'Checked In',
    className: 'status-badge--available',
    Icon: LogIn,
  },

  completed: {
    label: 'Completed',
    className: 'status-badge--neutral',
    Icon: CheckCircle2,
  },

  cancelled: {
    label: 'Cancelled',
    className: 'status-badge--neutral',
    Icon: Ban,
  },
};

export default function StatusBadge({
  status = 'unknown',
  customLabel,
}) {
  const config = STATUS_CONFIG[status] || {
    label: 'Unknown',
    className: 'status-badge--neutral',
    Icon: CircleHelp,
  };

  const { Icon } = config;

  return (
    <span className={`status-badge ${config.className}`}>
      <Icon size={14} aria-hidden="true" />
      <span>{customLabel || config.label}</span>
    </span>
  );
}