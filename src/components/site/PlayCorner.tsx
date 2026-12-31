import { useEffect, useState, useRef } from "react";
import { Gamepad2, House, Pause, Play, Shirt, Shuffle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useInView } from "framer-motion";
import { Wings } from "./Ribbon";

const looks = [
  "opal-gown",
  "mauve-bow-tie-flared-dress",
  "lavender-peplum",
  "pink-gown",
  "rose-fur-collar-coat-dress",
];

export function PlayCorner() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const portrait = useRef<HTMLDivElement>(null);
  const nearby = useInView(portrait, { amount: 0.2 });
  const [look, setLook] = useState(0);
  const [animate, setAnimate] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const change = () => setAnimate(motion.matches);
    change();
    motion.addEventListener("change", change);
    return () => motion.removeEventListener("change", change);
  }, []);
  const changeLook = () => setLook((i) => (i + 1) % looks.length);
  const wave = look === 0 ? "hello" : "hello-" + looks[look];
  const image = animate && nearby && !paused ? wave : looks[look];
  const motionLabel = paused
    ? ar
      ? "شغّلي التلويح"
      : "Play wave"
    : ar
      ? "أوقفي التلويح"
      : "Pause wave";
  return (
    <aside id="play" className="storybook" aria-labelledby="play-heading">
      <div className="room-art" aria-hidden />
      <div className="room-wash" aria-hidden />
      <div className="overhang" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <i key={i} />
        ))}
      </div>
      <div className="story-width story-layout">
        <div className="welcome">
          <div className="little-title">
            <span aria-hidden>✧</span>
            {ar ? "وقت اللعب" : "The Girly Arcade"}
            <span aria-hidden>✧</span>
          </div>
          <h2 id="play-heading">
            {ar ? "عالم صغير" : "A little world"}
            <em>
              {ar ? "لكِ وحدكِ" : "just for you"}
              <svg viewBox="0 0 78 72" fill="none" aria-hidden="true">
                <path
                  d="M13 65C-2 37 0 14 15 13Q26 12 30 31C39 5 53 -1 64 5C82 18 58 42 13 63Z"
                  stroke="currentColor"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M20 59C36 51 63 31 65 17"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </em>
          </h2>
          <p>
            {ar
              ? "زوري بيت مريم وشاهدي حلقاتها في مسرح الفوانيس، أو نسّقي إطلالتكِ والعبي مع كوكو."
              : "Visit Maryam’s House and watch her videos in the Lantern Theatre, or dress up and play with Coco."}
          </p>
          <div className="welcome-actions">
            <a className="satin-button" href={`/games/petal-lane/house?lang=${lang}`}>
              <House aria-hidden />
              {ar ? "ادخلي بيت مريم" : "Enter Maryam’s House"}
            </a>
            <a className="satin-button pearl" href="/games">
              <Gamepad2 aria-hidden />
              {ar ? "هيا نلعب" : "Play games"}
            </a>
            <a className="satin-button pearl" href={"/games/dressing-room?lang=" + lang}>
              <Shirt aria-hidden />
              {ar ? "غرفة الأزياء" : "Dressing Room"}
            </a>
          </div>
        </div>
        <div className="portrait">
          <div className="portrait-paint" ref={portrait}>
            <img
              width="960"
              height="960"
              alt={ar ? "دمية جيرلي فايبس تلوّح لكِ" : "The Girly Vibes doll waving hello"}
              loading="lazy"
              src={`/story/${image}.webp?v=arm5`}
            />
          </div>
          <Wings className="wing-one" />
          <div className="portrait-actions">
            {animate && (
              <button
                type="button"
                className="toggle-wave"
                onClick={() => setPaused((value) => !value)}
                aria-label={motionLabel}
                title={motionLabel}
              >
                {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
              </button>
            )}
            <button className="try-look" type="button" onClick={changeLook}>
              <Shuffle size={16} aria-hidden />
              {ar ? "بدّلي الإطلالة" : "Change look"}
            </button>
          </div>
        </div>
      </div>
      <div className="petals" aria-hidden>
        {Array.from({ length: 10 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 31 + 8) % 99) + "%",
              animationDelay: -i * 2.7 + "s",
              animationDuration: 12 + (i % 5) * 2.3 + "s",
            }}
          />
        ))}
      </div>
      <Wings className="wing-two" />
      <div className="lace" aria-hidden />
    </aside>
  );
}
