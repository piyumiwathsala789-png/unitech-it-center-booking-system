import './SiteBanner.css';

/**
 * Gold-lined "UNIVERSITY OF VAVUNIYA" banner shown at the very top of every page.
 * Purely presentational: it does not affect routing, auth or the sticky navbar below it.
 */
export default function SiteBanner() {
  return (
    <div className="site-banner" role="presentation">
      <div className="site-banner__inner container">
        <p className="site-banner__title">
          <span className="site-banner__ornament" aria-hidden="true" />
          <span className="site-banner__text">University of Vavuniya</span>
          <span className="site-banner__ornament site-banner__ornament--right" aria-hidden="true" />
        </p>
        <span className="site-banner__rule" aria-hidden="true" />
        <p className="site-banner__motto">Knowledge · Innovation · Excellence</p>
      </div>
    </div>
  );
}