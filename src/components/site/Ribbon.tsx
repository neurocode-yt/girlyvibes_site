import { useId } from "react";

export function Ribbon({ className = "" }: { className?: string }) {
  const id = "satin" + useId().replace(/[^a-z0-9]/gi, "");
  return (
    <svg className={className} viewBox="0 0 96 71" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id={id} x1=".14" x2=".78" y1="0" y2="1">
          <stop stopColor="#dc4676" />
          <stop offset=".18" stopColor="#ff8db5" />
          <stop offset=".36" stopColor="#ffc4d8" />
          <stop offset=".57" stopColor="#fa86ab" />
          <stop offset=".8" stopColor="#e7477e" />
          <stop offset="1" stopColor="#fdabc6" />
        </linearGradient>
      </defs>
      {[1, -1].map((side) => (
        <g
          key={side}
          transform={side === 1 ? "" : "translate(96) scale(-1 1)"}
          strokeLinejoin="round"
        >
          <path
            d="M46 25Q36 44 12 53L24 54 23 68Q39 62 51 29Z"
            stroke="#c75076"
            strokeWidth="1"
            fill={"url(#" + id + ")"}
          />
          <path
            d="M44 24Q15 -5 9 5C4 11 2 33 6 39Q12 48 46 30Z"
            fill={"url(#" + id + ")"}
            stroke="#c75076"
            strokeWidth="1.2"
          />
          <path d="M9 38Q12 23 42 28C32 29 16 44 9 38" fill="#ad315e" opacity=".83" />
          <path
            d="M14 11Q25 8 41 24M8 35C9 32 14 23 38 26M38 37Q34 47 24 51"
            stroke="#fff4ed"
            strokeLinecap="round"
            strokeWidth="2.1"
            opacity=".78"
          />
          <path d="M43 26L25 18 38 26Z" fill="#bd3c6a" opacity=".68" />
        </g>
      ))}
      <rect
        x="39"
        y="17"
        width="18"
        height="20"
        rx="7"
        fill={"url(#" + id + ")"}
        stroke="#c85372"
      />
      <path
        d="M47 22C41 21 41 28 48 32C57 26 53 18 48 23Z"
        fill="#ffefc6"
        stroke="#d19055"
        strokeWidth=".9"
      />
    </svg>
  );
}

export function Wings({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 60" className={className} aria-hidden="true">
      {[1, -1].map((side) => (
        <g key={side} transform={side === 1 ? "" : "translate(72) scale(-1 1)"}>
          <path
            d="M35 35 C26 15 12 4 3 7 Q1 30 22 36 C3 43 24 65 35 35Z"
            fill="currentColor"
            fillOpacity=".68"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M35 35 Q16 25 9 13M35 35Q19 30 13 28M35 35L21 45"
            stroke="#fff7f0"
            fill="none"
            strokeWidth="1.7"
          />
          <path d="M36 42Q36 21 29 18" fill="none" stroke="#ad6a66" strokeWidth="1.2" />
          <circle cx="28" cy="17" r="1.6" fill="#e9ad6c" />
        </g>
      ))}
    </svg>
  );
}
