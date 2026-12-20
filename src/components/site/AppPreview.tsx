import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import read from "@/assets/app-preview/read-v1.webp";
import activities from "@/assets/app-preview/activities-v1.webp";
import saved from "@/assets/app-preview/saved-v1.webp";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { Section } from "./Decor";
import { PhoneFrame } from "./PhoneFrame";
import { BookOpen, Heart, NotebookPen, Sparkles, Image as ImageIcon } from "lucide-react";

export function AppPreview() {
  const { lang } = useI18n();
  const isAr = lang === "ar";

  const gallery = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    const el = gallery.current;
    if (!el) return;
    const update = () => {
      const offset = Math.abs(el.scrollLeft);
      const start = offset < 1;
      const end = offset + el.clientWidth >= el.scrollWidth - 1;
      setEdges((old) => (old.start === start && old.end === end ? old : { start, end }));
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    el.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [lang]);

  function move(direction: number) {
    const el = gallery.current;
    const item = el?.querySelector(".snap-center");
    if (!el || !item) return;
    const distance = item.getBoundingClientRect().width + 24;
    el.scrollBy({
      left: direction * (isAr ? -distance : distance),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  const screens = [
    { notch: "rose" as const, render: <LeaderboardMock isAr={isAr} /> },
    { notch: "rose" as const, render: <ReadMock isAr={isAr} /> },
    { notch: "rose" as const, render: <NotesMock isAr={isAr} /> },
    { notch: "rose" as const, render: <VisionMock isAr={isAr} /> },
    { notch: "rose" as const, render: <ThemeMock isAr={isAr} /> },
  ];

  return (
    <Section id="preview" className="overflow-hidden">
      <div className="text-center mb-12">
        <p className="text-xs font-medium tracking-widest uppercase text-[color:var(--rose-deep)]">
          ✿ {isAr ? "داخل التطبيق" : "Inside the app"}
        </p>
        <h2 className="mt-3 text-3xl md:text-5xl font-semibold text-[color:var(--mauve)]">
          {isAr ? "نظرة لطيفة جوّه التطبيق" : "A soft peek inside"}
        </h2>
      </div>

      {/* overflow-y-hidden keeps the floating phones from making this container
          vertically scrollable, which would trap page scrolling on wheel/touch */}
      <div
        ref={gallery}
        id="phone-gallery"
        className="overflow-x-auto overflow-y-hidden overscroll-x-contain pt-2 pb-8 -mx-5 px-5 scroll-ps-5 snap-x"
      >
        <div className="flex gap-6 min-w-max">
          {screens.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: i * 0.08 }}
              className="snap-center"
            >
              <PhoneFrame notch={s.notch}>{s.render}</PhoneFrame>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="gallery-controls">
        <button
          type="button"
          aria-controls="phone-gallery"
          aria-label={isAr ? "الشاشة السابقة" : "Previous screen"}
          disabled={edges.start}
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </button>
        <button
          type="button"
          aria-controls="phone-gallery"
          aria-label={isAr ? "الشاشة التالية" : "Next screen"}
          disabled={edges.end}
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
      </div>
    </Section>
  );
}

function LeaderboardMock({ isAr }: { isAr: boolean }) {
  return (
    <div
      className="absolute inset-0 pt-10 px-3 text-[color:var(--mauve)]"
      dir={isAr ? "rtl" : "ltr"}
    >
      <p className="text-center text-[10px] opacity-60 mt-2">{isAr ? "اللوحة" : "Leaderboard"}</p>
      <p className="text-center text-base font-display">
        {isAr ? "ترتيب الأسبوع 🩷" : "This week 🩷"}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-1 items-end">
        {[
          { n: "L", h: "h-14", r: 2 },
          { n: "H", h: "h-20", r: 1 },
          { n: "M", h: "h-12", r: 3 },
        ].map((u, i) => (
          <div key={i} className="text-center">
            <div className="mx-auto w-8 h-8 rounded-full bg-rose-gradient grid place-items-center text-white text-xs">
              {u.n}
            </div>
            <div
              className={`${u.h} mt-1 rounded-t-lg bg-[#FBE4EC] dark:bg-[#4a2f3a] grid place-items-center text-[10px]`}
            >
              #{u.r}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 space-y-1">
        {["Y 760", "S 690", "R 520"].map((x) => (
          <div
            key={x}
            className="px-2 py-1.5 rounded-lg bg-white/70 text-[10px] flex justify-between"
          >
            <span>{x.split(" ")[0]}</span>
            <span>{x.split(" ")[1]} ✨</span>
          </div>
        ))}
      </div>
      <div className="mt-3 mx-1 p-2 rounded-xl bg-rose-gradient text-white text-center">
        <p className="text-[9px] opacity-80">{isAr ? "نقاطك" : "You"}</p>
        <p className="text-lg font-bold">340 ✨</p>
      </div>
    </div>
  );
}

function ReadMock({ isAr }: { isAr: boolean }) {
  return (
    <div
      className="absolute inset-0 pt-10 px-3 text-[color:var(--mauve)]"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="flex items-center justify-between text-[10px] opacity-70 mt-2 px-1">
        <span>{isAr ? "قراءة" : "Read"}</span>
        <BookOpen className="w-3 h-3" />
      </div>
      <div className="mt-3 aspect-video rounded-xl bg-white/60">
        <img className="mx-auto w-1/2" src={read} alt="" loading="lazy" />
      </div>
      <p className="mt-3 text-sm font-display leading-snug">
        {isAr ? "خمس عادات بسيطة بتغير يومك 🌸" : "5 small habits that change your day 🌸"}
      </p>
      <p className="mt-1 text-[10px] opacity-60">{isAr ? "3 دقائق قراءة" : "3 min read"}</p>
      <div className="mt-3 space-y-1">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-1.5 rounded-full bg-white/70" />
        ))}
      </div>
      <div className="mt-3 flex gap-1 flex-wrap">
        {(isAr ? ["الثقة", "الجسم", "المشاعر"] : ["Confidence", "Body", "Feelings"]).map((t) => (
          <span key={t} className="px-2 py-0.5 rounded-full text-[9px] bg-white/80">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function NotesMock({ isAr }: { isAr: boolean }) {
  return (
    <div
      className="absolute inset-0 pt-10 px-3 text-[color:var(--mauve)]"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="flex items-center justify-between mt-2 px-1">
        <span className="text-sm font-display">{isAr ? "يومياتي" : "My Diary"}</span>
        <NotebookPen className="w-3.5 h-3.5" />
      </div>
      <div className="mt-3 flex gap-1">
        {["💗", "🌸", "☀️", "🌧️", "🌙"].map((e, i) => (
          <div
            key={i}
            className={`flex-1 aspect-square rounded-lg grid place-items-center text-sm ${i === 1 ? "bg-rose-gradient text-white" : "bg-white/70"}`}
          >
            {e}
          </div>
        ))}
      </div>
      <p className="mt-3 text-[10px] opacity-60">{isAr ? "اليوم" : "Today"}</p>
      <div className="mt-1.5 p-2.5 rounded-xl bg-white/80 text-[10px] leading-relaxed">
        {isAr
          ? "حسيت إن يومي كان هادي. خدت دقيقة هدوء قبل النوم 🩷"
          : "Today felt soft. Took a calm minute before bed 🩷"}
      </div>
      <div className="mt-2 p-2.5 rounded-xl bg-white/80 text-[10px] leading-relaxed">
        {isAr ? "بدأت أحب روتيني الجديد ✨" : "I'm starting to love my new routine ✨"}
      </div>
      <img className="w-1/2 mx-auto mt-4" src={saved} alt="" loading="lazy" />
    </div>
  );
}

function VisionMock({ isAr }: { isAr: boolean }) {
  return (
    <div className="absolute inset-0 pt-10 px-3" dir={isAr ? "rtl" : "ltr"}>
      <div className="flex items-center justify-between mt-2 px-1 text-[color:var(--mauve)]">
        <span className="text-sm font-display">{isAr ? "بورد الرؤية" : "Vision Board"}</span>
        <ImageIcon className="w-3.5 h-3.5" />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1.5">
        {[
          "/products/cover-small.webp",
          activities,
          "/story/sunrise.webp",
          read,
          "/products/accessories.webp",
          saved,
        ].map((src) => (
          <img
            key={src}
            src={src}
            alt=""
            loading="lazy"
            className="w-full aspect-square rounded-lg bg-white/60 object-cover"
          />
        ))}
      </div>
      <p className="mt-3 text-[10px] text-center text-[color:var(--mauve)]/70 italic">
        {isAr ? "أحلامك في إطار جميل ✨" : "Your dreams, framed softly ✨"}
      </p>
    </div>
  );
}

function ThemeMock({ isAr }: { isAr: boolean }) {
  const themes = [
    { n: isAr ? "كلاسيك" : "Classic", c: ["#FBE4EC", "#F7C9D9"] },
    { n: isAr ? "بريميوم" : "Premium", c: ["#FBEFE0", "#E4C28E"] },
    { n: isAr ? "حكاية وردية" : "Pink Storybook", c: ["#FFF9FB", "#FFD9E7"] },
    { n: isAr ? "فانيلا وليلك" : "Vanilla Lilac", c: ["#F8F3FF", "#D9C8F0"] },
    { n: isAr ? "وردي ناعم" : "Soft Rose", c: ["#FDE8EE", "#F5BCCD"] },
    { n: isAr ? "بيرل" : "Pearl", c: ["#FBF0EC", "#E8C8C2"] },
  ];
  return (
    <div
      className="absolute inset-0 pt-10 px-3 text-[color:var(--mauve)]"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="flex items-center justify-between mt-2 px-1">
        <span className="text-sm font-display">{isAr ? "الثيمات" : "Themes"}</span>
        <Sparkles className="w-3.5 h-3.5" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-1.5">
        {themes.map((t, i) => (
          <div key={i} className="p-2 rounded-xl bg-white/80">
            <div className="flex gap-1">
              {t.c.map((c) => (
                <div key={c} className="flex-1 h-6 rounded" style={{ background: c }} />
              ))}
            </div>
            <p className="text-[9px] mt-1 text-center">{t.n}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 p-2 rounded-xl bg-rose-gradient text-white text-[10px] text-center inline-flex items-center justify-center gap-1 w-full">
        <Heart className="w-3 h-3 fill-current" /> {isAr ? "اختيارك المفضل" : "Your pick"}
      </div>
    </div>
  );
}
