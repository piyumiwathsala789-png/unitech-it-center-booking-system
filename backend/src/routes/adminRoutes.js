import { Router } from 'express';

import {
  createResource,
  getAdminOverview,
  listAllBookings,
  updateBookingStatus,
  updateResourceStatus,
  listStudents,
  getAdminReports,
  scanStudentQr,
} from '../controllers/adminController.js';

import {
  requireAdmin,
  requireAuth,
} from '../middleware/auth.js';

const router = Router();

// ==========================================
// ADMIN AUTHENTICATION
// ALL ROUTES REQUIRE ADMIN ACCESS
// ==========================================

router.use(requireAuth, requireAdmin);

// ==========================================
// ADMIN DASHBOARD OVERVIEW
// ==========================================

router.get('/overview', getAdminOverview);

// ==========================================
// BOOKING MANAGEMENT
// ==========================================

router.get('/bookings', listAllBookings);

router.patch(
  '/bookings/:id/status',
  updateBookingStatus
);

// ==========================================
// STUDENT MANAGEMENT
// ==========================================

router.get('/students', listStudents);

// ==========================================
// ADMIN REPORTS
// ==========================================

router.get('/reports', getAdminReports);

// ==========================================
// PC / RESOURCE MANAGEMENT
// ==========================================

router.post('/resources', createResource);

router.patch(
  '/resources/:id',
  updateResourceStatus
);

// ==========================================
// ADMIN QR SCANNER
// SCAN STUDENT BOOKING QR
// ==========================================

router.post(
  '/qr/scan',
  scanStudentQr
);

// ==========================================
// EXPORT ROUTER
// ==========================================

export default router;