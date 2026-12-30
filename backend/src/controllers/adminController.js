import Booking from '../models/Booking.js';
import Resource from '../models/Resource.js';
import User from '../models/User.js';

import { getTodayDateString } from '../utils/timeSlots.js';

import jwt from 'jsonwebtoken';
import QRCode from 'qrcode';

import { createHash } from 'crypto';

const LAB_CODE = 'LAB-B';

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
// ADMIN OVERVIEW
// TODAY'S BOOKINGS ONLY
// ==========================================

export async function getAdminOverview(req, res, next) {
  try {
    const today = getTodayDateString();

    const [
      totalStudents,
      totalPcs,
      maintenanceCount,
      todaysBookings,
      activeBookings,
      cancelledBookings,
      recentBookings,
      resources,
      bookedResources,
    ] = await Promise.all([

      // Total students
      User.countDocuments({
        role: 'student',
      }),

      // Total PCs in LAB-B
      Resource.countDocuments({
        resourceType: 'pc',
        zoneCode: LAB_CODE,
      }),

      // PCs under maintenance
      Resource.countDocuments({
        resourceType: 'pc',
        zoneCode: LAB_CODE,
        status: 'maintenance',
      }),

      // Today's total bookings only
      Booking.countDocuments({
        date: today,
        zoneCode: LAB_CODE,
      }),

      // Today's active bookings only
      Booking.countDocuments({
        date: today,
        zoneCode: LAB_CODE,
        status: {
          $in: ['confirmed', 'checked_in'],
        },
      }),

      // Today's cancelled bookings
      Booking.countDocuments({
        date: today,
        zoneCode: LAB_CODE,
        status: 'cancelled',
      }),

      // Today's recent bookings only
      Booking.find({
        date: today,
        zoneCode: LAB_CODE,
      })
        .populate(
          'user',
          'fullName studentId email department'
        )
        .populate(
          'resource',
          'code label resourceType zoneCode'
        )
        .sort({
          createdAt: -1,
        })
        .limit(20)
        .lean(),

      // LAB-B PC resources
      Resource.find({
        resourceType: 'pc',
        zoneCode: LAB_CODE,
      })
        .sort({
          zoneCode: 1,
          code: 1,
        })
        .lean(),

      // PCs booked today
      Booking.distinct('resourceCode', {
        date: today,
        zoneCode: LAB_CODE,
        status: {
          $in: ['confirmed', 'checked_in'],
        },
      }),
    ]);

    // ======================================
    // CALCULATE LIVE PC AVAILABILITY
    // ======================================

    const bookedCodes = new Set(
      bookedResources.map((code) =>
        String(code).toUpperCase()
      )
    );

    const updatedResources = resources.map((resource) => {
      const isBookedToday = bookedCodes.has(
        String(resource.code).toUpperCase()
      );

      let liveStatus = 'available';

      if (resource.status === 'maintenance') {
        liveStatus = 'maintenance';
      } else if (isBookedToday) {
        liveStatus = 'booked';
      }

      return {
        ...resource,
        isBookedToday,
        liveStatus,
      };
    });

    // Count available PCs
    const availablePcs = updatedResources.filter(
      (resource) => resource.liveStatus === 'available'
    ).length;

    // Count booked PCs
    const bookedPcs = updatedResources.filter(
      (resource) => resource.liveStatus === 'booked'
    ).length;

    return res.json({
      metrics: {
        totalStudents,
        totalPcs,
        availablePcs,
        bookedPcs,
        maintenanceCount,
        todaysBookings,
        activeBookings,
        cancelledBookings,
      },

      recentBookings,

      resources: updatedResources,
    });

  } catch (error) {
    return next(error);
  }
}

// ==========================================
// LIST ALL BOOKINGS
// ==========================================

export async function listAllBookings(req, res, next) {
  try {
    const {
      date,
      status,
      zoneCode,
    } = req.query;

    const filter = {};

    if (date) {
      filter.date = date;
    }

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (zoneCode) {
      filter.zoneCode = String(zoneCode).toUpperCase();
    }

    const bookings = await Booking.find(filter)
      .populate(
        'user',
        'fullName studentId email department'
      )
      .populate(
        'resource',
        'code label resourceType zoneCode tier'
      )
      .sort({
        date: -1,
        startTime: -1,
      })
      .lean();

    return res.json({
      total: bookings.length,
      bookings,
    });

  } catch (error) {
    return next(error);
  }
}

// ==========================================
// UPDATE BOOKING STATUS
// ==========================================

export async function updateBookingStatus(req, res, next) {
  try {
    const { status } = req.body;

    const allowed = [
      'confirmed',
      'checked_in',
      'completed',
      'cancelled',
    ];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        message: 'Invalid booking status value.',
      });
    }

    const updateOperation = {
      $set: {
        status,
      },
    };

    if (['completed', 'cancelled'].includes(status)) {
      updateOperation.$unset = {
        qrToken: 1,
      };
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      updateOperation,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate(
        'user',
        'fullName studentId email'
      )
      .populate(
        'resource',
        'code label resourceType zoneCode'
      );

    if (!booking) {
      return res.status(404).json({
        message: 'Booking not found.',
      });
    }

    return res.json({
      message: `Booking ${booking.bookingCode} updated to ${status}.`,
      booking,
    });

  } catch (error) {
    return next(error);
  }
}

// ==========================================
// LIST STUDENTS
// ==========================================

export async function listStudents(req, res, next) {
  try {
    const {
      search = '',
      status = 'all',
    } = req.query;

    const filter = {
      role: 'student',
    };

    if (status === 'active') {
      filter.isActive = true;
    } else if (status === 'inactive') {
      filter.isActive = false;
    }

    if (search.trim()) {
      const keyword = search.trim();

      filter.$or = [
        {
          fullName: {
            $regex: keyword,
            $options: 'i',
          },
        },
        {
          studentId: {
            $regex: keyword,
            $options: 'i',
          },
        },
        {
          email: {
            $regex: keyword,
            $options: 'i',
          },
        },
        {
          department: {
            $regex: keyword,
            $options: 'i',
          },
        },
      ];
    }

    const students = await User.find(filter)
      .select('-passwordHash')
      .sort({
        createdAt: -1,
      })
      .lean();

    const studentIds = students.map(
      (student) => student._id
    );

    const bookingCounts = await Booking.aggregate([
      {
        $match: {
          user: {
            $in: studentIds,
          },
        },
      },
      {
        $group: {
          _id: '$user',
          totalBookings: {
            $sum: 1,
          },
        },
      },
    ]);

    const countMap = new Map(
      bookingCounts.map((item) => [
        String(item._id),
        item.totalBookings,
      ])
    );

    const result = students.map((student) => ({
      ...student,
      totalBookings:
        countMap.get(String(student._id)) || 0,
    }));

    return res.json({
      total: result.length,
      students: result,
    });

  } catch (error) {
    return next(error);
  }
}

// ==========================================
// ADMIN REPORTS
// ==========================================

export async function getAdminReports(req, res, next) {
  try {
    const today = getTodayDateString();

    const from = req.query.from || today;
    const to = req.query.to || today;

    const validDate = /^\d{4}-\d{2}-\d{2}$/;

    if (
      !validDate.test(from) ||
      !validDate.test(to) ||
      from > to
    ) {
      return res.status(400).json({
        message: 'Please provide a valid date range.',
      });
    }

    const [
      totalBookings,
      statusSummary,
      dailyBookings,
      resourceUsage,
      resourceSummary,
    ] = await Promise.all([

      Booking.countDocuments({
        date: {
          $gte: from,
          $lte: to,
        },
      }),

      Booking.aggregate([
        {
          $match: {
            date: {
              $gte: from,
              $lte: to,
            },
          },
        },
        {
          $group: {
            _id: '$status',
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      Booking.aggregate([
        {
          $match: {
            date: {
              $gte: from,
              $lte: to,
            },
          },
        },
        {
          $group: {
            _id: '$date',
            count: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            _id: 1,
          },
        },
      ]),

      Booking.aggregate([
        {
          $match: {
            date: {
              $gte: from,
              $lte: to,
            },
            status: {
              $ne: 'cancelled',
            },
          },
        },
        {
          $group: {
            _id: '$resourceCode',
            bookings: {
              $sum: 1,
            },
          },
        },
        {
          $sort: {
            bookings: -1,
          },
        },
        {
          $limit: 10,
        },
      ]),

      Resource.aggregate([
        {
          $match: {
            resourceType: 'pc',
          },
        },
        {
          $group: {
            _id: '$status',
            count: {
              $sum: 1,
            },
          },
        },
      ]),
    ]);

    return res.json({
      period: {
        from,
        to,
      },

      totalBookings,
      statusSummary,
      dailyBookings,
      mostUsedPcs: resourceUsage,
      resourceSummary,
    });

  } catch (error) {
    return next(error);
  }
}

// ==========================================
// CREATE RESOURCE
// ==========================================

export async function createResource(req, res, next) {
  try {
    const {
      code,
      label,
      resourceType,
      zoneCode,
      tier,
      specs,
      software,
      features,
    } = req.body;

    if (
      !code ||
      !resourceType ||
      !zoneCode ||
      !tier
    ) {
      return res.status(400).json({
        message:
          'code, resourceType, zoneCode, and tier are required.',
      });
    }

    const normalizedCode = String(code)
      .trim()
      .toUpperCase();

    const existing = await Resource.findOne({
      code: normalizedCode,
    });

    if (existing) {
      return res.status(409).json({
        message: 'A PC with that code already exists.',
      });
    }

    const resource = await Resource.create({
      code: normalizedCode,

      label: label
        ? String(label).trim()
        : normalizedCode,

      resourceType,

      zoneCode: String(zoneCode)
        .trim()
        .toUpperCase(),

      tier,

      specs: specs || {},

      software: Array.isArray(software)
        ? software
        : [],

      features: Array.isArray(features)
        ? features
        : [],
    });

    return res.status(201).json({
      message: `${resource.code} added successfully.`,
      resource,
    });

  } catch (error) {
    return next(error);
  }
}

// ==========================================
// UPDATE RESOURCE STATUS
// ==========================================

export async function updateResourceStatus(req, res, next) {
  try {
    const {
      status,
      maintenanceNote,
      software,
    } = req.body;

    const update = {};

    if (status) {
      if (
        !['available', 'maintenance'].includes(status)
      ) {
        return res.status(400).json({
          message: 'Status must be available or maintenance.',
        });
      }

      update.status = status;

      if (status === 'available') {
        update.maintenanceNote = '';
      }
    }

    if (typeof maintenanceNote === 'string') {
      update.maintenanceNote = maintenanceNote.trim();
    }

    if (Array.isArray(software)) {
      update.software = software;
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({
        message: 'No valid update information provided.',
      });
    }

    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      update,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!resource) {
      return res.status(404).json({
        message: 'Resource not found.',
      });
    }

    return res.json({
      message: `${resource.code} updated.`,
      resource,
    });

  } catch (error) {
    return next(error);
  }
}

// ==========================================
// GENERATE IT CENTRE QR
// ==========================================

export async function generateItCentreQr(req, res, next) {
  try {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error('JWT_SECRET is not configured.');
    }

    const qrToken = jwt.sign(
      {
        type: 'it-centre-scan',
      },
      secret,
      {
        expiresIn: '10m',
      }
    );

    const qrImage = await QRCode.toDataURL(qrToken);

    return res.json({
      success: true,
      qrImage,
      expiresIn: 600,
    });

  } catch (error) {
    return next(error);
  }
}

// ==========================================
// SCAN STUDENT QR
// CHECK-IN / CHECK-OUT
// ==========================================

export async function scanStudentQr(req, res, next) {
  try {
    const { qrToken } = req.body;

    if (
      typeof qrToken !== 'string' ||
      !qrToken.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please scan a valid student QR code.',
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error('JWT_SECRET is not configured.');
    }

    let payload;

    try {
      payload = jwt.verify(qrToken, secret);
    } catch {
      return res.status(400).json({
        success: false,
        message:
          'QR code is invalid or expired. Please ask the student to refresh their QR code.',
      });
    }

    if (
      payload.type !== 'student-booking' ||
      !payload.bookingId ||
      !payload.studentId ||
      !payload.qrToken
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student booking QR code.',
      });
    }

    const today = getTodayDateString();

    const now = new Date();

    const currentTime = getColomboTime();

    // Find latest booking
    const latestBooking = await Booking.findOne({
      user: payload.studentId,
      zoneCode: LAB_CODE,
    }).sort({
      createdAt: -1,
      _id: -1,
    });

    if (!latestBooking) {
      return res.status(404).json({
        success: false,
        message: 'No booking found for this student.',
      });
    }

    if (
      latestBooking._id.toString() !== payload.bookingId
    ) {
      return res.status(400).json({
        success: false,
        message:
          'This QR code belongs to an older booking. Please use the latest booking QR code.',
      });
    }

    if (
      !['confirmed', 'checked_in'].includes(
        latestBooking.status
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          'The latest booking is no longer active. This QR code cannot be used.',
      });
    }

    const tokenHash = hashQrToken(payload.qrToken);

    const booking = await Booking.findOne({
      _id: payload.bookingId,
      user: payload.studentId,
      qrToken: tokenHash,
      zoneCode: LAB_CODE,
    })
      .select('+qrToken')
      .populate(
        'user',
        'fullName studentId email'
      )
      .populate(
        'resource',
        'code label'
      );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message:
          'QR code is no longer valid. Please refresh the student QR.',
      });
    }

    // Future booking
    if (booking.date > today) {
      return res.status(400).json({
        success: false,
        message:
          `This booking is scheduled for ${booking.date}. Check-in is not available yet.`,
      });
    }

    // Expired booking
    if (booking.date < today) {
      return res.status(400).json({
        success: false,
        message: 'This booking has already expired.',
      });
    }

    // ======================================
    // CHECK-IN
    // ======================================

    if (booking.status === 'confirmed') {

      if (currentTime < booking.startTime) {
        return res.status(400).json({
          success: false,
          message:
            'The student booking time has not started yet.',
        });
      }

      if (currentTime >= booking.endTime) {
        return res.status(400).json({
          success: false,
          message:
            'The student booking time has already ended.',
        });
      }

      const updatedBooking = await Booking.findOneAndUpdate(
        {
          _id: booking._id,
          user: payload.studentId,
          status: 'confirmed',
          date: today,
          zoneCode: LAB_CODE,
          qrToken: tokenHash,
        },
        {
          $set: {
            status: 'checked_in',
            checkedInAt: now,
          },
        },
        {
          new: true,
        }
      )
        .populate(
          'user',
          'fullName studentId email'
        )
        .populate(
          'resource',
          'code label'
        );

      if (!updatedBooking) {
        return res.status(409).json({
          success: false,
          message:
            'Booking status has already changed. Please scan again.',
        });
      }

      return res.status(200).json({
        success: true,
        action: 'check-in',
        message: 'Student check-in successful!',
        booking: updatedBooking,
      });
    }

    // ======================================
    // CHECK-OUT
    // ======================================

    if (booking.status === 'checked_in') {

      const updatedBooking = await Booking.findOneAndUpdate(
        {
          _id: booking._id,
          user: payload.studentId,
          status: 'checked_in',
          date: today,
          zoneCode: LAB_CODE,
          qrToken: tokenHash,
        },
        {
          $set: {
            status: 'completed',
            checkedOutAt: now,
          },
          $unset: {
            qrToken: 1,
          },
        },
        {
          new: true,
        }
      )
        .populate(
          'user',
          'fullName studentId email'
        )
        .populate(
          'resource',
          'code label'
        );

      if (!updatedBooking) {
        return res.status(409).json({
          success: false,
          message:
            'Booking status has already changed. Please scan again.',
        });
      }

      return res.status(200).json({
        success: true,
        action: 'check-out',
        message: 'Student check-out successful!',
        booking: updatedBooking,
      });
    }

    return res.status(400).json({
      success: false,
      message: 'This booking is no longer active.',
    });

  } catch (error) {
    return next(error);
  }
}