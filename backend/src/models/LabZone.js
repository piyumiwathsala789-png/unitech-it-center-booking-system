import mongoose from 'mongoose';

const labZoneSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    floor: {
      type: String,
      required: true,
      trim: true,
      default: 'University of Vavuniya',
    },

    category: {
      type: String,
      required: true,
      trim: true,
      default: 'Desktop Computers',
    },

    highlights: {
      type: [String],
      default: [
        'Desktop Computers',
        'Individual Seats for Each Computer',
        'Internet Access for Students',
        'VS Code, Node.js and MongoDB',
      ],
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('LabZone', labZoneSchema);