/**
 * The lime-and-forest artwork on the home poster: a vinyl disc that doubles
 * as a film reel, behind a glass "play" frame. Decorative only.
 */
export function PosterVisual() {
  return (
    <svg
      viewBox="0 0 420 340"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className="absolute inset-0 size-full"
    >
      <defs>
        <radialGradient id="poster-glow" cx="68%" cy="44%" r="65%">
          <stop offset="0%" stopColor="#D7FF64" />
          <stop offset="48%" stopColor="#B8FF1A" />
          <stop offset="100%" stopColor="#22451C" />
        </radialGradient>
        <linearGradient id="poster-vinyl" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#132215" />
          <stop offset="55%" stopColor="#254228" />
          <stop offset="100%" stopColor="#0D190F" />
        </linearGradient>
        <linearGradient id="poster-glass" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E6FF99" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#B8FF1A" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      <rect width="420" height="340" fill="url(#poster-glow)" />

      <line x1="-20" y1="280" x2="440" y2="60" stroke="#132215" strokeOpacity="0.2" strokeWidth="1.5" strokeDasharray="6 6" />
      <line x1="60" y1="-20" x2="360" y2="360" stroke="#132215" strokeOpacity="0.14" strokeWidth="1.2" />

      <circle cx="285" cy="188" r="138" fill="url(#poster-vinyl)" />
      <circle cx="285" cy="188" r="118" fill="none" stroke="#B8FF1A" strokeOpacity="0.22" strokeWidth="1.2" />
      <circle cx="285" cy="188" r="96" fill="none" stroke="#B8FF1A" strokeOpacity="0.18" strokeWidth="1.2" />
      <circle cx="285" cy="188" r="74" fill="none" stroke="#B8FF1A" strokeOpacity="0.28" strokeWidth="1.4" />
      <circle cx="285" cy="188" r="46" fill="#B8FF1A" />
      <circle cx="285" cy="188" r="13" fill="#132215" />

      <rect
        x="44"
        y="92"
        width="176"
        height="142"
        rx="26"
        transform="rotate(-9 132 163)"
        fill="url(#poster-glass)"
        stroke="#132215"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      <circle cx="118" cy="158" r="32" fill="#132215" fillOpacity="0.88" />
      <polygon points="111,145 133,158 111,171" fill="#B8FF1A" />
    </svg>
  );
}
