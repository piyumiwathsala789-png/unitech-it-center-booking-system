# Node.js + Express + MongoDB Backend

JavaScript REST API for the **University IT Center Seat & PC Booking Management System**.

## Endpoints

### Authentication
- `POST /api/auth/register` — Register a new student account
- `POST /api/auth/login` — Authenticate student or admin and return JWT token
- `GET /api/auth/me` — Get currently signed-in user profile (Bearer token)

### Availability
- `GET /api/zones` — List IT Center lab zones with real-time station counts
- `GET /api/seats` — Seat availability (`?date=YYYY-MM-DD&startTime=HH:mm&endTime=HH:mm&zone=LAB-A`)
- `GET /api/pcs` — PC workstation availability (`?date=...&startTime=...&endTime=...&software=MATLAB&tier=gpu-workstation`)

### Bookings & Student Dashboard
- `POST /api/bookings` — Create a conflict-checked Seat or PC booking
- `GET /api/bookings/my` — Get authenticated student's bookings
- `PATCH /api/bookings/:id/cancel` — Cancel an upcoming booking
- `GET /api/dashboard/student` — Student summary stats + active/upcoming reservations

### Admin Dashboard
- `GET /api/admin/overview` — Center-wide utilization, bookings, and resource counts
- `GET /api/admin/bookings` — All student reservations with filters
- `PATCH /api/admin/bookings/:id/status` — Check in, complete, or cancel a booking
- `POST /api/admin/resources` — Add a new seat or PC workstation
- `PATCH /api/admin/resources/:id` — Toggle `available` / `maintenance` status or update specs

## Setup

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```
