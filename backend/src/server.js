import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

// Vercel Serverless වලදී Database එකට connect වෙන්න
connectDatabase(process.env.MONGODB_URI).catch((error) => {
  console.error('Database connection error:', error.message);
});

// Localhost (ඔයාගේ computer එකේ) run කරනකොට විතරක් app.listen() වැඩ කරන්න
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`UniTech IT Center API running at http://localhost:${PORT}`);
  });
}

// Vercel එකට app එක export කරන්න
export default app;