import { useEffect, useRef, useState } from 'react';

import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import {
  CircleUser,
  ClipboardList,
  House,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Settings,
  ShieldCheck,
  UserPlus,
  X,
  Monitor,
  Sun,
  Moon,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';
import './Navbar.css';

// =====================================
// PUBLIC NAVIGATION LINKS
// =====================================

const PRIMARY_LINKS = [
  { to: '/', label: 'Home', end: true, Icon: House },
  { to: '/', hash: '#about', label: 'About', Icon: CircleUser },
  { to: '/features', label: 'Features', Icon: Settings },
  { to: '/live-lab', label: 'Live Lab', Icon: Monitor },
  { to: '/', hash: '#contact', label: 'Contact', Icon: Mail },
];

// =====================================
// STUDENT NAVIGATION LINKS
// =====================================

const MEMBER_LINKS = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    Icon: LayoutDashboard,
  },
  {
    to: '/my-bookings',
    label: 'My Bookings',
    Icon: ClipboardList,
  },
];

// =====================================
// ADMIN NAVIGATION LINKS
// =====================================

const ADMIN_LINKS = [
  {
    to: '/',
    label: 'Home',
    end: true,
    Icon: House,
  },
  {
    to: '/admin',
    label: 'Admin Dashboard',
    Icon: ShieldCheck,
  },
];

// =====================================
// ACTIVE LINK CHECK
// =====================================

function isItemActive(item, location) {
  if (item.hash) {
    return (
      location.pathname === item.to &&
      location.hash === item.hash
    );
  }

  if (item.end) {
    return (
      location.pathname === item.to &&
      !location.hash
    );
  }

  return (
    location.pathname === item.to ||
    location.pathname.startsWith(`${item.to}/`)
  );
}

// =====================================
// NAVBAR COMPONENT
// =====================================

export default function Navbar() {
  const headerRef = useRef(null);
  const innerRef = useRef(null);
  const menuRef = useRef(null);

  const [isWide, setIsWide] = useState(true);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // =====================================
  // THEME STATE
  // =====================================

  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('site-theme');

    return savedTheme === 'dark' ? 'dark' : 'light';
  });

  const lastCollapsedWidthRef = useRef(0);

  const location = useLocation();
  const navigate = useNavigate();

  const {
    isAuthenticated,
    isAdmin,
    user,
    logout,
  } = useAuth();

  // =====================================
  // ROLE-BASED NAVIGATION
  // =====================================

  const navLinks = isAdmin
    ? ADMIN_LINKS
    : isAuthenticated
      ? MEMBER_LINKS
      : PRIMARY_LINKS;

  // =====================================
  // USER INFORMATION
  // =====================================

  const userName =
    user?.fullName ||
    user?.name ||
    (isAdmin ? 'Admin' : 'Student');

  const userInitial = userName
    .trim()
    .charAt(0)
    .toUpperCase();

  // =====================================
  // APPLY LIGHT / DARK THEME
  // =====================================

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);

    localStorage.setItem('site-theme', theme);

    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  // =====================================
  // TOGGLE THEME
  // =====================================

  const toggleTheme = () => {
    setTheme((previous) =>
      previous === 'light' ? 'dark' : 'light'
    );
  };

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = () => {
    logout();
    setMenuOpen(false);

    navigate('/login', { replace: true });
  };

  // =====================================
  // CLOSE MENU WHEN ROUTE CHANGES
  // =====================================

  useEffect(() => {
    const menuEl = menuRef.current;

    if (menuEl && menuEl.matches(':popover-open')) {
      menuEl.hidePopover();
    }

    setMenuOpen(false);
  }, [location.pathname]);

  // =====================================
  // TRACK MENU POPOVER STATE
  // =====================================

  useEffect(() => {
    const menuEl = menuRef.current;

    if (!menuEl) return undefined;

    const handleToggle = (event) => {
      setMenuOpen(event.newState === 'open');
    };

    menuEl.addEventListener('toggle', handleToggle);

    return () => {
      menuEl.removeEventListener('toggle', handleToggle);
    };
  }, []);

  // =====================================
  // TRACK NAVIGATION LINKS
  // =====================================

  const linkCountRef = useRef(navLinks.length);

  useEffect(() => {
    if (linkCountRef.current !== navLinks.length) {
      linkCountRef.current = navLinks.length;
      lastCollapsedWidthRef.current = 0;
    }
  }, [navLinks.length]);

  // =====================================
  // RESPONSIVE NAVBAR LAYOUT
  // =====================================

  useEffect(() => {
    const headerEl = headerRef.current;
    const innerEl = innerRef.current;
    const menuEl = menuRef.current;

    if (!headerEl || !innerEl || !menuEl) {
      return undefined;
    }

    let rafId = 0;

    const syncLayout = () => {
      const currentWidth = headerEl.clientWidth;

      if (
        !isWide &&
        currentWidth <= lastCollapsedWidthRef.current
      ) {
        return;
      }

      const wasOpen = menuEl.matches(':popover-open');

      if (wasOpen) {
        menuEl.hidePopover();
      }

      setIsMeasuring(true);

      headerEl.classList.add('is-wide');
      menuEl.removeAttribute('popover');

      const fitsInline =
        innerEl.scrollWidth <= innerEl.clientWidth + 1;

      if (fitsInline) {
        setIsWide(true);
        lastCollapsedWidthRef.current = 0;
      } else {
        headerEl.classList.remove('is-wide');
        menuEl.setAttribute('popover', 'auto');

        setIsWide(false);
        lastCollapsedWidthRef.current = currentWidth;

        if (wasOpen) {
          menuEl.showPopover();
        }
      }

      cancelAnimationFrame(rafId);

      rafId = requestAnimationFrame(() => {
        setIsMeasuring(false);
      });
    };

    const observer = new ResizeObserver(syncLayout);

    observer.observe(headerEl);
    observer.observe(menuEl);

    syncLayout();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [isWide, navLinks.length]);

  // =====================================
  // NAVBAR UI
  // =====================================

  return (
    <header
      ref={headerRef}
      className={`
        site-header
        ${isWide ? 'is-wide' : ''}
        ${isMeasuring ? 'is-measuring' : ''}
        ${isAdmin ? 'admin-header' : ''}
      `}
    >
      <div
        ref={innerRef}
        className="container header-inner"
      >

        {/* =====================================
            UNIVERSITY BRANDING
        ====================================== */}

        <Link to="/" className="site-brand">
          <BrandLogo size={50} />

          <span className="site-brand__text">
            <strong>University of Vavuniya</strong>

            <span>
              Smart University IT Centre Management System
            </span>
          </span>
        </Link>

        {/* =====================================
            NAVIGATION
        ====================================== */}

        <nav className="site-nav" aria-label="Primary">

          {/* MENU BUTTON */}

          <button
            className="menu-button btn btn-secondary btn-sm"
            type="button"
            popoverTarget="site-menu"
            popoverTargetAction="toggle"
            aria-controls="site-menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <X size={18} />
            ) : (
              <Menu size={18} />
            )}

            <span>Menu</span>
          </button>

          {/* NAVIGATION LINKS */}

          <ul
            id="site-menu"
            ref={menuRef}
            className={`site-menu${isAdmin ? ' site-menu--admin' : ''}`}
            popover={isWide ? undefined : 'auto'}
          >
            {navLinks.map((item) => {
              const active = isItemActive(item, location);
              const { Icon } = item;

              return (
                <li key={`${item.to}${item.hash || ''}`}>
                  <Link
                    to={{
                      pathname: item.to,
                      hash: item.hash || '',
                    }}
                    className={`
                      nav-link
                      ${active ? 'nav-link--active' : ''}
                      ${isAuthenticated ? 'nav-link--member' : ''}
                    `}
                  >
                    <Icon size={16} />

                    <span
                      aria-current={active ? 'page' : undefined}
                    >
                      {item.label}
                    </span>
                  </Link>
                </li>
              );
            })}

            <li
              className="site-menu__divider"
              aria-hidden="true"
            />

            {/* =====================================
                AUTHENTICATION
            ====================================== */}

            {isAuthenticated ? (
              <li
                className={`
                  site-menu__auth
                  site-menu__auth--member
                  ${isAdmin ? 'site-menu__auth--admin' : ''}
                `}
              >
                <button
                  type="button"
                  className={`btn btn-sm ${
                    isAdmin
                      ? 'admin-signout-btn'
                      : 'btn-secondary'
                  }`}
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </li>
            ) : (
              <li className="site-menu__auth">
                <NavLink
                  to="/login"
                  className="btn btn-secondary btn-sm"
                >
                  <LogIn size={15} />
                  <span>Login</span>
                </NavLink>

                <NavLink
                  to="/register"
                  className="btn btn-primary btn-sm"
                >
                  <UserPlus size={15} />
                  <span>Register</span>
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

        {/* =====================================
            USER PROFILE BADGE
        ====================================== */}

        {isAuthenticated && (
          <div
            className="navbar-user-profile"
            title={userName}
          >
            <div className="navbar-user-avatar">
              {userInitial}
            </div>

            <div className="navbar-user-info">
              <span>
                {isAdmin ? 'Administrator' : 'Student Account'}
              </span>

              <strong>{userName}</strong>
            </div>
          </div>
        )}

        {/* =====================================
            LIGHT / DARK MODE BUTTON
        ====================================== */}

        <button
          type="button"
          className={`theme-toggle theme-toggle--${theme}`}
          onClick={toggleTheme}
          aria-label={
            theme === 'light'
              ? 'Switch to dark mode'
              : 'Switch to light mode'
          }
          title={
            theme === 'light'
              ? 'Switch to dark mode'
              : 'Switch to light mode'
          }
        >
          {theme === 'light' ? (
            <Moon size={20} />
          ) : (
            <Sun size={20} />
          )}
        </button>

      </div>
    </header>
  );
}