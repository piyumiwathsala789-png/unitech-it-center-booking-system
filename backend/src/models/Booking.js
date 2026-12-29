import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    // QR SECURITY TOKEN
    qrToken: {
      type: String,
      select: false,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    resource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: true,
      index: true,
    },

    resourceCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    resourceType: {
      type: String,
      enum: ['pc'],
      required: true,
      default: 'pc',
    },

    zoneCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      default: 'LAB-B',
    },

    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
      index: true,
    },

    startTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },

    endTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },

    purpose: {
      type: String,
      trim: true,
      maxlength: 240,
      default: 'Academic coursework & lab practice',
    },

    status: {
      type: String,
      enum: ['confirmed', 'checked_in', 'completed', 'cancelled'],
      default: 'confirmed',
      index: true,
    },

    checkedInAt: {
      type: Date,
      default: null,
    },

    checkedOutAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// BOOKING SEARCH INDEXES

bookingSchema.index({
  resource: 1,
  date: 1,
  status: 1,
});

bookingSchema.index({
  user: 1,
  date: 1,
  status: 1,
});

export default mongoose.model('Booking', bookingSchema);