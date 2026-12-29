import { Router } from 'express';

import {
  getLabZones,
  getPcAvailability,
  getPublicStats,
  getSeatAvailability,
} from '../controllers/resourceController.js';

const router = Router();

// IT Centre Lab
router.get('/zones', getLabZones);

// Desktop Computer Availability
router.get('/pcs', getPcAvailability);

// Seat Availability
router.get('/seats', getSeatAvailability);

// Public Website Statistics
router.get('/stats', getPublicStats);

export default router;