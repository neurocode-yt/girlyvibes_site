import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { Ribbon } from "./Ribbon";
import { Section, Blob, HeartIcon } from "./Decor";

// Set these to the real store URLs once the app is published —
// the buttons below automatically become clickable links.
const GOOGLE_PLAY_URL = "";
const APP_STORE_URL = "";
const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@girlyvibes0";

export function DownloadCTA() {
  const { t } = useI18n();
  return (
    <Section id="download">
      <div className="relative rounded-[40px] overflow-hidden p-6 sm:p-10 md:p-16 text-center border border-[color:var(--border)] bg-[color:var(--rose-soft)] text-[color:var(--mauve)]">
        <Blob className="w-[400px] h-[400px] -top-32 -left-20" color="rgba(255,255,255,0.25)" />
        <Blob className="w-[400px] h-[400px] -bottom-32 -right-20" color="rgba(255,255,255,0.2)" />

        <motion.div
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", delay: 0.1 }}
          className="relative inline-flex w-16 h-16 items-center justify-center rounded-3xl bg-[color:var(--card)] text-[color:var(--rose-deep)]"
        >
          <HeartIcon className="w-8 h-8" />
        </motion.div>

        <h2 className="relative mt-6 text-3xl md:text-5xl font-semibold text-balance max-w-2xl mx-auto">
          {t("download.title")}
        </h2>
        <p className="relative mt-4 max-w-md mx-auto">{t("download.lead")}</p>

        <div className="relative mt-8 mx-auto grid max-w-md gap-3 sm:grid-cols-2">
          <StoreAvailability
            url={GOOGLE_PLAY_URL}
            store="Google Play"
            status={t("download.android")}
          />
          <StoreAvailability url={APP_STORE_URL} store="App Store" status={t("download.ios")} />
        </div>
      </div>
    </Section>
  );
}

function StoreAvailability({ url, store, status }: { url: string; store: string; status: string }) {
  const baseClass =
    "rounded-2xl border border-[color:var(--border)] bg-[color:var(--card)] px-5 py-4 text-start";

  if (url) {
    return (
      <a
        href={url}
        className={`${baseClass} font-semibold hover:border-[color:var(--rose-deep)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--rose-deep)]`}
      >
        {store}
      </a>
    );
  }

  return (
    <p className={baseClass}>
      <bdi className="block font-semibold">{store}</bdi>
      <span className="mt-1 block text-sm">{status}</span>
    </p>
  );
}

export function Footer() {
  const { t, lang, setLang } = useI18n();
  return (
    <footer className="px-5 md:px-8 pb-10">
      <div className="max-w-7xl mx-auto rounded-[32px] bg-card border border-[color:var(--border)] p-8 md:p-12">
        <div className="grid md:grid-cols-[1.4fr_1fr_1fr] gap-8">
          <div>
            <Link to="/" className="signature" dir="ltr">
              <Ribbon />
              <bdi>Girly Vibes</bdi>
            </Link>
            <p className="mt-3 text-sm text-[color:var(--mauve)]/70 max-w-xs">
              {t("footer.tagline")}
            </p>
            <button
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="mt-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[color:var(--rose-soft)]/50 text-xs text-[color:var(--rose-deep)]"
            >
              🌐 {lang === "ar" ? "English" : "العربية"}
            </button>
          </div>
          <div className="text-sm">
            <p className="text-xs font-semibold text-[color:var(--mauve)] mb-3">
              {t("footer.links")}
            </p>
            <ul className="space-y-2 text-[color:var(--mauve)]/80">
              <li>
                <a href="/#features">{t("nav.features")}</a>
              </li>
              <li>
                <a href="/#calm">{t("nav.calm")}</a>
              </li>
              <li>
                <a href="/#glow">{t("nav.glow")}</a>
              </li>
              <li>
                <a href="/#faq">{t("nav.faq")}</a>
              </li>
              <li>
                <Link to="/guides" className="font-semibold underline-offset-4 hover:underline">
                  {lang === "ar" ? "أدلّة فيديوهات جيرلي فايبس" : "Arabic video guides"}
                </Link>
              </li>
              <li>
                <Link
                  to="/products"
                  activeOptions={{ exact: true, includeSearch: false }}
                  className="font-semibold underline-offset-4 hover:underline aria-[current=page]:underline"
                >
                  {t("nav.products")}
                </Link>
              </li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="text-xs font-semibold text-[color:var(--mauve)] mb-3">
              {t("footer.connect")}
            </p>
            <ul className="space-y-2 text-[color:var(--mauve)]/80">
              <li>
                <a
                  href={YOUTUBE_CHANNEL_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[color:var(--rose-deep)] transition"
                >
                  YouTube
                </a>
              </li>
              <li className="opacity-60 cursor-default">
                Instagram — {lang === "ar" ? "قريبًا" : "soon"} 🎀
              </li>
              <li className="opacity-60 cursor-default">
                TikTok — {lang === "ar" ? "قريبًا" : "soon"} 🎀
              </li>
              <li>
                <a
                  href="mailto:hello@girly-vibes.com"
                  className="hover:text-[color:var(--rose-deep)] transition"
                >
                  {t("footer.contact")}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-[color:var(--border)] flex flex-wrap items-center justify-between gap-3 text-xs text-[color:var(--mauve)]/60">
          <p>{t("footer.rights")} 🩷</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <Link
              to="/privacy"
              className="inline-flex items-center rounded-full border border-[color:var(--border)] bg-[color:var(--rose-soft)]/60 px-3 py-1 text-[color:var(--rose-deep)] transition hover:bg-[color:var(--rose-soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--rose-deep)]"
            >
              {lang === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}
            </Link>
            <Link
              to="/delete-account"
              className="inline-flex items-center rounded-full border border-[color:var(--border)] bg-[color:var(--rose-soft)]/60 px-3 py-1 text-[color:var(--rose-deep)] transition hover:bg-[color:var(--rose-soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--rose-deep)]"
            >
              {lang === "ar" ? "حذف الحساب" : "Delete Account"}
            </Link>
            <Link to="/terms" className="hover:text-[color:var(--rose-deep)] transition">
              {t("footer.terms")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
