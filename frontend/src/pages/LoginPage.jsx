import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/api';

import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [formState, setFormState] = useState({
    identifier: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormState((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (errorMessage) {
      setErrorMessage('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    setErrorMessage('');

    try {
      const data = await authApi.login(formState);

      login(data.token, data.user);

      navigate(
        data.user.role === 'admin'
          ? '/admin'
          : location.state?.from?.pathname || '/dashboard'
      );
    } catch (error) {
      setErrorMessage(
        error.message || 'Unable to sign in. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-page">

      {/* Background Decorations */}
      <div className="login-bg-shape login-bg-shape--one" />
      <div className="login-bg-shape login-bg-shape--two" />
      <div className="login-bg-grid" />

      <div className="login-container">

        {/* LEFT SIDE */}
        <section className="login-intro">

          <div className="login-brand">
            <div className="login-brand__logo">
              <GraduationCap size={30} />
            </div>

            <div>
              <h2>University of Vavuniya</h2>
              <p>Smart IT Centre Management</p>
            </div>
          </div>

          <div className="login-intro__content">

            <span className="login-intro__badge">
              <Sparkles size={15} />
              SMART CAMPUS EXPERIENCE
            </span>

            <h1>
              Welcome Back to Your
              <span> Digital Campus.</span>
            </h1>

            <p className="login-intro__description">
              Access your student account, check computer
              availability, reserve your preferred seat and
              enjoy a smarter campus experience.
            </p>

            <div className="login-benefits">

              <div className="login-benefit">
                <span className="login-benefit__icon">
                  <MonitorIcon />
                </span>

                <div>
                  <h3>Smart Lab Access</h3>
                  <p>Check computer availability anytime.</p>
                </div>
              </div>

              <div className="login-benefit">
                <span className="login-benefit__icon">
                  <ShieldCheck size={23} />
                </span>

                <div>
                  <h3>Secure Student Account</h3>
                  <p>Your university access in one place.</p>
                </div>
              </div>

            </div>

          </div>

          <div className="login-intro__footer">
            <span>SMART SOLUTIONS FOR A SMARTER CAMPUS</span>
            <span className="login-footer-dot" />
            <span>UNIVERSITY OF VAVUNIYA</span>
          </div>

        </section>


        {/* RIGHT SIDE LOGIN CARD */}
        <section className="login-form-area">

          <div className="login-card">

            <div className="login-card__top">

              <div className="login-card__icon">
                <LockKeyhole size={27} />
              </div>

              <span className="login-card__secure">
                <ShieldCheck size={14} />
                SECURE LOGIN
              </span>

            </div>

            <div className="login-heading">

              <span className="login-heading__eyebrow">
                STUDENT PORTAL
              </span>

              <h2>Sign In</h2>

              <p>
                Enter your university credentials to continue.
              </p>

            </div>


            <form
              className="login-form"
              onSubmit={handleSubmit}
            >

              {/* STUDENT ID */}
              <div className="login-field">

                <label htmlFor="login-student-id">
                  Student ID or Campus Email
                </label>

                <div className="login-input-wrapper">

                  <span className="login-input-icon">
                    <UserRound size={19} />
                  </span>

                  <input
                    id="login-student-id"
                    name="identifier"
                    type="text"
                    placeholder="Enter your Student ID or Email"
                    autoComplete="username"
                    value={formState.identifier}
                    onChange={handleChange}
                    required
                  />

                  <Mail
                    size={17}
                    className="login-input-end-icon"
                  />

                </div>

              </div>


              {/* PASSWORD */}
              <div className="login-field">

                <div className="login-password-label">
                  <label htmlFor="login-password">
                    Password
                  </label>
                </div>

                <div className="login-input-wrapper">

                  <span className="login-input-icon">
                    <LockKeyhole size={19} />
                  </span>

                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={formState.password}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? 'Hide password'
                        : 'Show password'
                    }
                  >
                    {showPassword
                      ? <EyeOff size={19} />
                      : <Eye size={19} />
                    }
                  </button>

                </div>

              </div>


              {/* ERROR MESSAGE */}
              {errorMessage && (
                <div
                  className="login-error"
                  role="alert"
                >
                  <span>!</span>
                  {errorMessage}
                </div>
              )}


              {/* SIGN IN BUTTON */}
              <button
                type="submit"
                className="login-submit"
                disabled={submitting}
              >

                <span>
                  {submitting ? 'Signing In...' : 'Sign In to Account'}
                </span>

                {!submitting && (
                  <ArrowRight size={19} />
                )}

                {submitting && (
                  <span className="login-spinner" />
                )}

              </button>

            </form>


            {/* REGISTER LINK */}
            <div className="login-register">

              <p>
                Don't have a student account?
              </p>

              <Link to="/register">
                Create Your Account
                <ArrowRight size={16} />
              </Link>

            </div>


            {/* SECURITY NOTE */}
            <div className="login-security">

              <ShieldCheck size={17} />

              <span>
                Your account information is protected.
              </span>

            </div>

          </div>

          <p className="login-copyright">
            © 2026 University of Vavuniya
            <span> · </span>
            Smart IT Centre Management System
          </p>

        </section>

      </div>

    </main>
  );
}


function MonitorIcon() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="14" rx="2" />
      <path d="M8 21h8" />
      <path d="M12 17v4" />
    </svg>
  );
}