import { useCallback, useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Camera,
  CameraOff,
  ShieldCheck,
  CalendarCheck,
  ScanLine,
  Monitor,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Info,
  RefreshCw,
  Smartphone,
  Clock,
} from 'lucide-react';

import './StudentQrScanner.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export default function StudentQrScanner() {
  const scannerRef = useRef(null);
  const mountedRef = useRef(false);
  const processingRef = useRef(false);
  const scanLockedRef = useRef(false);

  const [cameraStatus, setCameraStatus] = useState('stopped');
  const [cameraError, setCameraError] = useState('');
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const stopCamera = useCallback(async () => {
    const scanner = scannerRef.current;

    if (scanner) {
      try {
        if (scanner.isScanning) {
          await scanner.stop();
        }
      } catch (error) {
        console.error('Camera stop error:', error);
      }

      try {
        scanner.clear();
      } catch (error) {
        console.error('Scanner clear error:', error);
      }

      scannerRef.current = null;
    }

    const reader = document.getElementById('student-qr-reader');

    if (reader) {
      reader.querySelectorAll('video').forEach((video) => {
        if (video.srcObject) {
          video.srcObject.getTracks().forEach((track) => track.stop());
          video.srcObject = null;
        }
      });
    }

    if (mountedRef.current) {
      setCameraStatus('stopped');
    }
  }, []);

  const handleQrScan = useCallback(async (decodedText) => {
    if (processingRef.current || scanLockedRef.current) return;

    processingRef.current = true;
    scanLockedRef.current = true;

    setLoading(true);
    setMessage('QR code detected! Verifying your reservation...');
    setSuccess(false);

    try {
      const token = localStorage.getItem('unitech_auth_token');

      if (!token) {
        throw new Error('Please log in to your student account first.');
      }

      const response = await fetch(`${API_BASE_URL}/bookings/qr-scan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          qrToken: decodedText,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'QR verification failed.');
      }

      if (!mountedRef.current) return;

      setSuccess(true);
      setMessage(
        data.message || 'Your QR code has been successfully verified!'
      );

      setCameraStatus('success');
    } catch (error) {
      if (!mountedRef.current) return;

      setSuccess(false);
      setMessage(error.message || 'Something went wrong. Please try again.');

      scanLockedRef.current = false;
    } finally {
      processingRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const startCamera = async () => {
    if (cameraStatus === 'running' || cameraStatus === 'starting') return;

    setCameraError('');
    setMessage('');
    setSuccess(false);
    setLoading(false);

    processingRef.current = false;
    scanLockedRef.current = false;

    setCameraStatus('starting');

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          'Camera access is not supported. Please use HTTPS or localhost.'
        );
      }

      const scanner = new Html5Qrcode('student-qr-reader', {
        verbose: false,
      });

      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 15,
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            const size = Math.floor(
              Math.min(viewfinderWidth, viewfinderHeight) * 0.75
            );

            return {
              width: Math.max(180, Math.min(size, 320)),
              height: Math.max(180, Math.min(size, 320)),
            };
          },
          aspectRatio: 1,
        },
        handleQrScan,
        () => {}
      );

      if (mountedRef.current) {
        setCameraStatus('running');
      }
    } catch (error) {
      console.error('Camera start error:', error);

      try {
        if (scannerRef.current?.isScanning) {
          await scannerRef.current.stop();
        }

        scannerRef.current?.clear();
      } catch (stopError) {
        console.error(stopError);
      }

      scannerRef.current = null;

      if (mountedRef.current) {
        setCameraStatus('error');
        setCameraError(
          error.message ||
            'Unable to start your camera. Please check camera permissions.'
        );
      }
    }
  };

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      const scanner = scannerRef.current;

      if (scanner) {
        if (scanner.isScanning) {
          scanner.stop().catch(() => {});
        }

        try {
          scanner.clear();
        } catch {
          // Scanner may already be cleared.
        }

        scannerRef.current = null;
      }
    };
  }, []);

  const retryCamera = () => {
    setCameraError('');
    setMessage('');
    setCameraStatus('stopped');
  };

  return (
    <div className="student-qr-page">
      <div className="student-qr-background-shape shape-one" />
      <div className="student-qr-background-shape shape-two" />

      <div className="student-qr-container">

        {/* HERO SECTION */}
        <section className="student-qr-hero">
          <div className="student-qr-hero-content">
            <div className="student-qr-badge">
              <ShieldCheck size={16} />
              Secure Student Verification
            </div>

            <h1>
              IT Centre <span>QR Scanner</span>
            </h1>

            <p>
              Scan the official IT Centre QR code to check in or complete
              your computer reservation.
            </p>

            <div className="student-qr-hero-features">
              <span>
                <CheckCircle2 size={16} />
                Secure Access
              </span>

              <span>
                <Clock size={16} />
                Quick Verification
              </span>

              <span>
                <CalendarCheck size={16} />
                Smart Reservation
              </span>
            </div>
          </div>

          <div className="student-qr-hero-icon">
            <div className="student-qr-icon-circle">
              <ScanLine size={65} strokeWidth={1.5} />
            </div>
            <div className="student-qr-floating-icon">
              <ShieldCheck size={27} />
            </div>
          </div>
        </section>

        {/* MAIN CONTENT */}
        <div className="student-qr-content">

          {/* CAMERA CARD */}
          <section className="student-qr-main-card">
            <div className="student-qr-card-header">
              <div className="student-qr-card-title">
                <div className="student-qr-title-icon">
                  <Camera size={23} />
                </div>

                <div>
                  <h2>Scan QR Code</h2>
                  <p>Use your phone's rear camera</p>
                </div>
              </div>

              <div
                className={`student-qr-status ${
                  cameraStatus === 'running'
                    ? 'status-active'
                    : cameraStatus === 'success'
                    ? 'status-success'
                    : 'status-offline'
                }`}
              >
                <span className="status-dot" />
                {cameraStatus === 'running'
                  ? 'Camera Active'
                  : cameraStatus === 'success'
                  ? 'Verified'
                  : 'Camera Offline'}
              </div>
            </div>

            {/* CAMERA VIEW */}
            <div className="student-qr-camera-section">
              <div className="student-qr-reader-wrapper">

                <div
                  id="student-qr-reader"
                  className="student-qr-reader"
                />

                {(cameraStatus === 'stopped' ||
                  cameraStatus === 'starting' ||
                  cameraStatus === 'error' ||
                  cameraStatus === 'success') && (
                  <div className="student-qr-camera-overlay">
                    {cameraStatus === 'starting' ? (
                      <>
                        <div className="student-qr-overlay-icon loading-icon">
                          <LoaderCircle size={42} />
                        </div>
                        <h3>Starting Camera...</h3>
                        <p>Please allow camera access when requested.</p>
                      </>
                    ) : cameraStatus === 'success' ? (
                      <>
                        <div className="student-qr-overlay-icon success-icon">
                          <CheckCircle2 size={45} />
                        </div>
                        <h3>Verification Successful!</h3>
                        <p>Your reservation has been verified.</p>
                      </>
                    ) : cameraStatus === 'error' ? (
                      <>
                        <div className="student-qr-overlay-icon error-icon">
                          <CameraOff size={42} />
                        </div>
                        <h3>Camera Unavailable</h3>
                        <p>{cameraError}</p>
                      </>
                    ) : (
                      <>
                        <div className="student-qr-overlay-icon">
                          <ScanLine size={48} />
                        </div>
                        <h3>Ready to Scan?</h3>
                        <p>
                          Start your camera and point it at the IT Centre QR
                          code.
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="student-qr-camera-hint">
                <ScanLine size={17} />
                <span>
                  Position the complete QR code inside the scanning area.
                </span>
              </div>
            </div>

            {/* CAMERA BUTTONS */}
            <div className="student-qr-actions">
              {cameraStatus !== 'running' &&
              cameraStatus !== 'starting' &&
              cameraStatus !== 'success' ? (
                <button
                  type="button"
                  className="student-qr-start-button"
                  onClick={startCamera}
                >
                  <Camera size={20} />
                  Start Camera
                </button>
              ) : cameraStatus === 'running' ? (
                <button
                  type="button"
                  className="student-qr-stop-button"
                  onClick={stopCamera}
                >
                  <CameraOff size={20} />
                  Stop Camera
                </button>
              ) : cameraStatus === 'success' ? (
                <button
                  type="button"
                  className="student-qr-start-button"
                  onClick={async () => {
                    await stopCamera();
                    setMessage('');
                    setSuccess(false);
                  }}
                >
                  <RefreshCw size={19} />
                  Scan Again
                </button>
              ) : (
                <button
                  type="button"
                  className="student-qr-start-button"
                  disabled
                >
                  <LoaderCircle size={19} className="spin-animation" />
                  Starting...
                </button>
              )}

              {cameraStatus === 'error' && (
                <button
                  type="button"
                  className="student-qr-retry-button"
                  onClick={retryCamera}
                >
                  <RefreshCw size={18} />
                  Retry
                </button>
              )}
            </div>

            {/* RESULT MESSAGE */}
            {(message || loading) && (
              <div
                className={`student-qr-message ${
                  loading
                    ? 'message-loading'
                    : success
                    ? 'message-success'
                    : 'message-error'
                }`}
              >
                {loading ? (
                  <LoaderCircle size={21} className="spin-animation" />
                ) : success ? (
                  <CheckCircle2 size={21} />
                ) : (
                  <AlertCircle size={21} />
                )}

                <span>{message}</span>
              </div>
            )}

            <div className="student-qr-security-note">
              <ShieldCheck size={18} />
              <span>
                Your reservation is securely verified through the university
                system.
              </span>
            </div>
          </section>

          {/* SIDE INFORMATION */}
          <aside className="student-qr-sidebar">

            <div className="student-qr-side-card instructions-card">
              <div className="student-qr-side-heading">
                <div className="side-heading-icon purple-icon">
                  <Info size={21} />
                </div>

                <div>
                  <h3>How to Scan</h3>
                  <p>Follow these simple steps</p>
                </div>
              </div>

              <div className="student-qr-steps">

                <div className="student-qr-step">
                  <div className="step-number step-blue">01</div>
                  <div>
                    <h4>Open Your Camera</h4>
                    <p>Tap the Start Camera button to activate scanning.</p>
                  </div>
                </div>

                <div className="student-qr-step">
                  <div className="step-number step-purple">02</div>
                  <div>
                    <h4>Scan IT Centre QR</h4>
                    <p>
                      Point your phone at the QR code displayed on the
                      IT Centre screen.
                    </p>
                  </div>
                </div>

                <div className="student-qr-step">
                  <div className="step-number step-green">03</div>
                  <div>
                    <h4>Verify Reservation</h4>
                    <p>
                      Wait while the system checks your reservation details.
                    </p>
                  </div>
                </div>

                <div className="student-qr-step">
                  <div className="step-number step-orange">04</div>
                  <div>
                    <h4>You're All Set!</h4>
                    <p>
                      Your check-in or check-out will be recorded
                      automatically.
                    </p>
                  </div>
                </div>

              </div>
            </div>

            <div className="student-qr-side-card reminder-card">
              <div className="reminder-icon">
                <Smartphone size={25} />
              </div>

              <h3>Important Reminder</h3>

              <p>
                Make sure you are logged in with your student account and
                have a valid reservation before scanning.
              </p>

              <div className="reminder-bottom">
                <CheckCircle2 size={17} />
                Only valid student reservations can be verified.
              </div>
            </div>

            <div className="student-qr-side-card device-card">
              <div className="device-icon">
                <Monitor size={25} />
              </div>

              <div>
                <h3>Using Your Phone?</h3>
                <p>
                  Scan the QR code displayed on the Admin Dashboard computer
                  screen using your phone camera.
                </p>
              </div>
            </div>

          </aside>
        </div>

        {/* FOOTER */}
        <footer className="student-qr-footer">
          <div>
            <ShieldCheck size={18} />
            <span>University IT Centre Reservation System</span>
          </div>

          <p>Secure • Smart • Convenient</p>
        </footer>

      </div>
    </div>
  );
}