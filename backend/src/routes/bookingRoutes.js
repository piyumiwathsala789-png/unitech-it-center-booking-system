import { Router } from 'express';

import {
  createBooking,
  getMyBookings,
  cancelBooking,
  getStudentDashboard,
  generateStudentBookingQr,
} from '../controllers/bookingController.js';

import { requireAuth } from '../middleware/auth.js';

const router = Router();

// BOOKING MANAGEMENT

router.post('/bookings', requireAuth, createBooking);

router.get('/bookings/my', requireAuth, getMyBookings);

router.patch('/bookings/:id/cancel', requireAuth, cancelBooking);

// STUDENT QR GENERATION

router.get(
  '/bookings/my/qr',
  requireAuth,
  generateStudentBookingQr
);

// STUDENT DASHBOARD

router.get(
  '/dashboard/student',
  requireAuth,
  getStudentDashboard
);

export default router;