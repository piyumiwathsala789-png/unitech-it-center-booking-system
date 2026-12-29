import { useState } from 'react';

/**
 * University of Vavuniya logo.
 * Place the official logo file at: frontend/public/uov-logo.png
 * (PNG with transparent background, ideally square). Until the file exists,
 * a simple shield icon is shown instead.
 */
export default function BrandLogo({ size = 44 }) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <img
        src="/uov-logo.png"
        alt="University of Vavuniya logo"
        className="site-brand__logo"
        style={{ '--logo-size': `${size}px` }}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span
      className="site-brand__crest"
      aria-hidden="true"
      style={{ '--logo-size': `${size}px` }}
    >
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M16 3L27 7.2V15.4C27 22.1 22.3 27.6 16 29.5C9.7 27.6 5 22.1 5 15.4V7.2L16 3Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 11.5C12.3 11.5 14.3 12.1 16 13.3C17.7 12.1 19.7 11.5 21.5 11.5V20.2C19.7 20.2 17.7 20.8 16 22C14.3 20.8 12.3 20.2 10.5 20.2V11.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M16 13.3V22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </span>
  );
}