import type { CocoGame } from "./useCoco";

// The artwork faces the player in either language. Both halves share joint coordinates.
const sides = [1, -1];
const mirror = (s: number) => (s === 1 ? undefined : "translate(300 0) scale(-1 1)");
function Bow() {
  return (
    <g stroke="#bf5269" strokeWidth="1.5" strokeLinejoin="round">
      {sides.map((s) => (
        <g key={s} transform={mirror(s)}>
          <path
            fill="url(#cc-satin)"
            d="M147 228 Q135 255 120 256 L130 263 136 273 Q151 257 153 230Z"
          />
          <path
            fill="url(#cc-satin)"
            d="M150 229 Q110 196 106 216 Q99 229 109 244 Q114 251 150 235Z"
          />
          <path
            fill="#b83a64"
            opacity=".65"
            stroke="none"
            d="M144 230 Q117 224 116 233 Q126 228 144 233"
          />
          <path fill="none" stroke="#fff6df" strokeWidth="2" d="M110 220 Q110 208 129 218" />
        </g>
      ))}
      <rect x="141" y="220" rx="7" width="18" height="21" fill="url(#cc-satin)" />
      <path
        fill="url(#cc-gold)"
        stroke="#ce8747"
        d="M150 242 C126 226 145 221 150 228 C157 220 174 227 150 242Z"
      />
    </g>
  );
}
export function Bunny({ game }: { game: CocoGame }) {
  const { mood, equipped } = game;
  const laughing = mood === "petting" || mood === "giggling" || mood === "tumbling";
  return (
    <svg
      className="coco-bunny"
      viewBox="0 0 300 326"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <radialGradient id="cc-fluff" cx=".46" cy=".35" r=".66">
          <stop stopColor="#fff" />
          <stop offset=".62" stopColor="#fffaf3" />
          <stop offset=".84" stopColor="#fbe2de" />
          <stop offset="1" stopColor="#e1b4bd" />
        </radialGradient>
        <radialGradient id="cc-pink" cx=".46" cy=".7" r=".7">
          <stop stopColor="#ffe6e2" />
          <stop offset=".6" stopColor="#ffbac4" />
          <stop offset="1" stopColor="#df7c94" />
        </radialGradient>
        <radialGradient id="cc-blush">
          <stop stopColor="#ff879d" />
          <stop offset="1" stopColor="#ff93a4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cc-eye" x2="0" y2="1">
          <stop stopColor="#281625" />
          <stop offset=".55" stopColor="#4a2432" />
          <stop offset="1" stopColor="#c87b59" />
        </linearGradient>
        <linearGradient id="cc-satin" x2=".18" y2="1">
          <stop stopColor="#eb5377" />
          <stop offset=".32" stopColor="#ffb5c1" />
          <stop offset=".67" stopColor="#ec5176" />
          <stop offset="1" stopColor="#bc3159" />
        </linearGradient>
        <linearGradient id="cc-gold" x2=".3" y2="1">
          <stop stopColor="#fff8ba" />
          <stop offset=".4" stopColor="#ffc44b" />
          <stop offset=".73" stopColor="#fff9c1" />
          <stop offset="1" stopColor="#ec841e" />
        </linearGradient>
      </defs>
      <g fill="url(#cc-fluff)" stroke="#a66a68" strokeWidth="2">
        {equipped.includes("wings") &&
          sides.map((s) => (
            <g key={s} transform={mirror(s)}>
              <g className="cc-wing">
                <svg
                  x="6"
                  y="193"
                  width="94"
                  height="91"
                  viewBox="20 898 193 329"
                  preserveAspectRatio="none"
                  overflow="hidden"
                >
                  <image href="/games/coco/items.webp" width="1254" height="1254" />
                </svg>
              </g>
            </g>
          ))}
        <circle cx="218" cy="273" r="25" />
        <path d="M101 206 C72 239 65 288 107 306 Q154 317 195 305 C234 282 227 239 195 206Z" />
        <ellipse cx="150" cy="266" rx="47" ry="39" fill="#fffaf4" stroke="none" />
        {sides.map((s) => (
          <g key={s} transform={mirror(s)}>
            <g className={s === 1 ? "cc-foot" : "cc-foot cc-far-foot"}>
              {mood === "tumbling" && <path d="M82 279 Q82 247 105 244 Q128 245 126 281 Z" />}
              <ellipse transform="rotate(-27 100 285)" cx="100" cy="285" rx="29" ry="34" />
              <g fill="url(#cc-pink)" stroke="none" transform="rotate(-27 100 285)">
                <ellipse cx="100" cy="292" rx="14" ry="11" />
                {[89, 100, 111].map((x) => (
                  <ellipse key={x} cx={x} cy={x === 100 ? 270 : 274} rx="4.5" ry="6" />
                ))}
              </g>
            </g>
            <g className={s === 1 ? "cc-paw" : "cc-paw cc-far-paw"}>
              <path d="M88 224 C75 238 91 267 114 262 Q131 257 121 239 Q116 224 99 218" />
              <path
                d="M120 251 q-6 -3 -7 0 M112 258 q-2 -6 -7 -5"
                fill="none"
                stroke="#e0aeab"
                strokeWidth="1.4"
              />
            </g>
          </g>
        ))}
        <g className="cc-head">
          {sides.map((s) => (
            <g key={s} transform={mirror(s)}>
              <g className={s === 1 ? "cc-ear" : "cc-ear cc-ear-r"} transform="rotate(-8 99 114)">
                <path d="M81 123 C56 83 45 15 78 10 C107 3 133 65 121 115Z" />
                <path
                  fill="url(#cc-pink)"
                  stroke="none"
                  d="M88 108 C70 75 61 27 79 26 C100 23 112 79 108 106Z"
                />
                <path fill="none" stroke="#fff" strokeWidth="4" d="M67 34 Q67 23 76 19" />
              </g>
            </g>
          ))}
          <path d="M150 81 Q162 72 173 78 L166 83 C209 84 242 116 245 151 Q259 159 257 172 L252 170 Q261 188 244 194 L247 197 Q223 227 150 226 Q75 227 53 197 L57 194 Q38 188 48 170 L43 172 Q42 160 55 151 C58 116 92 86 127 84 L121 79 Q135 72 143 81 Q143 73 154 71Z" />
          <g stroke="none">
            {sides.map((s) => (
              <g key={s} transform={mirror(s)}>
                <ellipse cx="84" cy="182" rx="33" ry="19" fill="url(#cc-blush)" opacity=".87" />
                <path
                  d="M76 181 l-2 4 M83 180 l-2 5 M90 180 l-2 4"
                  stroke="#eb788a"
                  strokeWidth="2"
                />
                <ellipse cx="72" cy="176" rx="4" ry="2.5" fill="white" />
                {laughing || mood === "sleeping" ? (
                  <path
                    d={
                      laughing ? "M85 163 Q98 141 113 162" : "M84 154 Q97 170 113 154 M86 156 l-5 2"
                    }
                    stroke="#5d3437"
                    strokeWidth="4.5"
                    fill="none"
                  />
                ) : (
                  <g className="cc-blink">
                    <g
                      className="cc-gaze"
                      style={{
                        transform:
                          s === 1
                            ? "translate(var(--gx),var(--gy))"
                            : "translate(calc(-1 * var(--gx)),var(--gy))",
                      }}
                    >
                      <path
                        d="M85 147 Q78 146 77 141 M87 143 L81 136"
                        stroke="#6f3e40"
                        strokeWidth="3.5"
                        fill="none"
                      />
                      <ellipse
                        cx="100"
                        cy="154"
                        rx="18"
                        ry="21"
                        fill="url(#cc-eye)"
                        stroke="#4b2227"
                        strokeWidth="2"
                      />
                      <ellipse cx="100" cy="151" rx="13" ry="15" fill="#281724" />
                      <path
                        d="M90 164 Q100 173 110 164"
                        stroke="#ffc77b"
                        strokeWidth="2.4"
                        fill="none"
                      />
                      <circle cx={s === 1 ? 94 : 106} cy="145" r="6.1" fill="white" />
                      <circle cx={s === 1 ? 106 : 94} cy="157" r="3.3" fill="white" />
                    </g>
                  </g>
                )}
                <path d="M91 124 Q97 119 103 121" fill="none" stroke="#d8a096" strokeWidth="2" />
              </g>
            ))}
            <ellipse cx="150" cy="185" rx="28" ry="16" fill="#fffdf8" />
            <path d="M142 173 C139 166 161 166 158 173 L150 179Z" fill="#d96772" />
            <ellipse cx="147" cy="171" rx="3" ry="1.5" fill="white" />
            {mood === "eating" || laughing ? (
              <ellipse
                className="cc-mouth"
                cx="150"
                cy="187"
                rx="7"
                ry={mood === "tumbling" ? 11 : 8}
                fill="#da6476"
                stroke="#88414a"
                strokeWidth="2"
              />
            ) : null}
            <path
              d="M150 178 v4 c-2 7 -12 5 -13 0 M150 182 c2 7 12 5 13 0"
              fill="none"
              stroke="#804147"
              strokeWidth="2.6"
            />
          </g>
          {equipped.includes("detective") ? (
            <svg x="88" y="17" width="128" height="98" viewBox="419 875 416 326" overflow="hidden">
              <image href="/games/coco/items.webp" width="1254" height="1254" />
            </svg>
          ) : (
            <g transform="translate(211 100) rotate(23) scale(.77) translate(-150 -230)">
              <Bow />
            </g>
          )}
        </g>
        <Bow />
      </g>
    </svg>
  );
}
