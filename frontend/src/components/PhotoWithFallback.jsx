import { useState } from 'react';

/**
 * Shows a photo from /public. If the file does not exist (yet),
 * it shows the fallback illustration instead, so the page never looks broken.
 */
export default function PhotoWithFallback({ src, alt, className, children }) {
  const [failed, setFailed] = useState(false);

  if (failed) return children;

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}