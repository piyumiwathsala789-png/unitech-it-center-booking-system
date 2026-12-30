import LabZone from '../models/LabZone.js';
import Resource from '../models/Resource.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import { toMinutes, getTodayDateString } from '../utils/timeSlots.js';

const LAB_CODE = 'LAB-B';

const ACTIVE_BOOKING_STATUSES = ['confirmed', 'checked_in'];

const DEFAULT_START_TIME = '09:00';
const DEFAULT_END_TIME = '11:00';

function getAvailabilityFilters(query) {
  const date = query.date || getTodayDateString();
  const startTime = query.startTime || DEFAULT_START_TIME;
  const endTime = query.endTime || DEFAULT_END_TIME;

  return { date, startTime, endTime };
}

function isOverlapping(startA, endA, startB, endB) {
  const aStart = toMinutes(startA);
  const aEnd = toMinutes(endA);
  const bStart = toMinutes(startB);
  const bEnd = toMinutes(endB);

  if ([aStart, aEnd, bStart, bEnd].some((value) => value === null)) {
    return false;
  }

  return aStart < bEnd && aEnd > bStart;
}

// ==========================================
// BUILD PC AVAILABILITY
// ONLY REQUESTED DATE IS CHECKED
// ==========================================

async function buildPcAvailability(query) {
  const { date, startTime, endTime } = getAvailabilityFilters(query);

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

  const resourceIds = resources.map((resource) => resource._id);

  // Only bookings for the requested date.
  // Previous and future dates are ignored.

  const bookingFilter = {
    resource: { $in: resourceIds },
    date,
    status: { $in: ACTIVE_BOOKING_STATUSES },
  };

  const bookings = await Booking.find(bookingFilter)
    .select('resource date startTime endTime status')
    .sort({ startTime: 1 })
    .lean();

  const items = resources.map((resource) => {
    const resourceBookings = bookings.filter(
      (booking) =>
        String(booking.resource) === String(resource._id)
    );

    const conflictingBooking = resourceBookings.find((booking) =>
      isOverlapping(
        startTime,
        endTime,
        booking.startTime,
        booking.endTime
      )
    );

    let availabilityStatus = 'available';

    if (resource.status === 'maintenance') {
      availabilityStatus = 'maintenance';
    } else if (conflictingBooking) {
      availabilityStatus = 'occupied';
    }

    return {
      ...resource,

      availabilityStatus,

      isAvailable: availabilityStatus === 'available',

      currentBooking: conflictingBooking
        ? {
            date: conflictingBooking.date,
            startTime: conflictingBooking.startTime,
            endTime: conflictingBooking.endTime,
            status: conflictingBooking.status,
          }
        : null,
    };
  });

  const filteredItems = query.status
    ? items.filter(
        (item) => item.availabilityStatus === query.status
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
        (item) => item.availabilityStatus === 'available'
      ).length,

      occupied: items.filter(
        (item) => item.availabilityStatus === 'occupied'
      ).length,

      maintenance: items.filter(
        (item) => item.availabilityStatus === 'maintenance'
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
        message: 'IT Centre Lab has not been created yet.',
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
      (resource) => resource.status === 'maintenance'
    ).length;

    const availablePCs = totalPCs - maintenancePCs;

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
    const result = await buildPcAvailability(req.query);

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

export async function getPublicStats(_req, res, next) {
  try {
    const today = getTodayDateString();

    const [
      totalStudents,
      todayBookings,
      totalPCs,
      maintenancePCs,
      activeLab,
    ] = await Promise.all([
      User.countDocuments({
        role: 'student',
      }),

      Booking.countDocuments({
        date: today,
        status: { $in: ACTIVE_BOOKING_STATUSES },
      }),

      Resource.countDocuments({
        resourceType: 'pc',
        zoneCode: LAB_CODE,
      }),

      Resource.countDocuments({
        resourceType: 'pc',
        zoneCode: LAB_CODE,
        status: 'maintenance',
      }),

      LabZone.exists({
        code: LAB_CODE,
        isActive: true,
      }),
    ]);

    return res.json({
      totalLabs: activeLab ? 1 : 0,
      totalPCs,
      availablePCs: totalPCs - maintenancePCs,
      maintenancePCs,
      totalStudents,
      todayBookings,
    });
  } catch (error) {
    next(error);
  }
}