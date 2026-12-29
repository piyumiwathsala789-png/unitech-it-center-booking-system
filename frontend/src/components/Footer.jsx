import { Link } from 'react-router-dom';
import { Cpu, Mail, MapPin, Phone } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="site-brand">
            <span className="site-brand__icon" aria-hidden="true">
              <Cpu size={20} />
            </span>
            <span className="site-brand__text">
              <strong>UniTech</strong>
              <span>IT Center</span>
            </span>
          </Link>
          <p className="footer-brand__desc">
            Centralized University Seat &amp; PC Workstation Booking Management System. Built for
            fair lab access, real-time availability, and streamlined campus computing.
          </p>
        </div>

        <div>
          <h2 className="footer-heading">Student Services</h2>
          <ul className="footer-links">
            <li><Link to="/seats">Seat Availability</Link></li>
            <li><Link to="/pcs">PC Workstation Availability</Link></li>
            <li><Link to="/book">Reserve a Seat or PC</Link></li>
            <li><Link to="/my-bookings">My Bookings</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">Portals</h2>
          <ul className="footer-links">
            <li><Link to="/login">Student Login</Link></li>
            <li><Link to="/register">Student Registration</Link></li>
            <li><Link to="/dashboard">Student Dashboard</Link></li>
            <li><Link to="/admin">Admin Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">IT Center Helpdesk</h2>
          <ul className="footer-contact">
            <li>
              <MapPin size={16} aria-hidden="true" />
             <span>Pampaimadu, University of vavuniya</span>
            </li>
            <li>
              <Mail size={16} aria-hidden="true" />
              <span>itcenter@university.edu</span>
            </li>
            
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>&copy; {new Date().getFullYear()} UniTech University IT Center. All rights reserved.</p>
        <p className="footer-stack">React Frontend • Node.js API • MongoDB</p>
      </div>
    </footer>
  );
}
