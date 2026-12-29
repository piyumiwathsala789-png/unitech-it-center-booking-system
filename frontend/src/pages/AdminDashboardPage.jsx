import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/admin-dashboard.css';

import {
  Html5Qrcode,
  Html5QrcodeSupportedFormats,
} from 'html5-qrcode';

import {
  Search,
  LayoutDashboard,
  CalendarDays,
  Monitor,
  Users,
  Wrench,
  BarChart3,
  XCircle,
  RefreshCw,
  Menu,
  QrCode,
  CheckCircle,
  AlertCircle,
  Power,
  Plus,
  Clock,
  Activity,
  GraduationCap,
  Laptop,
  CalendarCheck,
  ChevronRight,
  ShieldCheck,
  X,
  Server,
  LogOut,
  Camera,
  ScanLine,
} from 'lucide-react';

import { adminApi } from '../services/api';

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getToday() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatStatus(status) {
  if (!status) return 'N/A';

  return String(status)
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function StatusBadge({ status }) {
  return (
    <span className={`admin-status-badge ${status || 'unknown'}`}>
      <span className="admin-badge-dot" />
      {formatStatus(status)}
    </span>
  );
}

function EmptyState({
  icon: Icon = AlertCircle,
  title,
  description,
}) {
  return (
    <div className="admin-empty-state">
      <div className="admin-empty-icon">
        <Icon size={32} />
      </div>

      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

// ==========================================
// ADMIN DASHBOARD
// ==========================================

export default function AdminDashboardPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  // ==========================================
  // LOGOUT
  // ==========================================

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  // ==========================================
  // OVERVIEW
  // ==========================================

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // ==========================================
  // NAVIGATION
  // ==========================================

  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ==========================================
  // BOOKINGS
  // ==========================================

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState('');
  const [bookingUpdating, setBookingUpdating] = useState('');
  const [bookingSearch, setBookingSearch] = useState('');

  // ==========================================
  // STUDENTS
  // ==========================================

  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentStatus, setStudentStatus] = useState('all');

  // ==========================================
  // COMPUTERS
  // ==========================================

  const [computerUpdating, setComputerUpdating] = useState('');
  const [computerError, setComputerError] = useState('');

  // ==========================================
  // ADD COMPUTER
  // ==========================================

  const [showAddComputer, setShowAddComputer] = useState(false);
  const [addingComputer, setAddingComputer] = useState(false);
  const [addComputerError, setAddComputerError] = useState('');
  const [addComputerSuccess, setAddComputerSuccess] = useState('');

  const [computerForm, setComputerForm] = useState({
    code: '',
    label: '',
    resourceType: 'pc',
    zoneCode: 'LAB-B',
    tier: 'standard',
  });

  // ==========================================
  // REPORTS
  // ==========================================

  const [reports, setReports] = useState(null);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState('');
  const [reportFrom, setReportFrom] = useState(getToday);
  const [reportTo, setReportTo] = useState(getToday);

  // ==========================================
  // QR SCANNER
  // ==========================================

  const scannerRef = useRef(null);
  const scanBusyRef = useRef(false);
  const lastDecodedRef = useRef('');

  const [scannerLoading, setScannerLoading] = useState(false);
  const [scannerError, setScannerError] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [scanBusy, setScanBusy] = useState(false);
  const [scannerKey, setScannerKey] = useState(0);

  // ==========================================
  // SIDEBAR MENU
  // ==========================================

  const menuItems = [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
    },
    {
      id: 'bookings',
      label: 'All Bookings',
      icon: CalendarCheck,
    },
    {
      id: 'cancelled',
      label: 'Cancelled Bookings',
      icon: XCircle,
    },
    {
      id: 'qr',
      label: 'QR Scanner',
      icon: QrCode,
    },
    {
      id: 'computers',
      label: 'Computer Management',
      icon: Monitor,
    },
    {
      id: 'students',
      label: 'Student Management',
      icon: Users,
    },
    {
      id: 'maintenance',
      label: 'Repair & Maintenance',
      icon: Wrench,
    },
    {
      id: 'reports',
      label: 'Reports & Analytics',
      icon: BarChart3,
    },
  ];

  // ==========================================
  // LOAD OVERVIEW
  // ==========================================

  async function loadOverview() {
    try {
      setLoading(true);
      setError('');

      const response = await adminApi.getOverview();
      const data = response.data || response;

      setOverview({
        ...data,
        ...(data.metrics || {}),
      });
    } catch (err) {
      setError(
        err.message || 'Unable to load dashboard information.'
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // LOAD BOOKINGS
  // ==========================================

  async function loadBookings() {
    try {
      setBookingsLoading(true);
      setBookingsError('');

      const response = await adminApi.getAllBookings();

      setBookings(
        response.bookings ||
        response.data?.bookings ||
        []
      );
    } catch (err) {
      setBookingsError(
        err.message || 'Unable to load bookings.'
      );
    } finally {
      setBookingsLoading(false);
    }
  }

  // ==========================================
  // UPDATE BOOKING
  // Only cancellation is available here.
  // Check-in and check-out use QR Scanner.
  // ==========================================

  async function updateBooking(booking, status) {
    if (!booking?._id) return;

    if (status !== 'cancelled') return;

    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    );

    if (!confirmed) return;

    try {
      setBookingUpdating(booking._id);
      setBookingsError('');

      await adminApi.updateBookingStatus(
        booking._id,
        'cancelled'
      );

      await Promise.all([
        loadBookings(),
        loadOverview(),
      ]);
    } catch (err) {
      setBookingsError(
        err.message || 'Unable to cancel booking.'
      );
    } finally {
      setBookingUpdating('');
    }
  }

  // ==========================================
  // LOAD STUDENTS
  // ==========================================

  async function loadStudents() {
    try {
      setStudentsLoading(true);
      setStudentsError('');

      const params = new URLSearchParams();

      if (studentSearch.trim()) {
        params.set('search', studentSearch.trim());
      }

      params.set('status', studentStatus);

      const response = await adminApi.getAllStudents(
        `?${params.toString()}`
      );

      setStudents(
        response.students ||
        response.data?.students ||
        []
      );
    } catch (err) {
      setStudentsError(
        err.message || 'Unable to load students.'
      );
    } finally {
      setStudentsLoading(false);
    }
  }

  // ==========================================
  // UPDATE COMPUTER STATUS
  // ==========================================

  async function updateComputerStatus(resource, newStatus) {
    if (!resource?._id) return;

    try {
      setComputerUpdating(resource._id);
      setComputerError('');

      await adminApi.updateResourceStatus(
        resource._id,
        {
          status: newStatus,
        }
      );

      await loadOverview();
    } catch (err) {
      setComputerError(
        err.message || 'Unable to update computer status.'
      );
    } finally {
      setComputerUpdating('');
    }
  }

  // ==========================================
  // COMPUTER FORM
  // ==========================================

  function handleComputerFormChange(event) {
    const { name, value } = event.target;

    setComputerForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // ==========================================
  // ADD COMPUTER
  // ==========================================

  async function handleAddComputer(event) {
    event.preventDefault();

    try {
      setAddingComputer(true);
      setAddComputerError('');
      setAddComputerSuccess('');

      if (
        !computerForm.code.trim() ||
        !computerForm.zoneCode.trim() ||
        !computerForm.tier.trim()
      ) {
        throw new Error(
          'Please fill in all required fields.'
        );
      }

      const payload = {
        ...computerForm,
        code: computerForm.code.trim().toUpperCase(),
        label:
          computerForm.label.trim() ||
          computerForm.code.trim().toUpperCase(),
        zoneCode: computerForm.zoneCode.trim().toUpperCase(),
      };

      const response = await adminApi.createResource(payload);

      setAddComputerSuccess(
        response.message || 'Computer added successfully.'
      );

      setComputerForm({
        code: '',
        label: '',
        resourceType: 'pc',
        zoneCode: 'LAB-B',
        tier: 'standard',
      });

      await loadOverview();

      setTimeout(() => {
        setShowAddComputer(false);
        setAddComputerSuccess('');
      }, 1200);
    } catch (err) {
      setAddComputerError(
        err.message || 'Unable to add computer.'
      );
    } finally {
      setAddingComputer(false);
    }
  }

  // ==========================================
  // LOAD REPORTS
  // ==========================================

  async function loadReports() {
    try {
      setReportsLoading(true);
      setReportsError('');

      if (
        reportFrom &&
        reportTo &&
        reportFrom > reportTo
      ) {
        throw new Error(
          'From date cannot be after To date.'
        );
      }

      const params = new URLSearchParams();

      if (reportFrom) params.set('from', reportFrom);
      if (reportTo) params.set('to', reportTo);

      const response = await adminApi.getReports(
        `?${params.toString()}`
      );

      setReports(response.data || response);
    } catch (err) {
      setReportsError(
        err.message || 'Unable to generate reports.'
      );
    } finally {
      setReportsLoading(false);
    }
  }

  // ==========================================
  // ADMIN QR SCANNER
  // ==========================================

  async function stopScanner() {
    const scanner = scannerRef.current;

    if (!scanner) return;

    scannerRef.current = null;

    try {
      if (scanner.isScanning) {
        await scanner.stop();
      }

      await scanner.clear();
    } catch (error) {
      console.warn('QR scanner cleanup:', error);
    }
  }

  // ==========================================
  // HANDLE STUDENT QR SCAN
  // ==========================================

  async function handleStudentQrScan(decodedText) {
    if (!decodedText || scanBusyRef.current) return;

    if (lastDecodedRef.current === decodedText) return;

    lastDecodedRef.current = decodedText;
    scanBusyRef.current = true;

    setScanBusy(true);
    setScannerError('');

    try {
      const response = await adminApi.scanStudentQr(decodedText);
      const data = response?.data || response;

      setScanResult(data);
      await stopScanner();
    } catch (error) {
      console.error('Student QR verification failed:', error);

      setScannerError(
        error?.message || 'Unable to verify student QR code.'
      );

      lastDecodedRef.current = '';
    } finally {
      scanBusyRef.current = false;
      setScanBusy(false);
    }
  }

  // ==========================================
  // SCAN NEXT STUDENT / RETRY
  // ==========================================

  async function scanNextStudent() {
    scanBusyRef.current = false;
    lastDecodedRef.current = '';

    setScanResult(null);
    setScannerError('');
    setScanBusy(false);
    setScannerLoading(false);

    await stopScanner();

    setScannerKey((previous) => previous + 1);
  }

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    loadOverview();
  }, []);

  // ==========================================
  // SECTION DATA LOAD
  // ==========================================

  useEffect(() => {
    if (
      activeSection === 'bookings' ||
      activeSection === 'cancelled'
    ) {
      loadBookings();
    }

    if (activeSection === 'students') {
      loadStudents();
    }

    if (activeSection === 'reports') {
      loadReports();
    }
  }, [activeSection]);

 // ==========================================
// QR SCANNER CAMERA - DEVICE SELECTION FIX
// ==========================================

useEffect(() => {
  if (activeSection !== 'qr' || scanResult) {
    return undefined;
  }

  let cancelled = false;
  let localScanner = null;
  let startPromise = null;

  async function cleanupScanner() {
    try {
      if (startPromise) {
        await startPromise.catch(() => {});
      }

      if (localScanner?.isScanning) {
        await localScanner.stop();
      }

      if (localScanner) {
        await localScanner.clear();
      }
    } catch (error) {
      console.warn('Scanner cleanup:', error);
    }

    if (scannerRef.current === localScanner) {
      scannerRef.current = null;
    }
  }

  async function startScanner() {
    try {
      setScannerLoading(true);
      setScannerError('');

      await stopScanner();

      if (cancelled) return;

      // GET AVAILABLE CAMERAS
      const cameras = await Html5Qrcode.getCameras();

      if (cancelled) return;

      console.log('AVAILABLE CAMERAS:', cameras);

      if (!cameras || cameras.length === 0) {
        throw new Error(
          'No camera found. Please connect a webcam.'
        );
      }

      // SELECT CAMERA
      const selectedCamera =
        cameras.find((camera) =>
          /back|rear|environment/i.test(camera.label)
        ) || cameras[0];

      console.log(
        'SELECTED CAMERA:',
        selectedCamera.label,
        selectedCamera.id
      );

      // CREATE SCANNER
      localScanner = new Html5Qrcode(
        'admin-qr-reader',
        {
          verbose: true,
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
          ],
        }
      );

      scannerRef.current = localScanner;

      // START CAMERA USING DEVICE ID
startPromise = localScanner.start(
  selectedCamera.id,
  {
    fps: 15,
    qrbox: {
      width: 250,
      height: 250,
    },
    aspectRatio: 1,
    disableFlip: false,
  },
  async (decodedText) => {
    if (cancelled || scanBusyRef.current) return;

    console.log('QR CODE DETECTED:', decodedText);

    await handleStudentQrScan(decodedText);
  },
  (errorMessage) => {
    // Normal unsuccessful frames are ignored.
  }
);
      await startPromise;

      if (cancelled) {
        await cleanupScanner();
        return;
      }

      setScannerLoading(false);

      console.log('QR CAMERA STARTED SUCCESSFULLY');

    } catch (error) {
      console.error('QR CAMERA ERROR:', error);

      if (!cancelled) {
        setScannerLoading(false);

        setScannerError(
          error?.message ||
          'Unable to start camera.'
        );
      }

      await cleanupScanner();
    }
  }

  startScanner();

  return () => {
    cancelled = true;
    cleanupScanner();
  };

}, [activeSection, scannerKey, scanResult]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const stats = [
    {
      label: 'Total Students',
      value: overview?.totalStudents ?? 0,
      icon: Users,
      color: 'blue',
      description: 'Registered students',
    },
    {
      label: 'Total Computers',
      value: overview?.totalPcs ?? 0,
      icon: Monitor,
      color: 'purple',
      description: 'Registered computers',
    },
    {
      label: 'Available PCs',
      value: overview?.availablePcs ?? 0,
      icon: CheckCircle,
      color: 'green',
      description: 'Ready for booking',
    },
    {
      label: 'Booked PCs',
      value: overview?.bookedPcs ?? 0,
      icon: CalendarCheck,
      color: 'orange',
      description: 'Currently booked today',
    },
    {
      label: "Today's Bookings",
      value: overview?.todaysBookings ?? 0,
      icon: CalendarDays,
      color: 'cyan',
      description: 'Total bookings today',
    },
    {
      label: 'Cancelled Bookings',
      value: overview?.cancelledBookings ?? 0,
      icon: XCircle,
      color: 'red',
      description: 'Cancelled today',
    },
    {
      label: 'Under Maintenance',
      value: overview?.maintenanceCount ?? 0,
      icon: Wrench,
      color: 'yellow',
      description: 'Computers unavailable',
    },
  ];

  // ==========================================
  // FILTER BOOKINGS
  // ==========================================

  const visibleBookings = bookings.filter((booking) => {
    if (
      activeSection === 'cancelled' &&
      booking.status !== 'cancelled'
    ) {
      return false;
    }

    const search = bookingSearch.toLowerCase().trim();

    if (!search) return true;

    return [
      booking.bookingCode,
      booking.user?.fullName,
      booking.user?.studentId,
      booking.resource?.code,
      booking.resourceCode,
    ]
      .filter(Boolean)
      .some((value) =>
        String(value).toLowerCase().includes(search)
      );
  });

  // ==========================================
  // RESOURCE DATA
  // ==========================================

  const resources = overview?.resources || [];

  const computers = resources.filter(
    (resource) => resource.resourceType === 'pc'
  );

  const availableComputers = computers.filter(
    (resource) => resource.status === 'available'
  );

  const maintenanceComputers = computers.filter(
    (resource) => resource.status === 'maintenance'
  );

  // ==========================================
  // ACTIVE MENU
  // ==========================================

  const activeMenu = menuItems.find(
    (item) => item.id === activeSection
  );

  // ==========================================
  // REPORT CALCULATIONS
  // ==========================================

  const totalDailyBookings =
    reports?.dailyBookings?.reduce(
      (sum, item) => sum + item.count,
      0
    ) || 0;

  const maxDailyBookings = Math.max(
    1,
    ...(reports?.dailyBookings || []).map(
      (item) => item.count
    )
  );

  // ==========================================
  // REFRESH
  // ==========================================

  function handleRefresh() {
    if (activeSection === 'qr') {
      scanNextStudent();
    } else if (
      activeSection === 'bookings' ||
      activeSection === 'cancelled'
    ) {
      loadBookings();
    } else if (activeSection === 'students') {
      loadStudents();
    } else if (activeSection === 'reports') {
      loadReports();
    } else {
      loadOverview();
    }
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="admin-dashboard">

      {/* SIDEBAR */}

      <aside
        className={`admin-sidebar ${
          sidebarOpen ? 'open' : ''
        }`}
      >
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <Monitor size={25} />
          </div>

          <div>
            <h2>UniTech</h2>
            <span>IT Centre Admin</span>
          </div>

          <button
            className="admin-close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="admin-logout-btn"
        >
          <LogOut size={19} />
          <span>Sign Out</span>
        </button>

        <div className="admin-menu-heading">
          WORKSPACE
        </div>

        <nav className="admin-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`admin-menu-item ${
                  activeSection === item.id ? 'active' : ''
                }`}
                onClick={() => {
                  setActiveSection(item.id);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />

                <span>{item.label}</span>

                {activeSection === item.id && (
                  <ChevronRight
                    size={16}
                    className="admin-nav-arrow"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-status-dot" />

          <div>
            <strong>LAB-B Operational</strong>
            <span>50 Computer Centre</span>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      {/* MAIN CONTENT */}

      <section className="admin-main">

        {/* TOPBAR */}

        <header className="admin-topbar">
          <button
            className="admin-mobile-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={23} />
          </button>

          <div className="admin-page-heading">
            <h1>{activeMenu?.label || 'Dashboard'}</h1>

            <p>
              University of Vavuniya · IT Centre Management
            </p>
          </div>

          <div className="admin-topbar-actions">
            <div className="admin-live-indicator">
              <span />
              System Online
            </div>

            <button
              className="admin-refresh-button"
              onClick={handleRefresh}
              disabled={
                loading ||
                bookingsLoading ||
                studentsLoading ||
                reportsLoading ||
                scannerLoading ||
                scanBusy
              }
            >
              <RefreshCw size={17} />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        <div className="admin-content">

          {/* ================================== */}
          {/* OVERVIEW */}
          {/* ================================== */}

          {activeSection === 'overview' && (
            <>
              <div className="admin-welcome">
                <div>
                  <span className="admin-eyebrow">
                    <ShieldCheck size={15} />
                    ADMINISTRATION PANEL
                  </span>

                  <h2>Welcome to UniTech Dashboard</h2>

                  <p>
                    Monitor, manage and control your IT Centre
                    operations from one central place.
                  </p>

                  <button
                    className="admin-welcome-button"
                    onClick={() =>
                      setActiveSection('bookings')
                    }
                  >
                    Manage Bookings
                    <ChevronRight size={17} />
                  </button>
                </div>

                <div className="admin-welcome-icon">
                  <LayoutDashboard size={58} />
                </div>
              </div>

              {loading ? (
                <div className="admin-message">
                  <RefreshCw
                    className="admin-spin"
                    size={22}
                  />
                  Loading dashboard information...
                </div>
              ) : error ? (
                <div className="admin-error">
                  <AlertCircle size={20} />
                  {error}

                  <button onClick={loadOverview}>
                    Try Again
                  </button>
                </div>
              ) : (
                <>
                  <div className="admin-section-title">
                    <div>
                      <h3>Centre Overview</h3>
                      <p>Real-time IT Centre statistics</p>
                    </div>

                    <span className="admin-today-label">
                      <Clock size={15} />
                      {getToday()}
                    </span>
                  </div>

                  <div className="admin-stats-grid">
                    {stats.map((stat) => {
                      const Icon = stat.icon;

                      return (
                        <article
                          className={`admin-stat-card ${stat.color}`}
                          key={stat.label}
                        >
                          <div className="admin-stat-top">
                            <div className="admin-stat-icon">
                              <Icon size={23} />
                            </div>

                            <Activity
                              size={17}
                              className="admin-stat-activity"
                            />
                          </div>

                          <div className="admin-stat-value">
                            {stat.value}
                          </div>

                          <div className="admin-stat-label">
                            {stat.label}
                          </div>

                          <div className="admin-stat-description">
                            {stat.description}
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  <div className="admin-bottom-grid">

                    {/* CENTRE INFORMATION */}

                    <section className="admin-panel">
                      <div className="admin-panel-heading">
                        <div>
                          <h3>IT Centre Information</h3>
                          <p>Current centre configuration</p>
                        </div>

                        <div className="admin-heading-icon blue">
                          <Server size={22} />
                        </div>
                      </div>

                      <div className="admin-info-row">
                        <span>Centre Name</span>
                        <strong>
                          University of Vavuniya IT Centre
                        </strong>
                      </div>

                      <div className="admin-info-row">
                        <span>Laboratory</span>
                        <strong>LAB-B</strong>
                      </div>

                      <div className="admin-info-row">
                        <span>Total Computers</span>
                        <strong>{computers.length} PCs</strong>
                      </div>

                      <div className="admin-info-row">
                        <span>Available Computers</span>
                        <strong>
                          {availableComputers.length}
                        </strong>
                      </div>

                      <div className="admin-info-row">
                        <span>System Status</span>

                        <strong className="admin-online">
                          <span />
                          Active
                        </strong>
                      </div>
                    </section>

                    {/* QUICK ACTIONS */}

                    <section className="admin-panel">
                      <div className="admin-panel-heading">
                        <div>
                          <h3>Quick Actions</h3>
                          <p>Manage daily operations</p>
                        </div>

                        <div className="admin-heading-icon purple">
                          <Activity size={22} />
                        </div>
                      </div>

                      <div className="admin-quick-actions">
                        <button
                          onClick={() =>
                            setActiveSection('bookings')
                          }
                        >
                          <CalendarDays size={19} />
                          <span>View All Bookings</span>
                          <ChevronRight size={16} />
                        </button>

                        <button
                          onClick={() =>
                            setActiveSection('computers')
                          }
                        >
                          <Monitor size={19} />
                          <span>Manage Computers</span>
                          <ChevronRight size={16} />
                        </button>

                        <button
                          onClick={() =>
                            setActiveSection('maintenance')
                          }
                        >
                          <Wrench size={19} />
                          <span>Repair & Maintenance</span>
                          <ChevronRight size={16} />
                        </button>

                        <button
                          onClick={() =>
                            setActiveSection('students')
                          }
                        >
                          <Users size={19} />
                          <span>Student Management</span>
                          <ChevronRight size={16} />
                        </button>

                        <button
                          onClick={() =>
                            setActiveSection('reports')
                          }
                        >
                          <BarChart3 size={19} />
                          <span>View Reports</span>
                          <ChevronRight size={16} />
                        </button>

                        <button
                          onClick={() =>
                            setActiveSection('qr')
                          }
                        >
                          <ScanLine size={19} />
                          <span>Open QR Scanner</span>
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </section>
                  </div>
                </>
              )}
            </>
          )}

          {/* ================================== */}
          {/* ADMIN QR SCANNER */}
          {/* ================================== */}

          {activeSection === 'qr' && (
            <section className="admin-panel admin-qr-panel">

              <div className="admin-panel-heading">
                <div>
                  <h3>Student QR Scanner</h3>
                  <p>
                    Scan the QR code displayed on the student's
                    dashboard to verify their booking.
                  </p>
                </div>

                <div className="admin-heading-icon purple">
                  <QrCode size={25} />
                </div>
              </div>

              {!scanResult ? (
                <>
                  <div className="admin-qr-container">

                    <div className="admin-qr-scanner-box">
                      <div
                        id="admin-qr-reader"
                        style={{
                          width: '100%',
                          maxWidth: '420px',
                          margin: '0 auto',
                        }}
                      />
                    </div>

                    {scannerLoading && (
                      <div className="admin-message">
                        <RefreshCw
                          size={20}
                          className="admin-spin"
                        />
                        Starting camera...
                      </div>
                    )}

                    {scanBusy && (
                      <div className="admin-message">
                        <RefreshCw
                          size={20}
                          className="admin-spin"
                        />
                        Verifying student booking...
                      </div>
                    )}

                    {scannerError && (
                      <div className="admin-error">
                        <AlertCircle size={20} />
                        {scannerError}

                        <button
                          type="button"
                          onClick={scanNextStudent}
                        >
                          Try Again
                        </button>
                      </div>
                    )}

                    <div className="admin-qr-instructions">
                      <div>
                        <Camera size={18} />
                        Allow camera access to start scanning.
                      </div>

                      <div>
                        <CheckCircle size={18} />
                        Ask the student to open their own QR code.
                      </div>

                      <div>
                        <CheckCircle size={18} />
                        Only valid student booking QR codes can be verified.
                      </div>

                      <div>
                        <CheckCircle size={18} />
                        The QR code is valid for a limited time.
                      </div>

                      <div>
                        <ShieldCheck size={18} />
                        Check-in and check-out are handled through this scanner.
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="admin-qr-result">

                  <div className="admin-qr-result-icon">
                    <CheckCircle size={42} />
                  </div>

                  <h2>
                    {scanResult.message ||
                      'QR Code Verified Successfully'}
                  </h2>

                  <p>
                    Student booking verification completed.
                  </p>

                  <div className="admin-qr-result-details">

                    <div className="admin-info-row">
                      <span>Student Name</span>
                      <strong>
                        {scanResult.booking?.studentName ||
                          scanResult.booking?.user?.fullName ||
                          scanResult.student?.fullName ||
                          scanResult.user?.fullName ||
                          'N/A'}
                      </strong>
                    </div>

                    <div className="admin-info-row">
                      <span>Student ID</span>
                      <strong>
                        {scanResult.booking?.studentId ||
                          scanResult.booking?.user?.studentId ||
                          scanResult.student?.studentId ||
                          scanResult.user?.studentId ||
                          'N/A'}
                      </strong>
                    </div>

                    <div className="admin-info-row">
                      <span>Booking Code</span>
                      <strong>
                        {scanResult.booking?.bookingCode ||
                          scanResult.bookingCode ||
                          'N/A'}
                      </strong>
                    </div>

                    <div className="admin-info-row">
                      <span>Computer</span>
                      <strong>
                        {scanResult.booking?.resourceCode ||
                          scanResult.booking?.resource?.code ||
                          scanResult.resourceCode ||
                          'N/A'}
                      </strong>
                    </div>

                    <div className="admin-info-row">
                      <span>Booking Status</span>
                      <strong>
                        {formatStatus(
                          scanResult.booking?.status ||
                          scanResult.status ||
                          'verified'
                        )}
                      </strong>
                    </div>

                    <div className="admin-info-row">
                      <span>Action</span>
                      <strong className="admin-online">
                        {formatStatus(
                          scanResult.action || 'verified'
                        )}
                      </strong>
                    </div>
                  </div>

                  <button
                    className="admin-primary-button"
                    onClick={scanNextStudent}
                  >
                    <QrCode size={18} />
                    Scan Next Student
                  </button>
                </div>
              )}
            </section>
          )}

          {/* ================================== */}
          {/* BOOKINGS */}
          {/* ================================== */}

          {(activeSection === 'bookings' ||
            activeSection === 'cancelled') && (
            <section className="admin-panel">

              <div className="admin-panel-heading">
                <div>
                  <h3>
                    {activeSection === 'cancelled'
                      ? 'Cancelled Bookings'
                      : 'All Bookings'}
                  </h3>

                  <p>
                    {visibleBookings.length} bookings displayed
                  </p>
                </div>

                <div className="admin-heading-icon blue">
                  <CalendarDays size={24} />
                </div>
              </div>

              <div className="admin-toolbar">
                <div className="admin-search-box">
                  <Search size={19} />

                  <input
                    type="text"
                    placeholder="Search booking, student or PC..."
                    value={bookingSearch}
                    onChange={(event) =>
                      setBookingSearch(event.target.value)
                    }
                  />
                </div>
              </div>

              {bookingsLoading ? (
                <div className="admin-message">
                  Loading bookings...
                </div>
              ) : bookingsError ? (
                <div className="admin-error">
                  {bookingsError}

                  <button onClick={loadBookings}>
                    Try Again
                  </button>
                </div>
              ) : visibleBookings.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="No Bookings Found"
                  description="There are no bookings matching your search."
                />
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-bookings-table">
                    <thead>
                      <tr>
                        <th>Booking ID</th>
                        <th>Student</th>
                        <th>Registration No.</th>
                        <th>Computer</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>

                        {activeSection !== 'cancelled' && (
                          <th>Actions</th>
                        )}
                      </tr>
                    </thead>

                    <tbody>
                      {visibleBookings.map((booking) => (
                        <tr key={booking._id}>
                          <td>
                            <strong>
                              {booking.bookingCode ||
                                booking._id}
                            </strong>
                          </td>

                          <td>
                            {booking.user?.fullName || 'N/A'}
                          </td>

                          <td>
                            {booking.user?.studentId || 'N/A'}
                          </td>

                          <td>
                            <span className="admin-pc-code">
                              {booking.resource?.code ||
                                booking.resourceCode ||
                                'N/A'}
                            </span>
                          </td>

                          <td>{booking.date}</td>

                          <td>
                            {booking.startTime} - {booking.endTime}
                          </td>

                          <td>
                            <StatusBadge status={booking.status} />
                          </td>

                          {activeSection !== 'cancelled' && (
                            <td>
                              <div className="admin-action-buttons">

                                {booking.status === 'confirmed' && (
                                  <>
                                    <button
                                      className="admin-action-button danger"
                                      disabled={
                                        bookingUpdating === booking._id
                                      }
                                      onClick={() =>
                                        updateBooking(
                                          booking,
                                          'cancelled'
                                        )
                                      }
                                      title="Cancel booking"
                                    >
                                      <XCircle size={15} />
                                      Cancel
                                    </button>

                                    <span className="admin-updating-text">
                                      Check-in via QR Scanner
                                    </span>
                                  </>
                                )}

                                {booking.status === 'checked_in' && (
                                  <span className="admin-updating-text">
                                    Check-out via QR Scanner
                                  </span>
                                )}

                                {bookingUpdating === booking._id && (
                                  <span className="admin-updating-text">
                                    Updating...
                                  </span>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* ================================== */}
          {/* STUDENTS */}
          {/* ================================== */}

          {activeSection === 'students' && (
            <section className="admin-panel">

              <div className="admin-panel-heading">
                <div>
                  <h3>Student Management</h3>
                  <p>
                    View and search registered university students.
                  </p>
                </div>

                <div className="admin-heading-icon purple">
                  <GraduationCap size={25} />
                </div>
              </div>

              <div className="admin-toolbar">
                <div className="admin-search-box">
                  <Search size={19} />

                  <input
                    type="text"
                    placeholder="Search name, email or registration number..."
                    value={studentSearch}
                    onChange={(event) =>
                      setStudentSearch(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        loadStudents();
                      }
                    }}
                  />
                </div>

                <select
                  className="admin-select"
                  value={studentStatus}
                  onChange={(event) =>
                    setStudentStatus(event.target.value)
                  }
                >
                  <option value="all">All Students</option>
                  <option value="active">Active Students</option>
                  <option value="inactive">Inactive Students</option>
                </select>

                <button
                  className="admin-primary-button"
                  onClick={loadStudents}
                  disabled={studentsLoading}
                >
                  <Search size={17} />
                  Search
                </button>
              </div>

              {studentsLoading ? (
                <div className="admin-message">
                  Loading students...
                </div>
              ) : studentsError ? (
                <div className="admin-error">
                  {studentsError}

                  <button onClick={loadStudents}>
                    Try Again
                  </button>
                </div>
              ) : students.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No Students Found"
                  description="No students match your search criteria."
                />
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-bookings-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Registration No.</th>
                        <th>Email</th>
                        <th>Department</th>
                        <th>Total Bookings</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {students.map((student) => (
                        <tr key={student._id}>
                          <td>
                            <div className="admin-student-cell">
                              <div className="admin-student-avatar">
                                {(student.fullName || 'S')
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>

                              <strong>
                                {student.fullName || 'N/A'}
                              </strong>
                            </div>
                          </td>

                          <td>
                            {student.studentId || 'N/A'}
                          </td>

                          <td>
                            {student.email || 'N/A'}
                          </td>

                          <td>
                            {student.department || 'N/A'}
                          </td>

                          <td>
                            <strong>
                              {student.totalBookings ?? 0}
                            </strong>
                          </td>

                          <td>
                            <StatusBadge
                              status={
                                student.isActive
                                  ? 'active'
                                  : 'inactive'
                              }
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="admin-table-footer">
                Total students displayed: {students.length}
              </div>
            </section>
          )}

          {/* ================================== */}
          {/* COMPUTER MANAGEMENT */}
          {/* ================================== */}

          {activeSection === 'computers' && (
            <section className="admin-panel">

              <div className="admin-panel-heading">
                <div>
                  <h3>Computer Management</h3>
                  <p>
                    Manage computer availability and maintenance status.
                  </p>
                </div>

                <div className="admin-heading-icon blue">
                  <Monitor size={25} />
                </div>
              </div>

              <div className="admin-computer-summary">

                <div className="admin-computer-summary-card blue">
                  <Monitor size={22} />
                  <h2>{computers.length}</h2>
                  <p>Total Computers</p>
                </div>

                <div className="admin-computer-summary-card green">
                  <CheckCircle size={22} />
                  <h2>{availableComputers.length}</h2>
                  <p>Available</p>
                </div>

                <div className="admin-computer-summary-card red">
                  <Wrench size={22} />
                  <h2>{maintenanceComputers.length}</h2>
                  <p>Maintenance</p>
                </div>
              </div>

              <div className="admin-computer-toolbar">
                <div>
                  <h3>Registered Computers</h3>
                  <p>Manage your IT Centre devices</p>
                </div>

                <button
                  className="admin-primary-button"
                  onClick={() => {
                    setShowAddComputer(!showAddComputer);
                    setAddComputerError('');
                    setAddComputerSuccess('');
                  }}
                >
                  {showAddComputer ? (
                    <X size={17} />
                  ) : (
                    <Plus size={17} />
                  )}

                  {showAddComputer
                    ? 'Close Form'
                    : 'Add New PC'}
                </button>
              </div>

              {/* ADD COMPUTER FORM */}

              {showAddComputer && (
                <form
                  className="admin-add-computer-form"
                  onSubmit={handleAddComputer}
                >
                  <div className="admin-form-heading">
                    <div className="admin-heading-icon purple">
                      <Laptop size={22} />
                    </div>

                    <div>
                      <h3>Add New Computer</h3>
                      <p>
                        Enter the new computer details below.
                      </p>
                    </div>
                  </div>

                  <div className="admin-form-grid">

                    <div className="admin-form-group">
                      <label>Computer Code *</label>

                      <input
                        name="code"
                        value={computerForm.code}
                        onChange={handleComputerFormChange}
                        placeholder="Example: PC-B51"
                        required
                      />
                    </div>

                    <div className="admin-form-group">
                      <label>Computer Label</label>

                      <input
                        name="label"
                        value={computerForm.label}
                        onChange={handleComputerFormChange}
                        placeholder="Example: Computer 51"
                      />
                    </div>

                    <div className="admin-form-group">
                      <label>Resource Type *</label>

                      <select
                        name="resourceType"
                        value={computerForm.resourceType}
                        onChange={handleComputerFormChange}
                      >
                        <option value="pc">
                          Computer / PC
                        </option>
                      </select>
                    </div>

                    <div className="admin-form-group">
                      <label>Lab / Zone Code *</label>

                      <input
                        name="zoneCode"
                        value={computerForm.zoneCode}
                        onChange={handleComputerFormChange}
                        placeholder="LAB-B"
                        required
                      />
                    </div>

                    <div className="admin-form-group">
                      <label>Computer Tier *</label>

                      <select
                        name="tier"
                        value={computerForm.tier}
                        onChange={handleComputerFormChange}
                      >
                        <option value="standard">
                          Standard
                        </option>

                        <option value="high-performance">
                          High Performance
                        </option>

                        <option value="premium">
                          Premium
                        </option>
                      </select>
                    </div>
                  </div>

                  {addComputerError && (
                    <div className="admin-error">
                      <AlertCircle size={18} />
                      {addComputerError}
                    </div>
                  )}

                  {addComputerSuccess && (
                    <div className="admin-success-message">
                      <CheckCircle size={18} />
                      {addComputerSuccess}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="admin-primary-button"
                    disabled={addingComputer}
                  >
                    <Plus size={17} />

                    {addingComputer
                      ? 'Adding Computer...'
                      : 'Add Computer'}
                  </button>
                </form>
              )}

              {computerError && (
                <div className="admin-error">
                  {computerError}
                </div>
              )}

              {loading ? (
                <div className="admin-message">
                  Loading computers...
                </div>
              ) : computers.length === 0 ? (
                <EmptyState
                  icon={Monitor}
                  title="No Computers Found"
                  description="No computer records are currently available."
                />
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-bookings-table">
                    <thead>
                      <tr>
                        <th>Computer</th>
                        <th>Lab</th>
                        <th>Tier</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {computers.map((pc) => (
                        <tr key={pc._id}>
                          <td>
                            <strong>{pc.code}</strong>
                            <br />
                            <small>
                              {pc.label || 'Computer'}
                            </small>
                          </td>

                          <td>{pc.zoneCode || 'LAB-B'}</td>

                          <td>
                            {formatStatus(
                              pc.tier || 'standard'
                            )}
                          </td>

                          <td>
                            <StatusBadge status={pc.status} />
                          </td>

                          <td>
                            <button
                              className={`admin-action-button ${
                                pc.status === 'maintenance'
                                  ? 'success'
                                  : 'danger'
                              }`}
                              disabled={
                                computerUpdating === pc._id
                              }
                              onClick={() =>
                                updateComputerStatus(
                                  pc,
                                  pc.status === 'maintenance'
                                    ? 'available'
                                    : 'maintenance'
                                )
                              }
                            >
                              {computerUpdating === pc._id ? (
                                'Updating...'
                              ) : pc.status === 'maintenance' ? (
                                <>
                                  <Power size={15} />
                                  Set Available
                                </>
                              ) : (
                                <>
                                  <Wrench size={15} />
                                  Maintenance
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* ================================== */}
          {/* MAINTENANCE */}
          {/* ================================== */}

          {activeSection === 'maintenance' && (
            <section className="admin-panel">

              <div className="admin-panel-heading">
                <div>
                  <h3>Repair & Maintenance</h3>
                  <p>
                    Monitor computers currently under maintenance.
                  </p>
                </div>

                <div className="admin-heading-icon orange">
                  <Wrench size={25} />
                </div>
              </div>

              <div className="admin-maintenance-highlight">
                <div>
                  <span>Computers Under Maintenance</span>

                  <h2>
                    {maintenanceComputers.length}
                  </h2>

                  <p>Devices currently unavailable</p>
                </div>

                <div className="admin-maintenance-icon">
                  <Wrench size={42} />
                </div>
              </div>

              {computerError && (
                <div className="admin-error">
                  {computerError}
                </div>
              )}

              {loading ? (
                <div className="admin-message">
                  Loading maintenance records...
                </div>
              ) : maintenanceComputers.length === 0 ? (
                <EmptyState
                  icon={CheckCircle}
                  title="All Computers Operational"
                  description="There are no computers currently under maintenance."
                />
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-bookings-table">
                    <thead>
                      <tr>
                        <th>Computer</th>
                        <th>Lab</th>
                        <th>Maintenance Note</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {maintenanceComputers.map((pc) => (
                        <tr key={pc._id}>
                          <td>
                            <strong>{pc.code}</strong>
                          </td>

                          <td>
                            {pc.zoneCode || 'LAB-B'}
                          </td>

                          <td>
                            {pc.maintenanceNote ||
                              'No maintenance note'}
                          </td>

                          <td>
                            <StatusBadge status={pc.status} />
                          </td>

                          <td>
                            <button
                              className="admin-action-button success"
                              disabled={
                                computerUpdating === pc._id
                              }
                              onClick={() =>
                                updateComputerStatus(
                                  pc,
                                  'available'
                                )
                              }
                            >
                              <Power size={15} />

                              {computerUpdating === pc._id
                                ? 'Updating...'
                                : 'Mark Available'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* ================================== */}
          {/* REPORTS */}
          {/* ================================== */}

          {activeSection === 'reports' && (
            <section className="admin-panel">

              <div className="admin-panel-heading">
                <div>
                  <h3>IT Centre Reports & Analytics</h3>
                  <p>
                    Booking statistics and computer usage analysis.
                  </p>
                </div>

                <div className="admin-heading-icon purple">
                  <BarChart3 size={25} />
                </div>
              </div>

              {/* DATE FILTER */}

              <div className="admin-report-filter">

                <div className="admin-form-group">
                  <label>From Date</label>

                  <input
                    type="date"
                    value={reportFrom}
                    onChange={(event) =>
                      setReportFrom(event.target.value)
                    }
                  />
                </div>

                <div className="admin-form-group">
                  <label>To Date</label>

                  <input
                    type="date"
                    value={reportTo}
                    onChange={(event) =>
                      setReportTo(event.target.value)
                    }
                  />
                </div>

                <button
                  className="admin-primary-button"
                  onClick={loadReports}
                  disabled={reportsLoading}
                >
                  <BarChart3 size={17} />

                  {reportsLoading
                    ? 'Generating...'
                    : 'Generate Report'}
                </button>
              </div>

              {reportsLoading ? (
                <div className="admin-message">
                  <RefreshCw
                    size={20}
                    className="admin-spin"
                  />
                  Generating reports...
                </div>
              ) : reportsError ? (
                <div className="admin-error">
                  {reportsError}

                  <button onClick={loadReports}>
                    Try Again
                  </button>
                </div>
              ) : reports ? (
                <>
                  {/* TOTAL BOOKINGS */}

                  <div className="admin-report-total">
                    <div className="admin-report-total-icon">
                      <CalendarCheck size={27} />
                    </div>

                    <div>
                      <span>
                        Total Bookings in Selected Period
                      </span>

                      <h2>
                        {reports.totalBookings ?? 0}
                      </h2>

                      <p>
                        {reports.period?.from || reportFrom}
                        {' '}to{' '}
                        {reports.period?.to || reportTo}
                      </p>
                    </div>
                  </div>

                  {/* STATUS SUMMARY */}

                  <div className="admin-report-section">
                    <div className="admin-report-section-heading">
                      <h3>Booking Status Summary</h3>
                      <Activity size={20} />
                    </div>

                    {reports.statusSummary?.length ? (
                      <div className="admin-report-status-grid">
                        {reports.statusSummary.map(
                          (item, index) => {
                            const percentage =
                              reports.totalBookings > 0
                                ? (item.count /
                                    reports.totalBookings) *
                                  100
                                : 0;

                            return (
                              <div
                                className="admin-report-status-card"
                                key={item._id || index}
                              >
                                <span>
                                  {formatStatus(item._id)}
                                </span>

                                <strong>{item.count}</strong>

                                <div className="admin-progress-track">
                                  <div
                                    className="admin-progress-fill"
                                    style={{
                                      width: `${percentage}%`,
                                    }}
                                  />
                                </div>

                                <small>
                                  {percentage.toFixed(1)}%
                                </small>
                              </div>
                            );
                          }
                        )}
                      </div>
                    ) : (
                      <EmptyState
                        title="No Booking Data"
                        description="No booking status information is available."
                      />
                    )}
                  </div>

                  {/* DAILY BOOKINGS */}

                  <div className="admin-report-section">
                    <div className="admin-report-section-heading">
                      <div>
                        <h3>Daily Booking Activity</h3>
                        <p>
                          {totalDailyBookings} total daily records
                        </p>
                      </div>

                      <CalendarDays size={20} />
                    </div>

                    {reports.dailyBookings?.length ? (
                      <div className="admin-daily-chart">
                        {reports.dailyBookings.map(
                          (item, index) => (
                            <div
                              className="admin-chart-row"
                              key={item._id || index}
                            >
                              <span className="admin-chart-date">
                                {item._id}
                              </span>

                              <div className="admin-chart-track">
                                <div
                                  className="admin-chart-bar"
                                  style={{
                                    width: `${
                                      (item.count /
                                        maxDailyBookings) *
                                      100
                                    }%`,
                                  }}
                                />
                              </div>

                              <strong>{item.count}</strong>
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <EmptyState
                        title="No Daily Activity"
                        description="There is no daily booking information for this period."
                      />
                    )}
                  </div>

                  {/* MOST USED PCS */}

                  <div className="admin-report-section">
                    <div className="admin-report-section-heading">
                      <h3>Most Used Computers</h3>
                      <Monitor size={20} />
                    </div>

                    {reports.mostUsedPcs?.length ? (
                      <div className="admin-table-wrapper">
                        <table className="admin-bookings-table">
                          <thead>
                            <tr>
                              <th>Computer</th>
                              <th>Bookings</th>
                            </tr>
                          </thead>

                          <tbody>
                            {reports.mostUsedPcs.map(
                              (item, index) => (
                                <tr key={item._id || index}>
                                  <td>
                                    <strong>{item._id}</strong>
                                  </td>

                                  <td>{item.bookings}</td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p>
                        No computer usage information available.
                      </p>
                    )}
                  </div>

                  {/* COMPUTER STATUS */}

                  <div className="admin-report-section">
                    <div className="admin-report-section-heading">
                      <h3>Computer Status Summary</h3>
                      <Server size={20} />
                    </div>

                    {reports.resourceSummary?.length ? (
                      <div className="admin-report-status-grid">
                        {reports.resourceSummary.map(
                          (item, index) => (
                            <div
                              className="admin-report-status-card"
                              key={item._id || index}
                            >
                              <span>
                                {formatStatus(item._id)}
                              </span>

                              <strong>{item.count}</strong>
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <p>
                        No computer status information available.
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <EmptyState
                  icon={BarChart3}
                  title="Generate Your First Report"
                  description="Select a date range and generate a report to view analytics."
                />
              )}
            </section>
          )}

        </div>
      </section>
    </div>
  );
}