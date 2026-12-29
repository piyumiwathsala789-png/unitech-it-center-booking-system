import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import LabZone from '../models/LabZone.js';
import Resource from '../models/Resource.js';

const LAB_CODE = 'LAB-B';

const LAB_ZONE_SEED = {
  code: LAB_CODE,
  name: 'University of Vavuniya IT Centre',
  floor: 'University of Vavuniya',
  category: 'Desktop Computers',
  highlights: [
    '50 Desktop Computers with Individual Seats',
    'VS Code, Node.js and MongoDB',
    'Internet Access for Students',
  ],
};

function buildResourcesSeed() {
  return Array.from({ length: 50 }, (_, index) => {
    const number = String(index + 1).padStart(2, '0');

    return {
      code: `PC-B${number}`,
      label: `PC-${number}`,
      resourceType: 'pc',
      zoneCode: LAB_CODE,
      tier: 'standard-pc',
      specs: {
        cpu: 'Intel Core i7',
        ram: '32 GB',
        gpu: 'Integrated Graphics',
        storage: '1 TB SSD',
        display: 'Desktop Monitor',
      },
      software: [
        'VS Code',
        'Node.js',
        'MongoDB Compass',
        'IntelliJ IDEA',
        'Python',
        'Git',
      ],
      features: [
        'Individual Computer Seat',
        'Internet Access',
      ],
    };
  });
}

async function seedDatabase() {
  try {
    await connectDatabase(process.env.MONGODB_URI);

    await LabZone.findOneAndUpdate(
      { code: LAB_CODE },
      {
        $set: LAB_ZONE_SEED,
        $setOnInsert: { isActive: true },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    );

    const resources = buildResourcesSeed();

    const operations = resources.map((resource) => ({
      updateOne: {
        filter: { code: resource.code },
        update: {
          $set: resource,
          $setOnInsert: {
            status: 'available',
            maintenanceNote: '',
          },
        },
        upsert: true,
      },
    }));

    await Resource.bulkWrite(operations);

    const totalPCs = await Resource.countDocuments({
      resourceType: 'pc',
      zoneCode: LAB_CODE,
    });

    console.log('IT Centre seed completed successfully.');
    console.log(`Lab: ${LAB_ZONE_SEED.name}`);
    console.log(`Lab Code: ${LAB_CODE}`);
    console.log(`PCs in database: ${totalPCs}`);
    console.log('Existing users and bookings were preserved.');
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();