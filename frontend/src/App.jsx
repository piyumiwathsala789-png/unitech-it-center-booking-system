import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import SiteBanner from './components/SiteBanner';
import Footer from './components/Footer';
import LabLivePreview from './components/LabLivePreview';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import AvailabilityPage from './pages/AvailabilityPage';
import BookingPage from './pages/BookingPage';
import MyBookingsPage from './pages/MyBookingsPage';
import Features from './pages/Features';
import AdminDashboardPage from './pages/AdminDashboardPage';
import QRScannerPage from './pages/QRScannerPage';

import ProtectedRoute from './components/ProtectedRoute';

const ROUTE_TITLES = {
  '/': 'University of Vavuniya IT Center | Seat & PC Booking System',
  '/login': 'Student Login | University of Vavuniya IT Center',
  '/register': 'Student Registration | University of Vavuniya IT Center',
  '/dashboard': 'Student Dashboard | University of Vavuniya IT Center',
  '/seats': 'Seat Availability | University of Vavuniya IT Center',
  '/pcs': 'PC Availability | University of Vavuniya IT Center',
  '/book': 'Seat & PC Booking | University of Vavuniya IT Center',
  '/my-bookings': 'My Bookings | University of Vavuniya IT Center',
  '/admin': 'Admin Dashboard | University of Vavuniya IT Center',
  '/features': 'Features | University of Vavuniya IT Center',
  '/qr-scanner': 'QR Scanner | University of Vavuniya IT Center',
  '/live-lab': 'Live Lab | University of Vavuniya IT Center',
};

export default function App() {
  const location = useLocation();

  // Admin page එක හඳුනාගැනීම
  const isAdminPage = location.pathname.startsWith('/admin');

  useEffect(() => {
    document.title =
      ROUTE_TITLES[location.pathname] ||
      'University of Vavuniya IT Center';

    // Contact / About section navigation
    if (location.pathname === '/' && location.hash) {
      const hash = location.hash.slice(1);

      const timer = setTimeout(() => {
        const target = document.getElementById(hash);

        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }
      }, 100);

      return () => clearTimeout(timer);
    }

    // Scroll to top when opening another page
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }, [location.pathname, location.hash]);

  return (
    <div className={`app-shell ${isAdminPage ? 'admin-app-shell' : ''}`}>

      {!isAdminPage && (
        <>
          <a
            href="#main-content"
            className="skip-link visually-hidden"
          >
            Skip to main content
          </a>

          <SiteBanner />

          <Navbar />
        </>
      )}

      <main
        id="main-content"
        tabIndex={-1}
      >
        <Routes>

          <Route path="/" element={<HomePage />} />

          <Route path="/features" element={<Features />} />

          <Route path="/live-lab" element={<LabLivePreview />} />

          <Route path="/login" element={<LoginPage />} />

          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/qr-scanner"
            element={
              <ProtectedRoute>
                <QRScannerPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/seats"
            element={
              <AvailabilityPage
                key="seat"
                type="seat"
              />
            }
          />

          <Route
            path="/pcs"
            element={
              <AvailabilityPage
                key="pc"
                type="pc"
              />
            }
          />

          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <BookingPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={<HomePage />}
          />

        </Routes>
      </main>

      {!isAdminPage && <Footer />}

    </div>
  );
}