// Convert HH:mm into minutes
export function toMinutes(hhmm) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm || '');

  if (!match) return null;

  return Number(match[1]) * 60 + Number(match[2]);
}


// Validate Booking Slot
export function validateBookingSlot({ date, startTime, endTime }) {

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) {
    return {
      valid: false,
      message: 'Valid date in YYYY-MM-DD format is required.',
    };
  }

  // Validate date without timezone conversion
  const [year, month, day] = date.split('-').map(Number);

  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  if (
    parsedDate.getUTCFullYear() !== year ||
    parsedDate.getUTCMonth() !== month - 1 ||
    parsedDate.getUTCDate() !== day
  ) {
    return {
      valid: false,
      message: 'Please select a valid date.',
    };
  }

  const today = getTodayDateString();

  if (date < today) {
    return {
      valid: false,
      message: 'Past dates cannot be booked.',
    };
  }

  const startMins = toMinutes(startTime);
  const endMins = toMinutes(endTime);

  if (startMins === null || endMins === null) {
    return {
      valid: false,
      message: 'Start and end times must use HH:mm format.',
    };
  }

  if (endMins <= startMins) {
    return {
      valid: false,
      message: 'End time must be after start time.',
    };
  }

  const duration = endMins - startMins;

  if (duration < 30 || duration > 180) {
    return {
      valid: false,
      message: 'Session duration must be between 30 minutes and 3 hours.',
    };
  }

  // IT Centre opening hours: 07:30 AM - 08:30 PM
  if (startMins < 450 || endMins > 1230) {
    return {
      valid: false,
      message: 'Bookings are allowed between 07:30 AM and 08:30 PM.',
    };
  }

  return {
    valid: true,
    message: 'Booking slot is valid.',
  };
}


// Check overlapping bookings
export function timesOverlap(startA, endA, startB, endB) {
  const a0 = toMinutes(startA);
  const a1 = toMinutes(endA);
  const b0 = toMinutes(startB);
  const b1 = toMinutes(endB);

  if (
    a0 === null ||
    a1 === null ||
    b0 === null ||
    b1 === null
  ) {
    return false;
  }

  return a0 < b1 && a1 > b0;
}


// Get today's date in Sri Lanka
export function getTodayDateString() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Colombo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const values = {};

  for (const part of parts) {
    values[part.type] = part.value;
  }

  return `${values.year}-${values.month}-${values.day}`;
}


// Generate Booking Code
export function generateBookingCode() {
  const year = new Date().getFullYear();

  const suffix = Math.random()
    .toString(36)
    .slice(2, 7)
    .toUpperCase();

  return `BK-${year}-${suffix}`;
}