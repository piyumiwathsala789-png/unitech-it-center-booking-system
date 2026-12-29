// Date and time helpers shared by the booking pages.
// NOTE: all dates use the browser's LOCAL time (not UTC) so "today" is correct in Sri Lanka.

export const OPEN_MINUTES = 7 * 60 + 30; // 07:30
export const CLOSE_MINUTES = 22 * 60; // 22:00
export const MIN_DURATION = 30;
export const MAX_DURATION = 180;

export function todayLocal() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

export function toMinutes(time) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time || '');
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function minutesToTime(total) {
  const h = String(Math.floor(total / 60)).padStart(2, '0');
  const m = String(total % 60).padStart(2, '0');
  return `${h}:${m}`;
}

function buildOptions(from, to) {
  const list = [];
  for (let m = from; m <= to; m += 30) list.push(minutesToTime(m));
  return list;
}

export const START_OPTIONS = buildOptions(OPEN_MINUTES, CLOSE_MINUTES - MIN_DURATION);
export const END_OPTIONS = buildOptions(OPEN_MINUTES + MIN_DURATION, CLOSE_MINUTES);

/** Returns an error message, or '' when the slot is valid. Mirrors the backend rules. */
export function validateSlot({ date, startTime, endTime }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return 'Please choose a valid date.';
  if (date < todayLocal()) return 'You cannot book a date in the past.';

  const start = toMinutes(startTime);
  const end = toMinutes(endTime);
  if (start === null || end === null) return 'Please choose a start and end time.';
  if (end <= start) return 'End time must be after the start time.';

  const duration = end - start;
  if (duration < MIN_DURATION) return 'A session must be at least 30 minutes.';
  if (duration > MAX_DURATION) return 'A session can be at most 3 hours.';
  if (start < OPEN_MINUTES || end > CLOSE_MINUTES) {
    return 'The IT Center is open from 07:30 to 22:00.';
  }

  if (date === todayLocal()) {
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    if (end <= nowMinutes) return 'That time has already passed today.';
  }
  return '';
}

export function formatDate(dateString) {
  if (!dateString) return '';
  const d = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateString;
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function durationLabel(startTime, endTime) {
  const start = toMinutes(startTime);
  const end = toMinutes(endTime);
  if (start === null || end === null || end <= start) return '';
  const total = end - start;
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h && m) return `${h} hr ${m} min`;
  if (h) return `${h} hr`;
  return `${m} min`;
}