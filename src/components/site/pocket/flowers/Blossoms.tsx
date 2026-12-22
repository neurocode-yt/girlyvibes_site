const blooms = [
  {
    petals: 5,
    tip: "#ffb4cf",
    core: "#e52266",
    edge: "#be1d56",
    shape: "M0 3 C-19 -7 -24 -25 -12 -29 Q-5 -31 0 -25 Q6 -31 12 -29 C24 -25 19 -7 0 3Z",
  },
  {
    petals: 11,
    tip: "#fff8ad",
    core: "#ffae06",
    edge: "#dd7c19",
    shape: "M0 2 C-11 -12 -9 -31 0 -32 C9 -31 11 -12 0 2Z",
  },
  {
    petals: 6,
    tip: "#d8baff",
    core: "#8338df",
    edge: "#7534bc",
    shape: "M0 5 C-2 -6 -25 -18 0 -32 C25 -18 2 -6 0 5Z",
  },
  {
    petals: 4,
    tip: "#8ff1ff",
    core: "#147ddb",
    edge: "#196bba",
    shape: "M0 4 C-20 1 -30 -29 -8 -29 Q0 -29 0 -20 Q0 -29 8 -29 C30 -29 20 1 0 4Z",
  },
  {
    petals: 8,
    tip: "#ffcb82",
    core: "#fa5c20",
    edge: "#d64719",
    shape: "M0 5 C-2 -3 -22 -24 -6 -30 C15 -37 9 -14 0 5Z",
  },
];

// Draw one symbol for each variety. The different silhouettes also distinguish
// the flowers when the player can't rely on color alone.
export function Blossoms({ id }: { id: string }) {
  return (
    <svg width="0" height="0" className="pf-defs" aria-hidden="true">
      <defs>
        <radialGradient id={id + "-pollen"} cx="36%" cy="22%" r="75%">
          <stop stopColor="#fff9c1" />
          <stop offset=".6" stopColor="#ffca38" />
          <stop offset="1" stopColor="#ed8922" />
        </radialGradient>
        <linearGradient id={id + "-leaf"} x2="0" y2="1">
          <stop stopColor="#c6eb7b" />
          <stop offset="1" stopColor="#43ae83" />
        </linearGradient>
        {blooms.map((bloom, i) => (
          <linearGradient key={i} id={id + "-petal" + i} x2=".1" y2="1">
            <stop stopColor={bloom.tip} />
            <stop offset=".85" stopColor={bloom.core} />
          </linearGradient>
        ))}
        {blooms.map((bloom, i) => (
          <symbol id={id + i} key={i} viewBox="-36 -36 72 72">
            {[1, -1].map((side) => (
              <g key={side} transform={`scale(${side} 1)`}>
                <path
                  d="M5 24 Q15 3 34 11 Q31 35 5 24Z"
                  fill={`url(#${id}-leaf)`}
                  stroke="#438368"
                  strokeWidth="1.4"
                />
                <path d="M31 14 Q24 21 11 22" fill="none" stroke="#ffffcb" strokeWidth="1.4" />
              </g>
            ))}
            {Array.from({ length: bloom.petals }, (_, n) => (
              <g key={n} transform={`rotate(${(360 * n) / bloom.petals})`}>
                <path
                  d={bloom.shape}
                  fill={`url(#${id}-petal${i})`}
                  stroke={bloom.edge}
                  strokeWidth="1.35"
                />
                <path d="M0 -9 Q-4 -16 -2 -21 Q-1 -13 1 -9" fill="#fff" opacity=".36" />
              </g>
            ))}
            <circle r="11" fill="#fff4d8" stroke={bloom.edge} strokeWidth="1.3" />
            <circle r="8.5" fill={`url(#${id}-pollen)`} stroke="#e8820a" />
            <ellipse cx="-3" cy="-3" rx="3" ry="2" fill="white" opacity=".9" />
            <circle cx="3" cy="3" r="1.5" fill="#ef8922" />
          </symbol>
        ))}
      </defs>
    </svg>
  );
}
