import { useEffect, useRef, useState, type MouseEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Link, useRouterState } from "@tanstack/react-router";
import { Globe, Menu, MoonStar, Sun, X, ChevronDown } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { applyTheme } from "@/lib/theme";
import { prepareSweep, sweepTheme } from "@/lib/themeSweep";
import { Ribbon } from "./Ribbon";
import { Pookies, type SelectGame } from "./Pookies";

const sectionLinks = [
  { id: "about", label: "about.title" },
  { id: "preview", label: "nav.features" },
  { id: "play", label: "nav.games" },
  { id: "sticker-locker", label: "stickers.title" },
  { id: "glow", label: "nav.glow" },
  { id: "youtube", label: "nav.youtube" },
  { id: "themes", label: "themes.title" },
  { id: "widgets", label: "features.widgets.t" },
  { id: "updates", label: "nav.updates" },
  { id: "download", label: "nav.download" },
  { id: "faq", label: "nav.faq" },
];

const controlClass =
  "min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--card)] text-[color:var(--mauve)] transition-colors hover:bg-[color:var(--rose-soft)]";

// Keep the active phone screen and audio when jumping within the home page.
function useHomePath() {
  return useRouterState({ select: (state) => (state.location.pathname === "/" ? "" : "/") });
}

function NavigationLinks({
  compact = false,
  onNavigate,
}: {
  compact?: boolean;
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const { t, lang } = useI18n();
  const ar = lang === "ar";
  const home = useHomePath();
  const drop = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const outside = (event: Event) => {
      if (drop.current && !drop.current.contains(event.target as Node)) drop.current.open = false;
    };
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape" && drop.current?.open) {
        drop.current.open = false;
        drop.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", close);
    };
  }, []);
  const sections = sectionLinks.map((item) => (
    <a
      key={item.id}
      href={home + "#" + item.id}
      onClick={(e) => {
        if (drop.current) drop.current.open = false;
        onNavigate?.(e);
      }}
    >
      {item.id === "sticker-locker"
        ? ar
          ? "ملصقات"
          : "Stickers"
        : item.id === "themes"
          ? ar
            ? "الألوان"
            : "Themes"
          : item.id === "play"
            ? ar
              ? "جرّبي الإطلالات"
              : "Try an outfit"
            : item.id === "preview"
              ? ar
                ? "اكتشفي التطبيق"
                : "App preview"
              : t(item.label)}
    </a>
  ));
  const extra = (
    <>
      <a
        href={home + "#maryam"}
        onClick={(event) => {
          if (drop.current) drop.current.open = false;
          onNavigate?.(event);
        }}
      >
        {t("maryam.title")}
      </a>
      <Link
        to="/guides"
        onClick={(event) => {
          if (drop.current) drop.current.open = false;
          onNavigate?.(event);
        }}
      >
        {ar ? "أدلّة الفيديوهات" : "Arabic video guides"}
      </Link>
      {sections}
    </>
  );
  return (
    <>
      <a href={home + "#features"} onClick={onNavigate}>
        {t("nav.features")}
      </a>
      <a href={`/games/petal-lane/house?lang=${lang}`} onClick={onNavigate}>
        {ar ? "بيت مريم" : "Maryam’s House"}
      </a>
      <a href={home + "#calm"} onClick={onNavigate}>
        {t("nav.calm")}
      </a>
      <Link to="/vision-board" activeOptions={{ includeSearch: false }} onClick={onNavigate}>
        {ar ? "لوحة الأحلام" : "Vision Board"}
      </Link>
      <Link to="/games" activeOptions={{ includeSearch: false }} onClick={onNavigate}>
        {ar ? "الألعاب" : "Games"} <span aria-hidden="true">🎮</span>
      </Link>
      <Link to="/products" activeOptions={{ includeSearch: false }} onClick={onNavigate}>
        {t("nav.products")}
      </Link>
      {compact ? (
        extra
      ) : (
        <details ref={drop} className="ribbon-more">
          <summary>
            {ar ? "المزيد" : "More"}
            <ChevronDown size={14} aria-hidden />
          </summary>
          <div>{extra}</div>
        </details>
      )}
    </>
  );
}

function ThemeSwitch({
  dark,
  label,
  onClick,
  showLabel = false,
}: {
  dark: boolean;
  label: string;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  showLabel?: boolean;
}) {
  return (
    <button
      type="button"
      className="day-night"
      aria-label={label}
      aria-pressed={dark}
      onPointerEnter={prepareSweep}
      onFocus={prepareSweep}
      onClick={onClick}
    >
      <span className="sky-pair" dir="ltr" aria-hidden="true">
        <span className="sky-drops">
          <span />
          <span />
        </span>
        <Sun className="sky-sun" />
        <MoonStar className="sky-moon" />
      </span>
      {showLabel && label}
    </button>
  );
}

export function Header({ selectGame }: { selectGame?: SelectGame }) {
  const { t, lang, setLang } = useI18n();
  const home = useHomePath();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<"light" | "dark">("light");
  const navigatedFromMenu = useRef(false);
  const dark = themeMode === "dark";
  const otherLanguage = lang === "ar" ? "en" : "ar";

  useEffect(() => {
    const root = document.documentElement;
    setThemeMode(root.classList.contains("dark") ? "dark" : "light");
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const wideNavigation = window.matchMedia("(min-width: 64rem)");
    const closeWideMenu = () => {
      if (wideNavigation.matches) setOpen(false);
    };
    wideNavigation.addEventListener("change", closeWideMenu);
    return () => {
      window.removeEventListener("scroll", onScroll);
      wideNavigation.removeEventListener("change", closeWideMenu);
    };
  }, []);

  const toggleTheme = (event: MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const nextMode = root.classList.contains("dark") ? "light" : "dark";
    const pair = event.currentTarget.querySelector<HTMLElement>(".sky-pair")!;
    void sweepTheme(pair, nextMode, () => {
      root.dataset.themeMode = nextMode;
      root.classList.toggle("dark", nextMode === "dark");
      setThemeMode(nextMode);
      applyTheme(root.dataset.selectedTheme ?? null, nextMode === "dark");
      try {
        localStorage.setItem("gv-theme-mode", nextMode);
      } catch {
        // The switch still works in a session with disabled storage.
      }
    });
  };

  const toggleLanguage = () => setLang(otherLanguage);

  const closeForNavigation = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    navigatedFromMenu.current = event.currentTarget.getAttribute("aria-current") !== "page";
    setOpen(false);
  };

  return (
    <header className={scrolled ? "ribbon-header is-scrolled" : "ribbon-header"}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-2 focus:z-10 focus:rounded-full focus:bg-[color:var(--card)] focus:px-4 focus:py-2"
      >
        {t("nav.skip")}
      </a>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <div className="story-width">
          <div className="ribbon-bar">
            <Link to="/" className="signature" dir="ltr">
              <Ribbon />
              <bdi>Girly Vibes</bdi>
            </Link>
            <nav aria-label={t("nav.label")} className="ribbon-links">
              <NavigationLinks />
            </nav>
            <div className="ribbon-settings">
              <ThemeSwitch dark={dark} label={t("nav.darkMode")} onClick={toggleTheme} />
              <button
                type="button"
                className={`${controlClass} inline-flex px-2 text-sm font-semibold`}
                onClick={toggleLanguage}
                aria-label={t("nav.switchLanguage")}
              >
                <Globe aria-hidden="true" className="hidden size-4 sm:block" />
                <span lang={otherLanguage}>{otherLanguage === "en" ? "EN" : "العربية"}</span>
              </button>

              <Pookies select={selectGame} />
              <a href={home + "#download"} className="app-status">
                {t("nav.download")}
              </a>
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  className={`${controlClass} inline-flex lg:hidden`}
                  aria-label={t("nav.openMenu")}
                >
                  <Menu aria-hidden="true" className="size-5" />
                </button>
              </Dialog.Trigger>
            </div>
          </div>
        </div>

        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[1000] bg-[color:var(--background)]/95 backdrop-blur-xl" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-0 z-[1001] overflow-y-auto overscroll-contain p-4 text-[color:var(--mauve)] sm:p-8"
            onCloseAutoFocus={(event) => {
              if (navigatedFromMenu.current) {
                event.preventDefault();
                navigatedFromMenu.current = false;
              }
            }}
          >
            <div className="mx-auto max-w-lg rounded-3xl border border-[color:var(--border)] bg-[color:var(--card)] p-4 shadow-card sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <Dialog.Title className="text-xl font-semibold">{t("nav.menu")}</Dialog.Title>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    className={`${controlClass} inline-flex`}
                    aria-label={t("nav.closeMenu")}
                  >
                    <X aria-hidden="true" className="size-5" />
                  </button>
                </Dialog.Close>
              </div>
              <nav aria-label={t("nav.label")} className="drawer-links mt-4 grid gap-1">
                <NavigationLinks compact onNavigate={closeForNavigation} />
              </nav>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-[color:var(--border)] pt-4">
                <ThemeSwitch
                  dark={dark}
                  label={t("nav.darkMode")}
                  onClick={toggleTheme}
                  showLabel
                />
                <button
                  type="button"
                  className={`${controlClass} inline-flex px-3 text-sm font-semibold`}
                  onClick={toggleLanguage}
                  aria-label={t("nav.switchLanguage")}
                >
                  <Globe aria-hidden="true" className="size-4" />
                  <span lang={otherLanguage}>{otherLanguage === "en" ? "English" : "العربية"}</span>
                </button>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </header>
  );
}
