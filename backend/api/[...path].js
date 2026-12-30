import 'dotenv/config';
import app from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';

let databaseConnection;

export default async function handler(req, res) {
  try {
    if (!databaseConnection) {
      databaseConnection = connectDatabase(process.env.MONGODB_URI);
    }

    await databaseConnection;

    return app(req, res);
  } catch (error) {
    console.error('Backend error:', error.message);
    databaseConnection = null;

    return res.status(500).json({
      message: 'Database connection failed',
    });
  }
}