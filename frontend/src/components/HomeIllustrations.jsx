/** Simple built-in illustrations used until real photos are added to /public/images. */

export function LabIllustration() {
  const rows = [0, 1, 2];
  const cols = [0, 1, 2, 3, 4];

  return (
    <svg
      className="hl-illustration"
      viewBox="0 0 560 340"
      role="img"
      aria-label="Illustration of a computer lab with rows of workstations"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="lab-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dbe7ff" />
          <stop offset="1" stopColor="#8fb0ff" />
        </linearGradient>
        <linearGradient id="lab-screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2f7bff" />
          <stop offset="1" stopColor="#1b3a85" />
        </linearGradient>
      </defs>

      <rect width="560" height="340" fill="url(#lab-bg)" />
      <rect y="230" width="560" height="110" fill="#c7d6f5" opacity="0.8" />

      {rows.map((r) =>
        cols.map((c) => {
          const x = 40 + c * 100 + r * 8;
          const y = 70 + r * 80;
          return (
            <g key={`${r}-${c}`}>
              <rect x={x} y={y} width="70" height="46" rx="4" fill="#0f1b3d" />
              <rect x={x + 4} y={y + 4} width="62" height="38" rx="2" fill="url(#lab-screen)" />
              <rect x={x + 30} y={y + 46} width="10" height="10" fill="#0f1b3d" />
              <rect x={x + 18} y={y + 55} width="34" height="4" rx="2" fill="#0f1b3d" />
              <rect x={x + 8} y={y + 64} width="54" height="6" rx="2" fill="#f4f7ff" />
            </g>
          );
        })
      )}
    </svg>
  );
}

export function BuildingIllustration() {
  return (
    <svg
      className="hl-illustration"
      viewBox="0 0 240 150"
      role="img"
      aria-label="Illustration of a university building"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bcd7ff" />
          <stop offset="1" stopColor="#eef4ff" />
        </linearGradient>
      </defs>
      <rect width="240" height="150" fill="url(#sky)" />
      <rect y="122" width="240" height="28" fill="#7fb77e" />
      <polygon points="40,62 120,28 200,62" fill="#c98a4b" />
      <rect x="48" y="62" width="144" height="12" fill="#f1d9a7" />
      <rect x="52" y="74" width="136" height="50" fill="#f6e7c3" />
      {[64, 88, 112, 136, 160].map((x) => (
        <rect key={x} x={x} y="76" width="8" height="46" fill="#fffaf0" />
      ))}
      <rect x="108" y="96" width="24" height="28" fill="#8a5a2b" />
      <rect x="40" y="124" width="160" height="6" fill="#e8d3a1" />
    </svg>
  );
}