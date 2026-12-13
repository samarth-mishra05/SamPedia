export function RobotHero({ size = 112 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="rh-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rh-head" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B3C42" />
          <stop offset="100%" stopColor="#0F0F11" />
        </linearGradient>
        <linearGradient id="rh-eye" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#BFD9FF" />
        </linearGradient>
        <filter id="rh-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
      </defs>
      <circle cx="60" cy="62" r="58" fill="url(#rh-glow)" />
      <ellipse cx="60" cy="106" rx="46" ry="8" fill="none" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1.5" />
      <line x1="60" y1="14" x2="60" y2="30" stroke="#4A4C52" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="12" r="4" fill="#FFFFFF" />
      <rect x="14" y="52" width="8" height="20" rx="4" fill="#2A2B30" />
      <rect x="98" y="52" width="8" height="20" rx="4" fill="#2A2B30" />
      <rect x="48" y="90" width="24" height="9" rx="3" fill="#1A1B1E" />
      <rect x="22" y="30" width="76" height="62" rx="26" fill="url(#rh-head)" stroke="#4A4C52" strokeWidth="1.5" />
      <rect x="30" y="44" width="60" height="30" rx="15" fill="#000000" />
      {[40, 66].map((x) => (
        <g key={x}>
          <rect x={x} y="53" width="14" height="12" rx="6" fill="url(#rh-eye)" filter="url(#rh-blur)" opacity="0.9" />
          <rect x={x} y="53" width="14" height="12" rx="6" fill="url(#rh-eye)" />
        </g>
      ))}
    </svg>
  );
}

export function RobotAvatar({ size = 32, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="10" fill="#141416" stroke="#4A4C52" />
      <rect x="6" y="11" width="20" height="10" rx="5" fill="#000" />
      <rect x="10" y="13" width="4" height="6" rx="2" fill="#FFFFFF" />
      <rect x="18" y="13" width="4" height="6" rx="2" fill="#BFD9FF" />
    </svg>
  );
}
