/** The dashed diagonal lines behind every page. Decorative only. */
export function BackgroundLines() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      className="pointer-events-none fixed inset-0 z-0 size-full"
    >
      <g fill="none" strokeWidth="1.2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke">
        <line x1="-100" y1="340" x2="1120" y2="-100" stroke="rgb(19 34 21 / 0.2)" />
        <line x1="260" y1="980" x2="1540" y2="480" stroke="rgb(19 34 21 / 0.2)" />
        <line x1="-80" y1="760" x2="520" y2="540" stroke="rgb(19 34 21 / 0.12)" />
      </g>
    </svg>
  );
}
