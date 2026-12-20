import { motion } from "framer-motion";
import {
  MessageCircleHeart,
  Smartphone,
  WandSparkles,
  Globe2,
  WifiOff,
  LockKeyhole,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { HomePhone } from "./HomePhone";
import { FloatingDecor } from "./Decor";
import { Ribbon, Wings } from "./Ribbon";

const chips = [
  ["hero.chip.lang", Globe2],
  ["hero.chip.offline", WifiOff],
  ["hero.chip.private", LockKeyhole],
] as const;

export function Hero() {
  const { lang, t } = useI18n();
  const ar = lang === "ar";
  return (
    <section className="app-welcome" id="home">
      <div className="app-wallpaper" aria-hidden />
      <div className="app-blush" aria-hidden />
      <FloatingDecor />
      <div className="story-width app-layout">
        <motion.div
          initial={{ opacity: 0.75, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48 }}
          className="app-intro"
        >
          <div className="app-eyebrow">
            <Ribbon /> {ar ? "تطبيق جيرلي فايبس" : "The Girly Vibes app"}
          </div>
          <h1>
            <span>{t("hero.opening")}</span> {!ar && <>{t("hero.middle")} </>}
            <em>
              {t("hero.accent")}
              <svg viewBox="0 0 80 70" fill="none" aria-hidden>
                <path
                  d="M12 62C6 34 0 9 15 12Q26 12 30 31C41 4 54 -1 64 5C82 18 58 42 12 62Z"
                  stroke="currentColor"
                  strokeWidth="4.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M19 57C37 49 63 31 65 17"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </em>
          </h1>
          <p>{t("hero.subtitle")}</p>
          <div className="intro-actions">
            <a className="satin-button" href="#features">
              <WandSparkles aria-hidden />
              {t("hero.cta.features")}
            </a>
            <a className="satin-button pearl" href="#maryam">
              <MessageCircleHeart aria-hidden />
              {t("maryam.title")}
            </a>
            <a className="availability" href="#download">
              <Smartphone aria-hidden size={17} />
              {t("nav.download")}
            </a>
          </div>
          <ul className="app-promises">
            {chips.map(([key, Icon]) => (
              <li key={key}>
                <Icon aria-hidden size={15} />
                {t(key)}
              </li>
            ))}
          </ul>
        </motion.div>
        <div className="app-scene">
          <HomePhone />
          <Wings className="flutter-friend" />
          <div className="bunny-sticker" aria-hidden>
            <Bunny />
            <Ribbon className="bunny-ribbon" />
          </div>
        </div>
      </div>
      <div className="lace" aria-hidden />
    </section>
  );
}

function Bunny() {
  return (
    <svg viewBox="0 0 186 202" fill="none">
      <defs>
        <radialGradient id="bunny-fur" cx=".46" cy=".35" r=".7">
          <stop stopColor="white" />
          <stop offset=".65" stopColor="#fff8ee" />
          <stop offset="1" stopColor="#ffd5c7" />
        </radialGradient>
        <radialGradient id="bunny-love" cx=".38" cy=".24" r=".82">
          <stop stopColor="#ffbfd7" />
          <stop offset=".65" stopColor="#ff72a0" />
          <stop offset="1" stopColor="#ee4680" />
        </radialGradient>
        <radialGradient id="bunny-blush">
          <stop stopColor="#ff9a9e" />
          <stop offset="1" stopColor="#ff9999" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g stroke="#a35d55" strokeWidth="2.6" fill="url(#bunny-fur)">
        <path d="M58 84C21 27 33 6 47 7c19 0 27 33 34 62m30-1c8-50 18-64 34-60 22 5 11 44-14 76" />
        <path
          stroke="none"
          fill="#ffbac4"
          d="M63 69C44 38 43 18 49 19 58 19 67 46 71 66m48 2c8-37 18-53 24-48 7 6-3 31-15 53"
        />
        <path d="M38 138C8 98 43 54 92 56c56-3 89 41 56 82 17 42-15 53-55 53s-68-10-55-53Z" />
        <ellipse cx="48" cy="174" rx="21" ry="17" transform="rotate(26 48 174)" />
        <ellipse cx="138" cy="174" rx="21" ry="17" transform="rotate(-26 138 174)" />
      </g>
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(186 0) scale(-1 1)" : ""}>
          <ellipse cx="50" cy="116" rx="20" ry="13" fill="url(#bunny-blush)" />
          <ellipse cx="65" cy="101" rx="7" ry="9" fill="#633432" />
          <circle cx="63" cy="98" r="2.7" fill="white" />
          <path d="m44 116 2-3m4 4 2-3" stroke="#ef7881" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ))}
      <path fill="#cc7771" d="M88 107q5-4 10 0l-5 5Z" />
      <path d="M84 113q4 7 9-1 5 8 9 1" stroke="#744039" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M93 193c-16-10-54-34-48-54 7-26 36-25 48-6 11-19 44-19 48 6 4 22-31 45-48 54Z"
        stroke="#ba4263"
        strokeWidth="2.8"
        fill="url(#bunny-love)"
      />
      <path d="M58 137q5-9 15-6" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="m109 146 3-10 3 10 10 3-10 3-3 10-3-10-9-3Z" fill="#fffbe3" />
      {[1, -1].map((k) => (
        <ellipse
          key={k}
          cx="47"
          cy="151"
          rx="15"
          ry="13"
          transform={
            k === 1 ? "rotate(24 47 151)" : "translate(186 0) scale(-1 1) rotate(24 47 151)"
          }
          stroke="#a35d55"
          strokeWidth="2.6"
          fill="url(#bunny-fur)"
        />
      ))}
      <path
        d="m18 78 4-12 4 12 11 4-11 3-4 13-4-13-11-3Zm138-10 3-9 3 9 10 3-10 3-3 10-3-10-9-3Z"
        fill="#ffd269"
        stroke="#d59848"
        strokeWidth="1.7"
      />
    </svg>
  );
}
