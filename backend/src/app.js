import express from 'express';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
import { connectDatabase } from './config/db.js';

const app = express();

// Allowed origins (comma-separated origins, trailing slashes auto-removed)
const allowedOrigins = [
  'http://localhost:5173',
  'https://unitech-it-center-booking-system.vercel.app',
  ...(process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : []),
]
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// Direct CORS & OPTIONS preflight handler (works reliably on Vercel & Express 4/5)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const normalizedOrigin = origin ? origin.replace(/\/+$/, '') : '';

  if (normalizedOrigin && allowedOrigins.includes(normalizedOrigin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  return next();
});

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'UniTech IT Center Booking API',
    runtime: 'Node.js + Express + MongoDB',
  });
});

// Ensure MongoDB is connected before running any database-backed /api routes
app.use('/api', async (req, res, next) => {
  if (req.path === '/health' || req.method === 'OPTIONS') {
    return next();
  }
  try {
    await connectDatabase();
    return next();
  } catch (err) {
    return next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api', resourceRoutes);
app.use('/api', bookingRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate record violates a unique constraint.' });
  }
  return res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
  });
});

export default app;