import LabZone from '../models/LabZone.js';
import Resource from '../models/Resource.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import { getTodayDateString } from '../utils/timeSlots.js';

const LAB_CODE = 'LAB-B';

const ACTIVE_BOOKING_STATUSES = ['confirmed', 'checked_in'];

const DEFAULT_START_TIME = '09:00';
const DEFAULT_END_TIME = '11:00';

// ==========================================
// AVAILABILITY FILTERS
// ==========================================

function getAvailabilityFilters(query) {
  const date = query.date || getTodayDateString();
  const startTime = query.startTime || DEFAULT_START_TIME;
  const endTime = query.endTime || DEFAULT_END_TIME;

  return { date, startTime, endTime };
}

// ==========================================
// BUILD PC AVAILABILITY
// ONE PC = ONE ACTIVE BOOKING PER DAY
// ==========================================

async function buildPcAvailability(query) {
  const { date, startTime, endTime } =
    getAvailabilityFilters(query);

  const filter = {
    resourceType: 'pc',
    zoneCode: LAB_CODE,
  };

  if (query.search) {
    filter.$or = [
      { code: { $regex: query.search, $options: 'i' } },
      { label: { $regex: query.search, $options: 'i' } },
      { 'specs.cpu': { $regex: query.search, $options: 'i' } },
      { 'specs.gpu': { $regex: query.search, $options: 'i' } },
      { software: { $regex: query.search, $options: 'i' } },
    ];
  }

  const resources = await Resource.find(filter)
    .sort({ code: 1 })
    .lean();

  const resourceIds = resources.map(
    (resource) => resource._id
  );

  // ======================================
  // GET ALL ACTIVE BOOKINGS FOR THE DATE
  // ======================================

  const bookingFilter = {
    resource: { $in: resourceIds },
    date,
    status: {
      $in: ACTIVE_BOOKING_STATUSES,
    },
  };

  const bookings = await Booking.find(bookingFilter)
    .select(
      'resource date startTime endTime status bookingCode resourceCode'
    )
    .sort({ startTime: 1 })
    .lean();

  // ======================================
  // BUILD AVAILABILITY
  // ======================================

  const items = resources.map((resource) => {
    const resourceBookings = bookings.filter(
      (booking) =>
        String(booking.resource) === String(resource._id)
    );

    // One active booking makes the PC unavailable
    // for the entire requested date.

    const activeBooking =
      resourceBookings.length > 0
        ? resourceBookings[0]
        : null;

    let availabilityStatus = 'available';

    if (resource.status === 'maintenance') {
      availabilityStatus = 'maintenance';
    } else if (activeBooking) {
      availabilityStatus = 'occupied';
    }

    return {
      ...resource,

      availabilityStatus,

      isAvailable:
        availabilityStatus === 'available',

      currentBooking: activeBooking
        ? {
            date: activeBooking.date,
            startTime: activeBooking.startTime,
            endTime: activeBooking.endTime,
            status: activeBooking.status,
          }
        : null,
    };
  });

  // ======================================
  // OPTIONAL STATUS FILTER
  // ======================================

  const filteredItems = query.status
    ? items.filter(
        (item) =>
          item.availabilityStatus === query.status
      )
    : items;

  return {
    date,
    startTime,
    endTime,

    items: filteredItems,

    summary: {
      total: items.length,

      available: items.filter(
        (item) =>
          item.availabilityStatus === 'available'
      ).length,

      occupied: items.filter(
        (item) =>
          item.availabilityStatus === 'occupied'
      ).length,

      maintenance: items.filter(
        (item) =>
          item.availabilityStatus === 'maintenance'
      ).length,
    },
  };
}

// ==========================================
// GET /api/zones
// ==========================================

export async function getLabZones(_req, res, next) {
  try {
    const zone = await LabZone.findOne({
      code: LAB_CODE,
      isActive: true,
    }).lean();

    if (!zone) {
      return res.json({
        zones: [],
        totalLabs: 0,
        message:
          'IT Centre Lab has not been created yet.',
      });
    }

    const resources = await Resource.find({
      resourceType: 'pc',
      zoneCode: LAB_CODE,
    })
      .sort({ code: 1 })
      .lean();

    const totalPCs = resources.length;

    const maintenancePCs = resources.filter(
      (resource) =>
        resource.status === 'maintenance'
    ).length;

    const availablePCs =
      totalPCs - maintenancePCs;

    return res.json({
      zones: [
        {
          ...zone,

          totalPCs,
          availablePCs,
          maintenancePCs,

          units: resources.map((resource) => ({
            _id: resource._id,
            code: resource.code,
            label: resource.label,
            resourceType: resource.resourceType,
            status: resource.status,
            availabilityStatus: resource.status,
            tier: resource.tier,
            specs: resource.specs,
            software: resource.software,
            features: resource.features,
          })),
        },
      ],

      totalLabs: 1,
    });
  } catch (error) {
    next(error);
  }
}

// ==========================================
// GET /api/pcs
// ==========================================

export async function getPcAvailability(req, res, next) {
  try {
    const result = await buildPcAvailability(
      req.query
    );

    return res.json(result);
  } catch (error) {
    next(error);
  }
}

// ==========================================
// GET /api/seats
// THIS SYSTEM SUPPORTS PC BOOKINGS ONLY
// ==========================================

export async function getSeatAvailability(_req, res) {
  return res.json({
    items: [],
    seats: [],

    summary: {
      total: 0,
      available: 0,
      occupied: 0,
      maintenance: 0,
    },
  });
}

// ==========================================
// GET /api/stats
// ==========================================

// ==========================================
// GET /api/stats
// TODAY'S BOOKINGS ONLY
// ==========================================

export async function getPublicStats(_req, res, next) {
  try {
    const today = getTodayDateString();

    // Get all PCs
    const resources = await Resource.find({
      resourceType: 'pc',
      zoneCode: LAB_CODE,
    })
      .select('_id status')
      .lean();

    const totalPCs = resources.length;

    // Maintenance PCs
    const maintenanceResources = resources.filter(
      (resource) => resource.status === 'maintenance'
    );

    const maintenancePCs = maintenanceResources.length;

    // PCs that can potentially be booked
    const availableResources = resources.filter(
      (resource) => resource.status !== 'maintenance'
    );

    const availableResourceIds = availableResources.map(
      (resource) => resource._id
    );

    // Count today's active bookings only
    const [
      bookedResourceIds,
      totalStudents,
      todayBookings,
      activeLab,
    ] = await Promise.all([
      Booking.distinct('resource', {
        resource: { $in: availableResourceIds },
        date: today,
        status: {
          $in: ACTIVE_BOOKING_STATUSES,
        },
      }),

      User.countDocuments({
        role: 'student',
      }),

      Booking.countDocuments({
        date: today,
        status: {
          $in: ACTIVE_BOOKING_STATUSES,
        },
      }),

      LabZone.exists({
        code: LAB_CODE,
        isActive: true,
      }),
    ]);

    // Available = Total - Maintenance - Today's booked PCs
    const availablePCs = Math.max(
      0,
      totalPCs - maintenancePCs - bookedResourceIds.length
    );

    return res.json({
      totalLabs: activeLab ? 1 : 0,
      totalPCs,
      availablePCs,
      maintenancePCs,
      totalStudents,
      todayBookings,
    });
  } catch (error) {
    next(error);
  }
}