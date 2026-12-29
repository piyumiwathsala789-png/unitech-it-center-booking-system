import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  User,
  Mail,
  GraduationCap,
  Building2,
  Lock,
  Eye,
  EyeOff,
  Monitor,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/api';
import './RegisterPage.css';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formState, setFormState] = useState({
    fullName: '',
    studentId: '',
    email: '',
    department: 'Computer Science',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormState((previous) => ({
      ...previous,
      [name]:
        name === 'studentId'
          ? value.toUpperCase()
          : name === 'email'
            ? value.toLowerCase()
            : value,
    }));

    setErrorMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (formState.password.length < 8) {
      setErrorMessage('Password must contain at least 8 characters.');
      return;
    }

    if (formState.password !== formState.confirmPassword) {
      setErrorMessage('Passwords do not match. Please try again.');
      return;
    }

    setSubmitting(true);

    try {
      const { confirmPassword, ...registrationData } = formState;

      const data = await authApi.register(registrationData);

      login(data.token, data.user);
      navigate('/dashboard');
    } catch (error) {
      setErrorMessage(error.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-background-shape register-shape-one" />
      <div className="register-background-shape register-shape-two" />

      <div className="register-container">

        {/* LEFT BRANDING SECTION */}
        <section className="register-intro">

          <Link to="/" className="register-brand">
            <div className="register-brand-icon">
              <Monitor size={27} />
            </div>

            <div>
              <span className="register-brand-name">SMART IT CENTRE</span>
              <span className="register-brand-subtitle">
                University of Vavuniya
              </span>
            </div>
          </Link>

          <div className="register-intro-content">

            <span className="register-welcome-badge">
              <Sparkles size={15} />
              <span>Join Our Digital Campus</span>
            </span>

            <h1>
              Start Your
              <br />
              <span>Smart Campus</span>
              <br />
              Journey Today.
            </h1>

            <p className="register-intro-description">
              Create your student account and experience a smarter,
              faster and easier way to reserve computers at the
              University IT Centre.
            </p>

            <div className="register-benefits">

              <div className="register-benefit">
                <div className="register-benefit-icon blue">
                  <Monitor size={20} />
                </div>

                <div>
                  <h3>Smart PC Booking</h3>
                  <p>Reserve your computer anytime.</p>
                </div>
              </div>

              <div className="register-benefit">
                <div className="register-benefit-icon purple">
                  <CheckCircle2 size={20} />
                </div>

                <div>
                  <h3>Real-time Availability</h3>
                  <p>Check available computers instantly.</p>
                </div>
              </div>

              <div className="register-benefit">
                <div className="register-benefit-icon pink">
                  <ShieldCheck size={20} />
                </div>

                <div>
                  <h3>Secure Student Account</h3>
                  <p>Your account is protected and secure.</p>
                </div>
              </div>

            </div>
          </div>

          <div className="register-intro-footer">
            <span>© 2026 University of Vavuniya</span>
            <span>Smart IT Centre Management System</span>
          </div>

        </section>


        {/* RIGHT REGISTRATION SECTION */}
        <section className="register-form-section">

          <div className="register-card">

            <div className="register-card-top">
              <div className="register-card-icon">
                <UserPlus size={27} />
              </div>

              <span className="register-step-badge">
                STUDENT ACCOUNT
              </span>
            </div>

            <div className="register-heading">
              <h2>Create Account</h2>

              <p>
                Register with your university details to get started.
              </p>
            </div>


            <form onSubmit={handleSubmit} className="register-form">

              {/* FULL NAME */}
              <div className="register-field">
                <label htmlFor="reg-name">
                  Full Name
                </label>

                <div className="register-input-wrapper">
                  <User size={19} />

                  <input
                    id="reg-name"
                    name="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    value={formState.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>


              {/* STUDENT ID */}
              <div className="register-field">
                <label htmlFor="reg-student-id">
                Registration Number
                </label>

                <div className="register-input-wrapper">
                  <GraduationCap size={19} />

                  <input
                    id="  Registration Number"
                    name="studentId"
                    type="text"
                    placeholder=" Enter your Registration Number"
                    value={formState.studentId}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>


              {/* EMAIL */}
              <div className="register-field">
                <label htmlFor="reg-email">
                  University Email
                </label>

                <div className="register-input-wrapper">
                  <Mail size={19} />

                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    placeholder="name@university.edu"
                    autoComplete="email"
                    value={formState.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>


              {/* DEPARTMENT */}
              <div className="register-field">
                <label htmlFor="reg-dept">
                  Faculty / Department
                </label>

                <div className="register-input-wrapper">
                  <Building2 size={19} />

                  <select
                    id="reg-dept"
                    name="department"
                    value={formState.department}
                    onChange={handleChange}
                    required
                  >
                    <option value="Computer Science">
                      Computer Science
                    </option>

                    <option value="Technology">
                      Technology
                    </option>

                    <option value="Applied Science">
                      Applied Science
                    </option>

                    <option value="Business Studies">
                      Business Studies
                    </option>
                  </select>
                </div>
              </div>


              {/* PASSWORD */}
              <div className="register-field">
                <label htmlFor="reg-password">
                  Password
                </label>

                <div className="register-input-wrapper">
                  <Lock size={19} />

                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    minLength={8}
                    value={formState.password}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                <span className="register-hint">
                  Use at least 8 characters.
                </span>
              </div>


              {/* CONFIRM PASSWORD */}
              <div className="register-field">
                <label htmlFor="reg-confirm-password">
                  Confirm Password
                </label>

                <div className="register-input-wrapper">
                  <Lock size={19} />

                  <input
                    id="reg-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    value={formState.confirmPassword}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>


              {/* ERROR MESSAGE */}
              {errorMessage && (
                <div className="register-error" role="alert">
                  <span>!</span>
                  <p>{errorMessage}</p>
                </div>
              )}


              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                className="register-submit-button"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="register-spinner" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    <UserPlus size={19} />
                    Create Student Account
                    <ArrowRight size={19} />
                  </>
                )}
              </button>

            </form>


            <div className="register-login-link">
              Already have an account?

              <Link to="/login">
                Sign In Here
                <ArrowRight size={15} />
              </Link>
            </div>


            <div className="register-security-note">
              <ShieldCheck size={17} />

              <span>
                Your information is securely protected.
              </span>
            </div>

          </div>

        </section>

      </div>
    </main>
  );
}