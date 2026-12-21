import { CocoRoom } from "@/components/site/coco/CocoRoom";
import { useCoco } from "@/components/site/coco/useCoco";
import roomStyles from "@/components/site/coco/room.css?url";
import { useState, useEffect, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { destinations } from "@/lib/destinations";
import { Explore } from "@/components/site/Explore";
import { Ribbon } from "@/components/site/Ribbon";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Download";
import { Blob } from "@/components/site/Decor";
import { renderGreetingCard } from "@/lib/greetingCard";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Coins, Heart, Sparkles } from "lucide-react";
import { captureDressUp, LayeredDressUp } from "@/components/site/LayeredDressUp";
import {
  copyPortrait,
  downloadImage,
  readScrapbook,
  writeScrapbook,
  type ScrapbookEntry,
} from "@/components/site/dress-up/look";
import stylesheet from "./-games.css?url";

export const Route = createFileRoute("/games")({
  component: GamesPage,
  head: () => ({
    meta: [
      { title: "Dress-Up Studio & Girly Games | Girly Vibes" },
      {
        name: "description",
        content:
          "Mix and match original Girly Vibes outfits, create greeting cards, and play with Coco in the bilingual games arcade.",
      },
      { property: "og:title", content: "The Dress-Up Studio | Girly Vibes" },
      {
        property: "og:description",
        content: "Style the Girly Vibes doll with original clothes and five skin tones.",
      },
    ],
    links: [
      { rel: "canonical", href: "https://girly-vibes.com/games" },
      { rel: "stylesheet", href: stylesheet },
      { rel: "stylesheet", href: roomStyles },
    ],
  }),
});

let gameAudio: AudioContext | undefined;

// Sound synthesis helper (safely runs in browser context)
function playSynthSound(type: "click" | "pet" | "feed" | "pop" | "sleep" | "win" | "fail" | "buy") {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = (gameAudio ??= new AudioCtx());
    if (ctx.state === "suspended") void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === "click") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(1000, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === "pet") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.25);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "feed") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(350, now);
      osc.frequency.setValueAtTime(480, now + 0.06);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.18);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
    } else if (type === "pop") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(750, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.09);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === "sleep") {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, index) => {
        const noteOsc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        noteOsc.connect(noteGain);
        noteGain.connect(ctx.destination);
        noteOsc.type = "sine";
        noteOsc.frequency.setValueAtTime(freq, now + index * 0.15);
        noteGain.gain.setValueAtTime(0.1, now + index * 0.15);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.15 + 0.35);
        noteOsc.start(now + index * 0.15);
        noteOsc.stop(now + index * 0.15 + 0.4);
      });
    } else if (type === "win") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.1);
      osc.frequency.setValueAtTime(783.99, now + 0.2);
      osc.frequency.setValueAtTime(1046.5, now + 0.3);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (type === "fail") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.3);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === "buy") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1320, now + 0.08);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    }
  } catch (error) {
    console.warn("AudioContext synthesis failed", error);
  }
}

const HALLMARK_TEMPLATES = [
  {
    id: "eid",
    nameEn: "Eid & Celebration 🌸",
    nameAr: "بطاقة العيد والمناسبات 🌸",
    bgGradient:
      "from-amber-100 via-rose-100 to-pink-200 dark:from-amber-950 dark:via-rose-950 dark:to-pink-900",
    borderColor: "border-amber-400",
    exportBackground: "#ffedca",
    exportAccent: "#ce922c",
    headerEn: "CELEBRATION GREETINGS",
    headerAr: "بطاقة تهنئة ومعايدة",
    defaultTitleEn: "Warm Eid Mubarak Wishes! 🌙",
    defaultTitleAr: "عيد مبارك وكل عام وأنتم بخير 🌙",
    defaultMsgEn: "May your day be filled with happiness, sweet treats, and glowing moments!",
    defaultMsgAr: "أتمنى لكِ يوماً مليئاً بالسعادة، والحلويات، واللحظات المتألقة!",
    seal: "🌙 EID & JOY",
  },
  {
    id: "magazine",
    nameEn: "Glow Magazine Cover ✨",
    nameAr: "غلاف مجلة التألق ✨",
    bgGradient:
      "from-pink-100 via-purple-100 to-rose-200 dark:from-pink-950 dark:via-purple-950 dark:to-rose-900",
    borderColor: "border-pink-400",
    exportBackground: "#fbe3f6",
    exportAccent: "#c765a3",
    headerEn: "GIRLY VIBES MAGAZINE",
    headerAr: "مجلة جيرلي فايبس",
    defaultTitleEn: "The Ultimate Glow-Up Edition ✨",
    defaultTitleAr: "إصدار التألق والأناقة المذهلة ✨",
    defaultMsgEn: "Unstoppable confidence, cozy routines, and endless sweetness!",
    defaultMsgAr: "ثقة لا تتوقف، روتين دافئ، وحلاوة لا تنتهي!",
    seal: "⭐ ISSUE #1",
  },
  {
    id: "besties",
    nameEn: "Besties & Birthday 🎂",
    nameAr: "أصدقاء وعيد ميلاد 🎂",
    bgGradient:
      "from-rose-100 via-amber-50 to-pink-100 dark:from-rose-950 dark:via-zinc-900 dark:to-pink-950",
    borderColor: "border-rose-300",
    exportBackground: "#ffe3eb",
    exportAccent: "#d480a0",
    headerEn: "BESTIES FOREVER",
    headerAr: "صديقاتي للأبد",
    defaultTitleEn: "Happiest Birthday Sunshine! 🎂",
    defaultTitleAr: "عيد ميلاد سعيد يا أحلى نهار! 🎂",
    defaultMsgEn: "Thank you for bringing light and joy to every single day!",
    defaultMsgAr: "شكراً لأنكِ تملئين كل يوم بالنور والبهجة والضحك!",
    seal: "💗 WITH LOVE",
  },
  {
    id: "garden",
    nameEn: "Pastel Garden 🌺",
    nameAr: "حديقة الورد 🌺",
    bgGradient:
      "from-emerald-100 via-teal-50 to-rose-100 dark:from-emerald-950 dark:via-teal-950 dark:to-rose-950",
    borderColor: "border-emerald-300",
    exportBackground: "#dff6ed",
    exportAccent: "#598e79",
    headerEn: "FLOWERS & SUNSHINE",
    headerAr: "ورد وإشراق",
    defaultTitleEn: "Bloom With Grace & Love 🌸",
    defaultTitleAr: "ازهري بحب وفرح 🌸",
    defaultMsgEn: "Take a deep breath, smile softly, and bloom wherever you go.",
    defaultMsgAr: "خذي نفساً عميقاً، ابتسمي بصفاء، وأزهري في كل مكان.",
    seal: "🌸 BLOOM & GLOW",
  },
];

function GamesPage() {
  const { lang } = useI18n();
  const [activeTab, setActiveTab] = useState<"dressup" | "tamagotchi" | "hallmark">("dressup");

  // Greeting card customization
  const [hallmarkTemplate, setHallmarkTemplate] = useState("eid");
  const [customTitle, setHallmarkTitle] = useState<string | null>(null);
  const [customMessage, setHallmarkMessage] = useState<string | null>(null);
  const [customRecipient, setHallmarkRecipient] = useState<string | null>(null);
  const [hallmarkStickers, setHallmarkStickers] = useState<string[]>(["🎀", "✨", "🌸", "📮"]);
  const greetingTemplate =
    HALLMARK_TEMPLATES.find(({ id }) => id === hallmarkTemplate) ?? HALLMARK_TEMPLATES[0];
  const isArabic = lang === "ar";
  const greetingHeading = isArabic ? greetingTemplate.headerAr : greetingTemplate.headerEn;
  const hallmarkTitle =
    customTitle ?? (isArabic ? greetingTemplate.defaultTitleAr : greetingTemplate.defaultTitleEn);
  const hallmarkMessage =
    customMessage ?? (isArabic ? greetingTemplate.defaultMsgAr : greetingTemplate.defaultMsgEn);
  const hallmarkRecipient =
    customRecipient ?? (isArabic ? "إلى صديقتي الغالية 💖" : "To my dearest bestie 💖");

  const dressUpFrame = useRef<HTMLIFrameElement | null>(null);
  const [greetingPortrait, setGreetingPortrait] = useState<{
    canvas: HTMLCanvasElement;
    preview: string;
  } | null>(null);

  // --- PERSISTENT USER COINS & STATS ---
  const [carrotCoins, setCarrotCoins] = useState(100);
  const [scrapbook, setScrapbook] = useState<ScrapbookEntry[]>([]);
  // Load persistence on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const coins = localStorage.getItem("gv-carrot-coins");
      if (coins) setCarrotCoins(Number(coins));
    } catch (e) {
      console.warn("Failed to load coins", e);
    }

    try {
      setScrapbook(readScrapbook(localStorage));
    } catch {
      // The game remains playable when browser storage is unavailable.
    }
  }, []);

  // Save helpers
  const saveCoins = (newVal: number) => {
    setCarrotCoins(newVal);
    try {
      localStorage.setItem("gv-carrot-coins", String(newVal));
    } catch {
      // Coins still work for the current visit if storage is blocked.
    }
  };
  const coco = useCoco(carrotCoins, saveCoins, playSynthSound);
  const [cardNotice, triggerEmitter] = useState("");
  useEffect(() => {
    if (!cardNotice) return;
    const id = window.setTimeout(() => triggerEmitter(""), 2500);
    return () => window.clearTimeout(id);
  }, [cardNotice]);

  // A direct link to Coco or Cards should never load the wardrobe iframe.
  const [gameReady, setGameReady] = useState(false);
  useEffect(() => {
    const target = window.location.hash.slice(1);
    const fromCover = target === "dressup" || target === "hallmark" || target === "tamagotchi";
    if (fromCover) setActiveTab(target);
    setGameReady(true);
    if (!fromCover) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("now-playing")?.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const openGame = (tab: typeof activeTab) => {
    switchTab(tab);
    window.history.replaceState(window.history.state, "", "#" + tab);
    requestAnimationFrame(() => {
      document.getElementById("now-playing")?.scrollIntoView({ behavior: "instant" });
    });
  };

  const switchTab = (tab: typeof activeTab) => {
    if (tab === activeTab) return;
    playSynthSound("click");
    if (activeTab === "dressup") {
      try {
        const portrait = captureDressUp(dressUpFrame.current);
        const canvas = portrait ? copyPortrait(portrait) : null;
        setGreetingPortrait(
          canvas ? { canvas, preview: canvas.toDataURL("image/webp", 0.86) } : null,
        );
      } catch {
        setGreetingPortrait(null);
      }
    }
    setActiveTab(tab);
  };

  const saveScrapbookImage = (caption: string, image: string) => {
    const entry = { id: crypto.randomUUID(), caption, image };
    const updated = [entry, ...scrapbook].slice(0, 12);
    try {
      writeScrapbook(localStorage, updated);
    } catch {
      triggerEmitter(isArabic ? "تعذّر الحفظ في هذا المتصفح" : "Couldn’t save in this browser");
      return false;
    }
    setScrapbook(updated);
    playSynthSound("win");
    return true;
  };

  const removeScrapbookEntry = (id: string) => {
    const updated = scrapbook.filter((entry) => entry.id !== id);
    try {
      writeScrapbook(localStorage, updated);
    } catch {
      return false;
    }
    setScrapbook(updated);
    return true;
  };

  const exportGreeting = (destination: "download" | "scrapbook") => {
    let image: string;
    try {
      image = renderGreetingCard({
        direction: isArabic ? "rtl" : "ltr",
        background: greetingTemplate.exportBackground,
        accent: greetingTemplate.exportAccent,
        heading: greetingHeading,
        title: hallmarkTitle,
        portrait: greetingPortrait?.canvas ?? null,
        stickers: hallmarkStickers,
        recipient: hallmarkRecipient,
        message: hallmarkMessage,
        seal: isArabic ? "جيرلي فايبس" : "Girly Vibes",
      });
    } catch {
      triggerEmitter(isArabic ? "تعذّر إنشاء صورة البطاقة" : "Couldn’t create the card image");
      return;
    }

    if (destination === "download") {
      const link = document.createElement("a");
      link.href = image;
      link.download = "girly-vibes-greeting-card.png";
      link.click();
    } else if (saveScrapbookImage(hallmarkTitle.trim() || greetingHeading, image)) {
      saveCoins(carrotCoins + 50);
      triggerEmitter(isArabic ? "تم الحفظ في القصاصات" : "Saved to scrapbook");
    }
  };

  return (
    <div className="min-h-screen bg-[color:var(--background)] text-[color:var(--mauve)] overflow-x-hidden relative flex flex-col justify-between">
      <Blob className="w-[500px] h-[500px] -top-32 -left-20" color="rgba(255, 117, 143, 0.15)" />
      <Blob className="w-[500px] h-[500px] bottom-20 -right-20" color="rgba(200, 182, 255, 0.15)" />

      <div className="relative z-10 flex-grow flex flex-col justify-start">
        <Header />

        <main
          id="main-content"
          tabIndex={-1}
          className="w-full pt-28 pb-12 px-4 flex-grow flex flex-col items-center"
        >
          <div className="games-masthead story-arcade">
            <div className="ribbon-divider">
              <Ribbon />
            </div>
            <h1>{isArabic ? "ركن الألعاب" : "The Girly Arcade"}</h1>
            <Explore arcade active={activeTab} select={openGame} />
            <div className="game-caption" id="now-playing">
              <h2>{destinations.find((game) => game.id === activeTab)?.[lang]}</h2>
              {activeTab !== "tamagotchi" && (
                <span className="games-coins">
                  <Coins size={18} aria-hidden="true" />
                  {isArabic ? "عملات الجزر" : "Carrot Coins"}:{" "}
                  {new Intl.NumberFormat(lang).format(carrotCoins)}
                </span>
              )}
            </div>
          </div>
          {cardNotice && activeTab === "hallmark" && <p role="status">{cardNotice}</p>}

          <div className="w-full max-w-6xl flex justify-center">
            <AnimatePresence mode="wait">
              {activeTab === "hallmark" && (
                <motion.div
                  key="hallmark"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="w-full grid lg:grid-cols-[1.1fr_1.3fr] gap-8 bg-white/70 dark:bg-zinc-950/70 p-6 md:p-8 rounded-[36px] border border-[color:var(--border)] backdrop-blur shadow-glow"
                >
                  {/* Greeting card preview */}
                  <div className="relative flex flex-col items-center">
                    <div className="w-full justify-between flex items-center mb-3 text-xs text-[color:var(--mauve)]/70 font-semibold px-2">
                      <span>{isArabic ? "معاينة البطاقة" : "Card preview"}</span>
                    </div>

                    {(() => {
                      const selectedTmpl = greetingTemplate;
                      return (
                        <div
                          className={`relative w-full max-w-[360px] aspect-[4/5] rounded-[32px] p-5 shadow-2xl border-4 ${selectedTmpl.borderColor} bg-gradient-to-b ${selectedTmpl.bgGradient} flex flex-col justify-between overflow-hidden select-none`}
                        >
                          {/* Card Top Banner Header */}
                          <div className="text-center pt-1 pb-2 border-b border-black/10 dark:border-white/10">
                            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-rose-600 dark:text-rose-400">
                              {greetingHeading}
                            </p>
                            <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100 mt-0.5 leading-tight">
                              {hallmarkTitle}
                            </h3>
                          </div>

                          {/* Current dress-up portrait */}
                          <div className="relative my-2 w-full h-[210px] rounded-2xl overflow-hidden border-2 border-white/80 dark:border-white/20 shadow-inner bg-gradient-to-b from-white/40 to-white/10 flex items-center justify-center">
                            {greetingPortrait ? (
                              <img
                                src={greetingPortrait.preview}
                                alt={isArabic ? "إطلالة الدمية" : "Your doll’s look"}
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <Heart aria-hidden="true" className="size-12 text-rose-500/60" />
                            )}

                            {/* Card stickers */}
                            <div className="absolute inset-0 pointer-events-none p-3 flex flex-wrap justify-between items-start">
                              {hallmarkStickers.map((st, i) => (
                                <motion.span
                                  key={i}
                                  animate={{ y: [0, -4, 0], rotate: [0, i % 2 === 0 ? 8 : -8, 0] }}
                                  transition={{
                                    duration: 2 + i * 0.5,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                  }}
                                  className="text-2xl filter drop-shadow-md"
                                >
                                  {st}
                                </motion.span>
                              ))}
                            </div>
                          </div>

                          {/* Greeting message and studio mark */}
                          <div className="pt-2 border-t border-black/10 dark:border-white/10 flex flex-col justify-between gap-2">
                            <div className="bg-white/70 dark:bg-black/40 p-2.5 rounded-xl border border-white/60 dark:border-white/10">
                              <p className="text-xs font-bold text-rose-500 dark:text-rose-300">
                                {hallmarkRecipient}
                              </p>
                              <p className="text-xs font-medium text-slate-700 dark:text-slate-200 mt-1 leading-snug italic">
                                "{hallmarkMessage}"
                              </p>
                            </div>

                            <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 dark:text-slate-400">
                              <span className="font-bold bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 px-2 py-0.5 rounded-md">
                                {selectedTmpl.seal}
                              </span>
                              <bdi>Girly Vibes</bdi>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Greeting card controls */}
                  <div className="flex flex-col gap-5 justify-between">
                    <div>
                      <h3 className="text-xl font-display font-bold text-[color:var(--rose-deep)] flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-amber-400" />
                        {isArabic ? "استوديو بطاقات التهنئة" : "Greeting Card Studio"}
                      </h3>
                      <p className="text-xs text-[color:var(--mauve)]/75 mt-1">
                        {lang === "ar"
                          ? "نسّقي دميتك واختاري قالبًا، وبعدها اكتبي إهداءك وزيّني البطاقة بالملصقات."
                          : "Style your doll, pick a template, then add a message and stickers to your card."}
                      </p>
                    </div>

                    {/* 1. Template Selector */}
                    <div>
                      <label className="text-xs font-bold text-[color:var(--rose-deep)] uppercase tracking-wider block mb-2">
                        {isArabic ? "اختاري قالب البطاقة" : "Choose a card template"}
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {HALLMARK_TEMPLATES.map((tmpl) => {
                          const isSel = hallmarkTemplate === tmpl.id;
                          return (
                            <button
                              key={tmpl.id}
                              onClick={() => {
                                playSynthSound("click");
                                setHallmarkTemplate(tmpl.id);
                                setHallmarkTitle(null);
                                setHallmarkMessage(null);
                              }}
                              className={`p-3 rounded-2xl border text-xs font-semibold flex flex-col gap-1 text-start transition-all cursor-pointer ${
                                isSel
                                  ? "bg-rose-gradient text-white border-transparent shadow-soft scale-[1.02]"
                                  : "bg-white/80 dark:bg-zinc-900/80 border-[color:var(--border)] text-[color:var(--mauve)] hover:border-[color:var(--rose-deep)]"
                              }`}
                            >
                              <span>{lang === "ar" ? tmpl.nameAr : tmpl.nameEn}</span>
                              <span
                                className={`text-[10px] opacity-80 ${isSel ? "text-white" : "text-[color:var(--mauve)]/60"}`}
                              >
                                {tmpl.seal}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2. Custom Message & Title Input */}
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-bold text-[color:var(--rose-deep)] uppercase tracking-wider block mb-1">
                          {lang === "ar" ? "2. إهداء إلى / Recipient 💌" : "2. Recipient Name 💌"}
                        </label>
                        <input
                          type="text"
                          value={hallmarkRecipient}
                          onChange={(e) => setHallmarkRecipient(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-[color:var(--border)] bg-white/80 dark:bg-zinc-900/80 text-[color:var(--mauve)] focus:outline-none focus:ring-2 focus:ring-[color:var(--rose-deep)]"
                          placeholder="To My Dearest Bestie 💖"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[color:var(--rose-deep)] uppercase tracking-wider block mb-1">
                          {lang === "ar" ? "العنوان الرئيسي / Card Title ✍️" : "Card Main Title ✍️"}
                        </label>
                        <input
                          type="text"
                          value={hallmarkTitle}
                          onChange={(e) => setHallmarkTitle(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-[color:var(--border)] bg-white/80 dark:bg-zinc-900/80 text-[color:var(--mauve)] focus:outline-none focus:ring-2 focus:ring-[color:var(--rose-deep)]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[color:var(--rose-deep)] uppercase tracking-wider block mb-1">
                          {lang === "ar"
                            ? "رسالة التهنئة / Personalized Wish 🌸"
                            : "Personalized Greeting Message 🌸"}
                        </label>
                        <textarea
                          rows={2}
                          value={hallmarkMessage}
                          onChange={(e) => setHallmarkMessage(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-[color:var(--border)] bg-white/80 dark:bg-zinc-900/80 text-[color:var(--mauve)] focus:outline-none focus:ring-2 focus:ring-[color:var(--rose-deep)] resize-none"
                        />
                      </div>
                    </div>

                    {/* 3. Sticker Toggles & Pose */}
                    <div>
                      <label className="text-xs font-bold text-[color:var(--rose-deep)] uppercase tracking-wider block mb-2">
                        {isArabic ? "ملصقات البطاقة" : "Card stickers"}
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {["🎀", "✨", "🌸", "📮", "🎂", "👑", "🧋", "💗"].map((st) => {
                          const active = hallmarkStickers.includes(st);
                          return (
                            <button
                              key={st}
                              onClick={() => {
                                playSynthSound("click");
                                if (active) {
                                  setHallmarkStickers(hallmarkStickers.filter((s) => s !== st));
                                } else {
                                  setHallmarkStickers([...hallmarkStickers, st]);
                                }
                              }}
                              className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center border transition-all cursor-pointer ${
                                active
                                  ? "bg-rose-100 dark:bg-rose-900 border-rose-400 scale-110 shadow-xs"
                                  : "bg-white/60 dark:bg-zinc-900/60 border-[color:var(--border)] opacity-60 hover:opacity-100"
                              }`}
                            >
                              {st}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Card export actions */}
                    <div className="pt-3 border-t border-[color:var(--border)] flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={() => exportGreeting("download")}
                        className="flex-1 py-3 px-4 rounded-2xl bg-rose-gradient text-white font-bold text-xs shadow-soft hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Camera className="w-4 h-4" />
                        {isArabic ? "حمّلي بطاقة التهنئة" : "Download card"}
                      </button>
                      <button
                        onClick={() => exportGreeting("scrapbook")}
                        className="py-3 px-4 rounded-2xl bg-amber-500 text-white font-bold text-xs shadow-soft hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Coins className="w-4 h-4 fill-white" />
                        {lang === "ar" ? "حفظ للقصاصات (+50 عملة)" : "Save (+50 Coins)"}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {gameReady && activeTab === "dressup" && (
                <div key="dressup" className="w-full">
                  <LayeredDressUp lang={lang} frame={dressUpFrame} />
                  <details className="atelier atelier-card atelier-detail mt-5">
                    <summary>{isArabic ? "دفتر الإطلالات" : "Look scrapbook"}</summary>
                    <div className="atelier-detail-content">
                      <button
                        type="button"
                        className="atelier-primary"
                        onClick={() => {
                          const portrait = captureDressUp(dressUpFrame.current);
                          if (portrait)
                            saveScrapbookImage(
                              isArabic ? "إطلالتي" : "My look",
                              copyPortrait(portrait).toDataURL("image/webp", 0.86),
                            );
                        }}
                      >
                        {isArabic ? "احفظي الإطلالة" : "Save look"}
                      </button>
                      <ul className="atelier-scrapbook">
                        {scrapbook.map((entry) => (
                          <li key={entry.id}>
                            {entry.image && (
                              <div className="atelier-saved-preview">
                                <img src={entry.image} alt="" loading="lazy" />
                              </div>
                            )}
                            <p dir="auto">{entry.caption}</p>
                            <div className="atelier-saved-actions">
                              {entry.image && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    downloadImage(entry.image!, "girly-vibes-scrapbook")
                                  }
                                >
                                  {isArabic ? "تحميل" : "Download"}
                                </button>
                              )}
                              <button type="button" onClick={() => removeScrapbookEntry(entry.id)}>
                                {isArabic ? "حذف" : "Remove"}
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                </div>
              )}

              {activeTab === "tamagotchi" && (
                <CocoRoom key="tamagotchi" ar={isArabic} game={coco} />
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
