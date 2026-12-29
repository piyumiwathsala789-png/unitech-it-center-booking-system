# University IT Center Seat & PC Booking Management System

A full-stack web application for managing university computer lab seats, high-performance PC workstations, student reservations, and lab administration.

## Technology Stack

- **Frontend:** React, JavaScript, Modern CSS (CSS Cascade Layers, Custom Properties, Responsive Grid/Flexbox)
- **Backend:** Node.js, Express (JavaScript REST API with JWT Authentication)
- **Database:** MongoDB (Mongoose ODM schemas & indexes)

## Project Structure

```text
├── frontend/          # React + Vite frontend application
│   ├── src/
│   │   ├── components/    # Reusable UI components (Navbar, Footer, LabLivePreview)
│   │   ├── context/       # React Context (AuthContext)
│   │   ├── data/          # Initial lab/seat/PC seed metadata for offline UI preview
│   │   ├── pages/         # Page views (Home, Login, Register, Dashboards, Booking)
│   │   ├── services/      # Fetch API client targeting Node.js backend endpoints
│   │   └── styles/        # Layered CSS architecture (tokens, global, components)
│   └── vite.config.js     # Dev server & /api proxy to port 5000
├── backend/           # Node.js + Express REST API, auth middleware, controllers & seed
└── database/          # MongoDB collection documentation
```

## Core System Modules

1. **Student Login** (`/login`)
2. **Student Registration** (`/register`)
3. **Student Dashboard** (`/dashboard`)
4. **Seat Availability** (`/seats`)
5. **PC Availability** (`/pcs`)
6. **Seat and PC Booking** (`/book`)
7. **My Bookings** (`/my-bookings`)
8. **Admin Dashboard** (`/admin`)

## Running Locally

### 1. Backend (Node.js + MongoDB)

```bash
cd backend
cp .env.example .env
# Update MONGODB_URI and JWT_SECRET in .env if needed
npm install
npm run seed
npm run dev
```

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

### Demo Accounts (created by `npm run seed`)
- **Student:** `student@university.edu` (or `STU-2026-0001`) / `Student@123`
- **Admin:** `admin@university.edu` (or `ADM-0001`) / `Admin@123`
