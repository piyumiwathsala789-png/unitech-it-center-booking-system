# MongoDB Database Architecture

The University IT Center Seat & PC Booking Management System uses **MongoDB** with **Mongoose** ODM schemas defined in `backend/src/models/`.

## Collections

1. **`users`** (`User.js`)
   - Stores registered university students and IT Center administrators.
   - Indexed unique fields: `studentId`, `email`.
   - Passwords are stored securely as salted `bcryptjs` hashes (`passwordHash`).

2. **`labzones`** (`LabZone.js`)
   - Represents IT Center zones (`LAB-A`, `LAB-B`, `LAB-C`) with floor location, category, and feature highlights.

3. **`resources`** (`Resource.js`)
   - Stores all bookable study seats (`resourceType: "seat"`) and desktop/GPU PC workstations (`resourceType: "pc"`).
   - Tracks operational status (`available` or `maintenance`), hardware specs (`cpu`, `ram`, `gpu`, `display`, `dockPower`), and pre-installed software packages.

4. **`bookings`** (`Booking.js`)
   - Stores student reservations linked via `user` and `resource` ObjectIds.
   - Compound index `{ resource: 1, date: 1, status: 1 }` powers fast time-slot overlap validation to prevent double-booking.

## Seeding Initial Data

Configure `backend/.env` with your local MongoDB or MongoDB Atlas `MONGODB_URI`, then run:

```bash
cd backend
npm run seed
```
