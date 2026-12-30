import Booking from '../models/Booking.js';
import Resource from '../models/Resource.js';

import {
  getTodayDateString,
  validateBookingSlot,
  generateBookingCode,
} from '../utils/timeSlots.js';

import jwt from 'jsonwebtoken';
import QRCode from 'qrcode';

import {
  randomBytes,
  createHash,
} from 'crypto';

// ==========================================
// CONSTANTS
// ==========================================

const LAB_CODE = 'LAB-B';

const DEFAULT_PURPOSE =
  'Academic coursework & lab practice';

const BOOKING_LOCK_DURATION = 2 * 60 * 1000;

// ==========================================
// QR TOKEN HASH
// ==========================================

function hashQrToken(token) {
  return createHash('sha256')
    .update(token)
    .digest('hex');
}

// ==========================================
// COLOMBO TIME
// ==========================================

function getColomboTime() {
  return new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Colombo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

// ==========================================
// CREATE BOOKING
// ONE PC = ONE ACTIVE BOOKING PER DAY
// ==========================================

export async function createBooking(req, res, next) {
  let lockToken = null;
  let resourceId = null;

  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Only students can create bookings.',
      });
    }

    const {
      resourceId: requestedResourceId,
      date,
      startTime,
      endTime,
      purpose,
    } = req.body;

    if (
      !requestedResourceId ||
      !date ||
      !startTime ||
      !endTime
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Resource, date, start time and end time are required.',
      });
    }

    // ======================================
    // VALIDATE BOOKING SLOT
    // ======================================

    const validation = validateBookingSlot({
      date,
      startTime,
      endTime,
    });

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    resourceId = requestedResourceId;

    // ======================================
    // FIND RESOURCE
    // ======================================

    const resource = await Resource.findOne({
      _id: resourceId,
      resourceType: 'pc',
      zoneCode: LAB_CODE,
    });

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Selected computer was not found.',
      });
    }

    if (resource.status !== 'available') {
      return res.status(409).json({
        success: false,
        message:
          'This computer is currently under maintenance.',
      });
    }

    // ======================================
    // ATOMIC RESOURCE LOCK
    // ======================================

    lockToken = randomBytes(32).toString('hex');

    const now = new Date();

    const lockExpiry = new Date(
      now.getTime() + BOOKING_LOCK_DURATION
    );

    const lockedResource = await Resource.findOneAndUpdate(
      {
        _id: resourceId,
        resourceType: 'pc',
        zoneCode: LAB_CODE,
        status: 'available',

        $or: [
          {
            bookingLockExpiresAt: null,
          },
          {
            bookingLockExpiresAt: {
              $exists: false,
            },
          },
          {
            bookingLockExpiresAt: {
              $lte: now,
            },
          },
        ],
      },
      {
        $set: {
          bookingLockToken: lockToken,
          bookingLockExpiresAt: lockExpiry,
        },
      },
      {
        new: true,
      }
    );

    if (!lockedResource) {
      return res.status(409).json({
        success: false,
        message:
          'This computer is currently being booked. Please try again.',
      });
    }

    // ======================================
    // CHECK EXISTING BOOKINGS FOR THE DAY
    // ======================================

    const existingBooking = await Booking.findOne({
      resource: resourceId,
      date,
      zoneCode: LAB_CODE,
      status: {
        $in: ['confirmed', 'checked_in'],
      },
    }).select(
      'bookingCode resourceCode date startTime endTime status'
    );

    // ======================================
    // PC ALREADY BOOKED TODAY
    // ======================================

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message:
          `This computer (${lockedResource.code}) is already booked for ${date}. Please select another computer.`,
        booking: {
          bookingCode: existingBooking.bookingCode,
          resourceCode: existingBooking.resourceCode,
          date: existingBooking.date,
          startTime: existingBooking.startTime,
          endTime: existingBooking.endTime,
        },
      });
    }

    // ======================================
    // CREATE BOOKING
    // ======================================

    const booking = await Booking.create({
      bookingCode: generateBookingCode(),

      user: req.user._id,

      resource: lockedResource._id,

      resourceCode: lockedResource.code,

      resourceType: 'pc',

      zoneCode: LAB_CODE,

      date,

      startTime,

      endTime,

      purpose:
        typeof purpose === 'string' && purpose.trim()
          ? purpose.trim()
          : DEFAULT_PURPOSE,

      status: 'confirmed',
    });

    // ======================================
    // POPULATE BOOKING
    // ======================================

    const populatedBooking = await Booking.findById(
      booking._id
    )
      .populate('resource', 'code label')
      .populate('user', 'fullName studentId email');

    return res.status(201).json({
      success: true,
      message: 'Computer booked successfully.',
      booking: populatedBooking,
    });

  } catch (error) {
    return next(error);

  } finally {

    // ======================================
    // RELEASE RESOURCE LOCK
    // ======================================

    if (lockToken && resourceId) {
      try {
        await Resource.updateOne(
          {
            _id: resourceId,
            bookingLockToken: lockToken,
          },
          {
            $set: {
              bookingLockToken: null,
              bookingLockExpiresAt: null,
            },
          }
        );

      } catch (lockError) {
        console.error(
          'Failed to release booking lock:',
          lockError.message
        );
      }
    }
  }
}

// ==========================================
// GET MY BOOKINGS
// ==========================================

export async function getMyBookings(req, res, next) {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message:
          'Only students can view their bookings.',
      });
    }

    const bookings = await Booking.find({
      user: req.user._id,
      zoneCode: LAB_CODE,
    })
      .populate('resource', 'code label status')
      .sort({
        date: -1,
        startTime: -1,
        createdAt: -1,
      })
      .lean();

    return res.status(200).json({
      success: true,
      total: bookings.length,
      bookings,
    });

  } catch (error) {
    return next(error);
  }
}

// ==========================================
// CANCEL BOOKING
// ==========================================

export async function cancelBooking(req, res, next) {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message:
          'Only students can cancel bookings.',
      });
    }

    const booking = await Booking.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
        zoneCode: LAB_CODE,
        status: 'confirmed',
      },
      {
        $set: {
          status: 'cancelled',
        },
        $unset: {
          qrToken: 1,
        },
      },
      {
        new: true,
      }
    )
      .populate('resource', 'code label')
      .populate('user', 'fullName studentId email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message:
          'Booking not found or cannot be cancelled.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.',
      booking,
    });

  } catch (error) {
    return next(error);
  }
}

// ==========================================
// STUDENT DASHBOARD
// ==========================================

export async function getStudentDashboard(req, res, next) {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Student access required.',
      });
    }

    const today = getTodayDateString();

    const [
      upcomingBookings,
      completedCount,
      totalPcs,
    ] = await Promise.all([

      // Upcoming bookings
      Booking.find({
        user: req.user._id,
        zoneCode: LAB_CODE,
        date: {
          $gte: today,
        },
        status: {
          $in: ['confirmed', 'checked_in'],
        },
      })
        .populate('resource', 'code label status')
        .sort({
          date: 1,
          startTime: 1,
        })
        .lean(),

      // Completed bookings
      Booking.countDocuments({
        user: req.user._id,
        zoneCode: LAB_CODE,
        status: 'completed',
      }),

      // Total PCs
      Resource.countDocuments({
        resourceType: 'pc',
        zoneCode: LAB_CODE,
      }),

    ]);

    return res.status(200).json({
      success: true,
      upcomingBookings,
      completedCount,
      totalPcs,
    });

  } catch (error) {
    return next(error);
  }
}

// ==========================================
// GENERATE QR FOR LATEST STUDENT BOOKING
// ONLY ONE QR PER STUDENT
// QR EXPIRES AFTER 10 MINUTES
// ==========================================

export async function generateStudentBookingQr(req, res, next) {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message:
          'Only students can generate booking QR codes.',
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error('JWT_SECRET is not configured.');
    }

    const today = getTodayDateString();

    const currentTime = getColomboTime();

    // ======================================
    // FIND LATEST BOOKING
    // ======================================

    const booking = await Booking.findOne({
      user: req.user._id,
      zoneCode: LAB_CODE,
    })
      .populate('resource', 'code label')
      .sort({
        createdAt: -1,
        _id: -1,
      });

    if (!booking) {
      return res.status(200).json({
        success: true,
        message: 'No booking available.',
        qrCodes: [],
        qrImage: null,
        booking: null,
        expiresIn: 600,
      });
    }

    // ======================================
    // CHECK BOOKING STATUS
    // ======================================

    if (
      !['confirmed', 'checked_in'].includes(
        booking.status
      )
    ) {
      return res.status(200).json({
        success: true,
        message:
          'Your latest booking is not active.',
        qrCodes: [],
        qrImage: null,
        booking: null,
        expiresIn: 600,
      });
    }

    // ======================================
    // CHECK EXPIRED BOOKING
    // ======================================

    if (booking.date < today) {
      return res.status(200).json({
        success: true,
        message:
          'Your latest booking has expired.',
        qrCodes: [],
        qrImage: null,
        booking: null,
        expiresIn: 600,
      });
    }

    if (
      booking.date === today &&
      booking.status === 'confirmed' &&
      booking.endTime <= currentTime
    ) {
      return res.status(200).json({
        success: true,
        message: 'Your booking has expired.',
        qrCodes: [],
        qrImage: null,
        booking: null,
        expiresIn: 600,
      });
    }

    // ======================================
    // GENERATE SECURE QR TOKEN
    // ======================================

    const rawQrToken = randomBytes(32).toString('hex');

    const tokenHash = hashQrToken(rawQrToken);

    const updated = await Booking.updateOne(
      {
        _id: booking._id,
        user: req.user._id,
        status: {
          $in: ['confirmed', 'checked_in'],
        },
      },
      {
        $set: {
          qrToken: tokenHash,
        },
      }
    );

    if (updated.matchedCount !== 1) {
      return res.status(409).json({
        success: false,
        message:
          'Booking could not be verified. Please refresh.',
      });
    }

    // ======================================
    // SIGN JWT TOKEN
    // ======================================

    const signedToken = jwt.sign(
      {
        type: 'student-booking',

        bookingId: booking._id.toString(),

        studentId: req.user._id.toString(),

        qrToken: rawQrToken,
      },
      secret,
      {
        expiresIn: '10m',
      }
    );

    // ======================================
    // GENERATE QR IMAGE
    // ======================================

    const qrImage = await QRCode.toDataURL(signedToken);

    const qrBooking = {
      bookingId: booking._id.toString(),

      bookingCode: booking.bookingCode,

      resourceCode: booking.resourceCode,

      date: booking.date,

      startTime: booking.startTime,

      endTime: booking.endTime,

      status: booking.status,

      qrImage,

      expiresIn: 600,
    };

    return res.status(200).json({
      success: true,
      message:
        'Latest booking QR generated successfully.',
      qrCodes: [qrBooking],
      qrImage,
      booking: qrBooking,
      expiresIn: 600,
    });

  } catch (error) {
    return next(error);
  }
}