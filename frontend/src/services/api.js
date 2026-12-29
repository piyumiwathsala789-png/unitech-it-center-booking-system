const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const TOKEN_KEY = 'unitech_auth_token';

// ==========================================
// AUTH TOKEN MANAGEMENT
// ==========================================

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage access restrictions
  }
}

// ==========================================
// COMMON API REQUEST
// ==========================================

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getStoredToken();

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Unable to reach the backend server. Ensure the Node.js API is running on port 5000.'
    );
  }

  const contentType = response.headers.get('content-type') || '';

  const data = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    throw new Error(
      data?.message || `Request failed with status ${response.status}`
    );
  }

  return data;
}

// ==========================================
// AUTHENTICATION API
// ==========================================

export const authApi = {
  login: (credentials) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => request('/auth/me'),
};

// ==========================================
// IT CENTRE RESOURCES API
// ==========================================

export const labApi = {
  getZones: (params = '') =>
    request(`/zones${params}`),

  getSeats: (params = '') =>
    request(`/seats${params}`),

  getPcs: (params = '') =>
    request(`/pcs${params}`),

  getStats: () =>
    request('/stats'),
};

// ==========================================
// BOOKING API
// ==========================================

export const bookingApi = {
  createBooking: (bookingData) =>
    request('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    }),

  getMyQr: () =>
    request('/bookings/my/qr'),

  getMyBookings: (status = 'all') =>
    request(`/bookings/my?status=${encodeURIComponent(status)}`),

  cancelBooking: (bookingId) =>
    request(`/bookings/${bookingId}/cancel`, {
      method: 'PATCH',
    }),

  checkInBooking: (bookingId) =>
    request(`/bookings/${bookingId}/check-in`, {
      method: 'PATCH',
    }),

  checkOutBooking: (bookingId) =>
    request(`/bookings/${bookingId}/check-out`, {
      method: 'PATCH',
    }),

  getStudentDashboard: () =>
    request('/dashboard/student'),
};

// ==========================================
// ADMIN API
// ==========================================

export const adminApi = {
  // Dashboard Overview
  getOverview: () =>
    request('/admin/overview'),

  // Student QR Scanner
  scanStudentQr: (qrToken) =>
    request('/admin/qr/scan', {
      method: 'POST',
      body: JSON.stringify({ qrToken }),
    }),

  // Booking Management
  getAllBookings: (params = '') =>
    request(`/admin/bookings${params}`),

  updateBookingStatus: (bookingId, status) =>
    request(`/admin/bookings/${bookingId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Student Management
  getAllStudents: (params = '') =>
    request(`/admin/students${params}`),

  // Admin Reports
  getReports: (params = '') =>
    request(`/admin/reports${params}`),

  // Computer Management
  createResource: (payload) =>
    request('/admin/resources', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateResourceStatus: (resourceId, payload) =>
    request(`/admin/resources/${resourceId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};