import { useId } from "react";
import { flavors } from "./menu";

export function Icon({ item }: { item: number }) {
  return (
    <span
      aria-hidden="true"
      className="pb-icon"
      style={{
        backgroundPosition: ((item % 4) * 100) / 3 + "% " + (Math.floor(item / 4) * 100) / 3 + "%",
      }}
    />
  );
}

const positions = [
  [63, 219],
  [84, 222],
  [105, 224],
  [126, 221],
  [145, 217],
  [74, 203],
  [95, 205],
  [116, 201],
  [136, 199],
  [57, 193],
  [156, 185],
  [77, 182],
  [113, 175],
  [142, 158],
];

const satin = ["#ef5083", "#9f78e8", "#41bfb1"];
export function RibbonBow({ color }: { color: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 60"
      fill={satin[color]}
      stroke="#863d51"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      {[false, true].map((right) => (
        <g key={String(right)} transform={right ? "translate(80,0) scale(-1,1)" : undefined}>
          <path d="M40 26 Q34 47 15 47 L23 50 L20 58 Q39 53 42 29Z" />
          <path d="M41 23 C20 4 5 0 4 17 S0 51 41 30Z" />
          <path d="M11 18Q12 8 24 16" stroke="#fff7e9" strokeWidth="3" fill="none" />
          <path d="M12 31Q17 23 34 27" fill="none" opacity=".45" />
        </g>
      ))}
      <path d="M40 36C19 20 36 14 40 21C46 13 60 22 40 36" fill="#ffe290" />
    </svg>
  );
}
export function Drink({
  mix,
  shake = false,
  seal = false,
}: {
  mix: readonly number[];
  shake?: boolean;
  seal?: boolean;
}) {
  const uid = useId().replaceAll(":", "");
  const ref = (name: string) => "url(#" + uid + name + ")";
  const [fruit, base, ice, top] = mix;
  const color = flavors[fruit] ?? "#ffacc4";
  const milk = base === 10 ? "#c9f2ff" : base === 9 ? "#fff7d3" : "#fff9f0";
  const cap = top === 15;
  const level = base === undefined ? 188 : 76;
  return (
    <svg viewBox="0 0 210 260" className="pb-drink" aria-hidden="true">
      <defs>
        <clipPath id={uid + "cut"}>
          <path d="M35 65 L50 226Q54 247 158 230L175 65Z" />
        </clipPath>
        <linearGradient id={uid + "glass"}>
          <stop stopColor="#ffe4da" stopOpacity=".87" />
          <stop offset=".15" stopColor="white" stopOpacity=".68" />
          <stop offset=".6" stopColor="white" stopOpacity=".48" />
          <stop offset="1" stopColor="#fac9c2" stopOpacity=".85" />
        </linearGradient>
        <linearGradient id={uid + "tea"} x2="0" y2="1">
          <stop stopColor={milk} />
          <stop offset=".3" stopColor={color} stopOpacity={base === 10 ? 0.42 : 0.28} />
          <stop offset="1" stopColor={color} />
        </linearGradient>
        <radialGradient id={uid + "pearl"} cx=".3" cy=".22" r=".69">
          <stop stopColor="#efa588" />
          <stop offset=".32" stopColor="#864c43" />
          <stop offset="1" stopColor="#381526" />
        </radialGradient>
        <linearGradient id={uid + "rim"} x2=".12" y2="1">
          <stop stopColor="#fff4ed" />
          <stop offset=".46" stopColor="#ffabc5" />
          <stop offset="1" stopColor="#d54a75" />
        </linearGradient>
      </defs>
      <ellipse cx="105" cy="238" rx="80" ry="12" fill="#81334b" opacity=".23" />
      <ellipse cx="105" cy="233" rx="90" ry="15" fill="#e6848a" stroke="#a64e61" strokeWidth="2" />
      <ellipse cx="105" cy="230" rx="89" ry="14" fill="#fff3e4" stroke="white" strokeWidth="2" />
      <ellipse
        cx="105"
        cy="231"
        rx="78"
        ry="10"
        fill="#f8ced0"
        stroke="#db8191"
        strokeDasharray="3 3"
      />
      <path
        d="M32 64L48 227Q50 238 105 238T162 227L178 64Z"
        fill={ref("glass")}
        stroke="#9e5d5b"
        strokeWidth="2.5"
      />
      <g clipPath={ref("cut")}>
        {fruit !== undefined && (
          <g key={level} className="pb-fill">
            <rect
              x="30"
              y={level}
              width="150"
              height="200"
              fill={base === undefined ? color : milk}
            />
            <rect
              x="30"
              y={level}
              width="150"
              height="200"
              fill={base === undefined ? color : ref("tea")}
              opacity={base === 10 ? 0.77 : 1}
            />
            <ellipse cx="105" cy={level} rx="72" ry="9" fill={base === undefined ? color : milk} />
            {base !== undefined && (
              <path d="M36 154 Q58 145 96 185 T170 153 L170 247H36Z" fill={color} opacity=".32" />
            )}
            {Array.from({ length: 19 }, (_, i) => (
              <circle
                key={i}
                cx={48 + ((i * 41) % 113)}
                cy={level + 7 + ((i * 23) % (225 - level))}
                r={1 + (i % 3)}
                fill="#fff"
                opacity=".5"
              />
            ))}
          </g>
        )}
        {ice === 11 &&
          [57, 98, 135].map((x, i) => (
            <g key={x} className="pb-fall" style={{ animationDelay: i * 0.07 + "s" }}>
              <rect
                x={x}
                y={81 + (i % 2) * 17}
                width="30"
                height="25"
                rx="7"
                transform={"rotate(" + (i % 2 === 0 ? 16 : -22) + " " + x + " 88)"}
                fill="#e3fbff"
                stroke="white"
                opacity=".81"
                strokeWidth="3"
              />
            </g>
          ))}
        {top >= 12 &&
          !cap &&
          positions.map(([x, y], i) => (
            <g
              key={i}
              transform={"translate(" + x + " " + y + ") rotate(" + (((i * 47) % 91) - 45) + ")"}
            >
              <g className="pb-fall" style={{ animationDelay: i * 0.023 + "s" }}>
                {top === 12 ? (
                  <circle fill={ref("pearl")} r="9.6" />
                ) : (
                  <path
                    d={
                      top === 13
                        ? "M0 9 C-23 -6 -6 -15 0 -6 C7 -16 22 -6 0 9Z"
                        : "M0 -10 L3 -4 11 -3 6 2 7 10 0 6 -7 10 -6 2 -11 -3 -3 -4Z"
                    }
                    stroke="#fff5d4"
                    fill={top === 13 ? "#fa4775" : ["#ffc040", "#61bdea", "#ce79de"][i % 3]}
                  />
                )}
                <circle cx="-3" cy="-4" r="2" fill="#fff6ed" />
              </g>
            </g>
          ))}
      </g>
      <path
        d="M46 78L57 191M167 84L161 144"
        stroke="#fff"
        opacity=".76"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <ellipse
        cx="105"
        cy="64"
        rx="75"
        ry="10"
        fill="#fff9f2"
        fillOpacity=".55"
        stroke="#ae6864"
        strokeWidth="2.4"
      />
      <ellipse cx="105" cy="63" rx="71" ry="8" fill="none" stroke="white" strokeWidth="3" />
      <g transform="translate(105 146)">
        <circle r="38" fill="#fff5df" stroke="#cb5374" strokeWidth="2.6" />
        <circle r="33" fill="none" stroke="#e68992" strokeWidth="1.6" strokeDasharray="3 3" />
        <path
          d="M-15 -8Q-24 -31 -12 -27Q-7 -26 -5 -13H5Q7 -26 12 -27Q24 -31 15 -8C29 11 13 21 0 20C-13 21 -29 11 -15 -8Z"
          fill="white"
          stroke="#a25756"
          strokeWidth="2"
        />
        <circle r="3" cx="-9" fill="#64313b" />
        <circle r="3" cx="9" fill="#64313b" />
        <path d="M-4 5Q0 11 4 5" stroke="#62363a" strokeWidth="2" fill="none" />
        <path
          d="M11 -12Q-3 -26 0 -12Q1 -6 11 -10Q25 3 24 -11Q23 -20 11 -12"
          fill="#f86b89"
          stroke="#c73d5d"
        />
        <ellipse cx="-14" cy="6" rx="4" ry="3" fill="#ffa5ac" />
        <ellipse cx="14" cy="6" rx="4" ry="3" fill="#ffa5ac" />
      </g>
      {cap && (
        <path
          className="pb-fall"
          d="M42 65 Q29 49 62 43Q57 31 91 28Q108 27 102 13 Q142 13 139 36Q155 36 152 48Q180 50 168 65Z"
          fill="#fff8e8"
          stroke="#edae89"
          strokeWidth="2"
        />
      )}
      {(seal || shake) && (
        <g className="pb-cap">
          {seal && (
            <g transform="rotate(13 134 60)">
              <rect
                x="126"
                y="3"
                width="16"
                height="62"
                rx="3"
                fill="white"
                stroke="#ac4757"
                strokeWidth="2"
              />
              {[13, 28, 43, 58].map((y) => (
                <path key={y} d={"M127 " + y + " l14 -8"} stroke="#ff809e" strokeWidth="7" />
              ))}
            </g>
          )}
          <rect
            x="26"
            y="58"
            width="158"
            height="15"
            rx="7"
            fill={ref("rim")}
            stroke="#bc5972"
            strokeWidth="2"
          />
        </g>
      )}
      {seal && mix[4] !== undefined && (
        <g transform="translate(15 38) rotate(-14 32 25)">
          <svg width="68" height="56">
            <RibbonBow color={mix[4]} />
          </svg>
        </g>
      )}
    </svg>
  );
}

const fur = [
  "#fff4f0",
  "#edb771",
  "#fff0cd",
  "#f5bc82",
  "#e3d4ee",
  "#ffdadf",
  "#eca95b",
  "#fff7ed",
  "#fce0c1",
  "#b1cadc",
];
export function Guest({ index, happy }: { index: number; happy: boolean }) {
  const color = fur[index];
  const kind = index % 5;
  const accent = ["#f35f89", "#52b9aa", "#a682c9", "#ea7a63", "#6584d4"][kind];
  const dark = index === 7 ? "#544052" : color;
  const uid = useId().replaceAll(":", "");
  return (
    <svg
      aria-hidden="true"
      className="pb-guest"
      viewBox="0 0 250 214"
      stroke="#7f4b43"
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <defs>
        <radialGradient id={uid + "fur"} cx=".48" cy=".3" r=".72">
          <stop stopColor="white" />
          <stop offset=".54" stopColor={color} />
          <stop offset="1" stopColor="#d78f80" />
        </radialGradient>
        <linearGradient id={uid + "eye"} x2="0" y2="1">
          <stop stopColor="#2d1824" />
          <stop offset=".7" stopColor="#632e31" />
          <stop offset="1" stopColor="#cd754a" />
        </linearGradient>
      </defs>
      <ellipse cx="125" cy="200" rx="80" ry="8" stroke="none" fill="#722a4b" opacity=".26" />
      <path d="M65 190 Q67 132 125 142Q182 132 185 190Z" fill={accent} />
      <g className="pb-nod">
        {[false, true].map((right) => (
          <g key={String(right)} transform={right ? "translate(250 0) scale(-1 1)" : undefined}>
            <g className="pb-ear">
              {kind === 0 ? (
                <>
                  <path fill={color} d="M62 97Q17 9 55 6Q87 0 100 81Z" />
                  <path d="M66 75Q39 18 57 18Q73 18 87 68Z" fill="#ff9eae" stroke="none" />
                </>
              ) : kind === 1 ? (
                <>
                  <path fill={color} d="M42 100 Q19 17 47 25 L108 62Z" />
                  <path d="M49 80 L44 40Q44 32 80 65Z" fill="#ffacaa" stroke="none" />
                </>
              ) : kind === 3 ? (
                <path
                  fill={index === 3 ? "#b96a43" : "#bc7e67"}
                  d="M63 66Q26 46 13 117Q4 170 58 150L83 72Z"
                />
              ) : (
                <>
                  <circle cx="59" cy={kind === 4 ? 89 : 63} r={kind === 4 ? 36 : 32} fill={dark} />
                  <circle cx="59" cy={kind === 4 ? 89 : 63} r="20" fill="#f29c96" stroke="none" />
                </>
              )}
            </g>
          </g>
        ))}
        <path
          d="M36 128Q38 52 125 52T214 128 C228 202 22 202 36 128"
          fill={"url(#" + uid + "fur)"}
        />
        {[false, true].map((right) => (
          <g key={String(right)} transform={right ? "translate(250 0) scale(-1 1)" : undefined}>
            {index === 7 && <ellipse cx="83" cy="118" rx="29" ry="25" fill={dark} />}
            {kind === 1 && <path d="M50 135l-26 -5m25 13l-23 6" strokeLinecap="round" />}
            <ellipse cx="72" cy="141" rx="16" ry="9" fill="#ff8798" opacity=".78" stroke="none" />
            <ellipse cx="67" cy="138" rx="4.5" ry="2.2" fill="white" stroke="none" />
            <g className="pb-blink">
              {happy ? (
                <path
                  d="M72 122Q88 100 101 122"
                  fill="none"
                  stroke="#532534"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              ) : (
                <>
                  <ellipse
                    cx="88"
                    cy="118"
                    rx="15"
                    ry="18"
                    fill={"url(#" + uid + "eye)"}
                    stroke="#4c202a"
                  />
                  <circle cx={right ? 93 : 83} cy="111" r="5.8" stroke="none" fill="#fff" />
                  <circle cx={right ? 82 : 94} cy="123" r="3" stroke="none" fill="#fff" />
                </>
              )}
            </g>
          </g>
        ))}
        {kind === 4 ? (
          <ellipse cx="125" cy="125" rx="13" ry="18" fill="#6c4645" />
        ) : (
          <path d="M118 129 Q125 124 132 129Q125 143 118 129" fill="#b86060" strokeWidth="2" />
        )}
        {happy ? (
          <path d="M111 142Q125 149 139 142Q125 175 111 142Z" fill="#ed7482" />
        ) : (
          <path d="M111 140Q119 150 125 141Q131 150 139 140" fill="none" strokeLinecap="round" />
        )}
        {index % 2 === 0 ? (
          <g transform="rotate(20 176 65)">
            <path
              d="M173 66 Q132 32 135 71Q137 96 174 75Q213 100 212 62Q210 35 173 66Z"
              fill={accent}
            />
            <circle cx="173" cy="70" r="10" fill="#ffcd5d" />
            <path d="M142 62 Q142 53 156 60" stroke="white" strokeLinecap="round" fill="none" />
          </g>
        ) : (
          <g transform="translate(74 64)">
            <path
              d="M-22 0 Q-22 -20 -10 -14 Q0 -34 10 -14 Q26 -14 19 3 Q25 19 8 16 Q-3 30 -12 14 Q-31 14 -22 0"
              fill="#fffaf5"
              stroke="#d49382"
            />
            <circle r="10" fill="#ffbf46" stroke="none" />
          </g>
        )}
      </g>
      {[65, 185].map((x) => (
        <g key={x} className="pb-paw">
          <ellipse cx={x} cy="187" rx="24" ry="17" fill={color} />
          <path d={"M" + (x - 7) + " 202 v-9 m12 10v-9"} stroke="#e19a8d" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}
