import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    label: {
      type: String,
      required: true,
      trim: true,
    },

    resourceType: {
      type: String,
      enum: ['pc'],
      required: true,
      default: 'pc',
      index: true,
    },

    zoneCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      index: true,
    },

    tier: {
      type: String,
      enum: ['standard-pc'],
      required: true,
      default: 'standard-pc',
    },

    status: {
      type: String,
      enum: ['available', 'maintenance'],
      default: 'available',
      index: true,
    },

    maintenanceNote: {
      type: String,
      trim: true,
      default: '',
    },

    // TEMPORARY BOOKING LOCK
    bookingLockToken: {
      type: String,
      default: null,
      select: false,
    },

    bookingLockExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },

    specs: {
      cpu: {
        type: String,
        default: '',
      },

      ram: {
        type: String,
        default: '',
      },

      gpu: {
        type: String,
        default: '',
      },

      storage: {
        type: String,
        default: '',
      },

      display: {
        type: String,
        default: '',
      },
    },

    software: {
      type: [String],
      default: [],
    },

    features: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Resource', resourceSchema);