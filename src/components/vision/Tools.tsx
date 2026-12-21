import {
  Image as PhotoIcon,
  Type,
  Sticker as StickerIcon,
  Palette,
  Upload,
  Plus,
  RefreshCw,
  LayoutTemplate,
} from "lucide-react";
import { useRef } from "react";
import {
  fitFormat,
  photos,
  stickers,
  starter,
  type Board,
  type Content,
  type Format,
  type Frame,
  type Piece,
  type Words,
} from "./model";
import { drawSticker, sheet } from "./paint";

export type Tab = "photos" | "text" | "stickers" | "paper";
type Props = {
  ar: boolean;
  tab: Tab;
  setTab: (tab: Tab) => void;
  board: Board;
  piece?: Piece;
  change: (p: Piece) => void;
  add: (content: Content, width: number, height: number) => void;
  commit: (board: Board) => void;
  upload: (files: File[], replace?: boolean) => void;
  busy: boolean;
};
export function Tools({ ar, tab, setTab, board, piece, change, add, commit, upload, busy }: Props) {
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  const input = useRef<HTMLInputElement>(null);
  const replace = useRef(false);
  const tabs = [
    ["photos", PhotoIcon, t("Photos", "صور")],
    ["text", Type, t("Text", "نص")],
    ["stickers", StickerIcon, t("Stickers", "ملصقات")],
    ["paper", Palette, t("Board", "اللوحة")],
  ] as const;
  const content = piece?.content;
  const words = content?.kind === "text" ? content : undefined;
  function edit(update: Partial<Words>) {
    if (piece && words) change({ ...piece, content: { ...words, ...update } });
  }
  function swatches(label: string, colors: string[], value: string, choose: (c: string) => void) {
    return (
      <div className="vb-field">
        <strong>{label}</strong>
        <div className="vb-colors">
          {colors.map((color) => (
            <button
              key={color}
              aria-label={color || t("Transparent", "شفاف")}
              style={{ backgroundColor: color }}
              aria-pressed={color === value}
              onClick={() => choose(color)}
            >
              {!color && "∅"}
            </button>
          ))}
          <input
            type="color"
            aria-label={label}
            value={value || "#ffffff"}
            onChange={(e) => choose(e.target.value)}
          />
        </div>
      </div>
    );
  }
  const papers = ["#ffebec", "#fffaf0", "#e6efdc", "#e2effb", "#ede6ff", "#ffffff"];
  function pick(replacing: boolean) {
    replace.current = replacing;
    input.current!.multiple = !replacing;
    input.current!.click();
  }
  return (
    <aside className="vb-panel">
      <div className="vb-tabs">
        {tabs.map(([key, Icon, label]) => (
          <button key={key} onClick={() => setTab(key)} aria-pressed={tab === key}>
            <Icon size={21} />
            {label}
          </button>
        ))}
      </div>
      <input
        hidden
        ref={input}
        type="file"
        accept="image/jpeg,image/webp,image/png,image/avif,image/gif"
        onChange={(e) => {
          upload(Array.from(e.target.files ?? []), replace.current);
          e.target.value = "";
        }}
      />
      <div className="vb-options" key={tab + (piece?.id ?? "")}>
        {tab === "photos" && (
          <>
            <button className="vb-upload" disabled={busy} onClick={() => pick(false)}>
              <Upload size={20} />
              {busy ? t("Adding…", "جارٍ الإضافة…") : t("Upload photos", "ارفعي صوركِ")}
            </button>
            {piece && content?.kind === "photo" && (
              <>
                <button className="vb-btn" disabled={busy} onClick={() => pick(true)}>
                  <RefreshCw size={16} />
                  {t("Replace photo", "تبديل الصورة")}
                </button>
                <div className="vb-field">
                  <strong>{t("Frame", "الإطار")}</strong>
                  <div className="vb-choices">
                    {(["plain", "print", "tape", "round"] as Frame[]).map((frame, i) => (
                      <button
                        key={frame}
                        aria-pressed={content.frame === frame}
                        onClick={() => change({ ...piece, content: { ...content, frame } })}
                      >
                        {
                          (ar
                            ? ["بدون", "فوري", "شريط", "ناعم"]
                            : ["None", "Print", "Tape", "Soft"])[i]
                        }
                      </button>
                    ))}
                  </div>
                </div>
                <details className="vb-adjust">
                  <summary>{t("Crop & filters", "القص والفلاتر")}</summary>
                  <div className="vb-field">
                    {(["zoom", "panX", "panY"] as const).map((key, i) => (
                      <label key={key}>
                        {[t("Zoom", "تكبير"), t("Horizontal", "أفقي"), t("Vertical", "رأسي")][i]}
                        <input
                          type="range"
                          dir="ltr"
                          min={i ? 0 : 1}
                          max={i ? 100 : 4}
                          step={i ? 1 : 0.05}
                          value={content[key] ?? (i ? 50 : 1)}
                          onChange={(e) =>
                            change({
                              ...piece,
                              content: { ...content, [key]: e.target.valueAsNumber },
                            })
                          }
                        />
                      </label>
                    ))}
                    <div className="vb-choices">
                      {(["original", "mono", "warm", "dream"] as const).map((effect, i) => (
                        <button
                          key={effect}
                          aria-pressed={(content.effect ?? "original") === effect}
                          onClick={() => change({ ...piece, content: { ...content, effect } })}
                        >
                          {
                            (ar
                              ? ["أصلي", "رمادي", "دافئ", "حالم"]
                              : ["None", "B&W", "Warm", "Soft"])[i]
                          }
                        </button>
                      ))}
                    </div>
                    <button
                      className="vb-btn"
                      onClick={() =>
                        change({
                          ...piece,
                          content: { ...content, zoom: 1, panX: 50, panY: 50, effect: "original" },
                        })
                      }
                    >
                      {t("Reset crop & filters", "إلغاء القص والفلاتر")}
                    </button>
                  </div>
                </details>
              </>
            )}
            <strong>{t("Inspiration", "صور للإلهام")}</strong>
            <div className="vb-photos">
              {photos.map((name, index) => (
                <button
                  key={index}
                  aria-label={t("Add ", "أضيفي ") + name[ar ? 1 : 0]}
                  style={{
                    backgroundImage: "url(" + sheet + ")",
                    backgroundPosition: (index % 3) * 50 + "% " + Math.floor(index / 3) * 50 + "%",
                  }}
                  onClick={() => add({ kind: "photo", source: index, frame: "print" }, 350, 375)}
                >
                  <Plus size={19} />
                </button>
              ))}
            </div>
            <small>
              {t(
                "Drop or paste images here. Your photos stay in this browser.",
                "اسحبي الصور أو الصقيها هنا. تبقى صوركِ في هذا المتصفح.",
              )}
            </small>
          </>
        )}
        {tab === "stickers" && (
          <>
            <strong>{t("Add a sticker", "أضيفي ملصقًا")}</strong>
            <div className="vb-stickers">
              {stickers.map((art, i) => (
                <button
                  key={art}
                  aria-label={
                    t("Add sticker ", "أضيفي ملصقًا ") +
                    (ar && i < 4 ? ["فيونكة", "زهرة", "قلب", "نجوم"][i] : art)
                  }
                  onClick={() => add({ kind: "sticker", art }, 165, art === "bow" ? 130 : 165)}
                >
                  <canvas
                    width={140}
                    height={140}
                    ref={(c) => {
                      if (c) {
                        c.getContext("2d")!.clearRect(0, 0, 140, 140);
                        drawSticker(c.getContext("2d")!, { kind: "sticker", art }, 140, 140);
                      }
                    }}
                  />
                </button>
              ))}
            </div>
          </>
        )}
        {tab === "text" && (
          <>
            <button
              className="vb-btn vb-primary"
              onClick={() =>
                add(
                  {
                    kind: "text",
                    value: t("Your words", "اكتبي هنا"),
                    font: "script",
                    color: "#74334e",
                    paper: "#fffaf0",
                  },
                  400,
                  150,
                )
              }
            >
              <Plus size={18} />
              {t("Add text", "أضيفي نصًا")}
            </button>
            {words ? (
              <>
                <textarea
                  key={piece!.id}
                  aria-label={t("Edit text", "تعديل النص")}
                  dir="auto"
                  rows={3}
                  maxLength={500}
                  value={words.value}
                  onChange={(e) => edit({ value: e.target.value })}
                />
                <div className="vb-choices">
                  {(["script", "classic", "simple"] as const).map((font, i) => (
                    <button
                      key={font}
                      aria-pressed={words.font === font}
                      style={{
                        fontFamily: [
                          ar ? "Ruqaa" : "Signature",
                          ar ? "Tajawal" : "Playfair",
                          "inherit",
                        ][i],
                        fontSize: i === 0 ? 18 : 14,
                      }}
                      onClick={() => edit({ font })}
                    >
                      {(ar ? ["رقعة", "كلاسيكي", "بسيط"] : ["Script", "Classic", "Simple"])[i]}
                    </button>
                  ))}
                </div>
                {swatches(
                  t("Text color", "لون النص"),
                  ["#51293c", "#943051", "#216456", "#28476d", "#222222", "#ffffff"],
                  words.color,
                  (color) => edit({ color }),
                )}
                {swatches(
                  t("Note color", "لون الورقة"),
                  ["", ...papers.slice(0, 5)],
                  words.paper,
                  (paper) => edit({ paper }),
                )}
              </>
            ) : (
              <small>
                {t(
                  "Select a note to edit its words, font and colors. Use a new line to split long sentences.",
                  "اختاري ملاحظة لتعديل النص والخط والألوان. قسّمي الجمل الطويلة على عدة أسطر.",
                )}
              </small>
            )}
          </>
        )}
        {tab === "paper" && (
          <>
            <strong>{t("Canvas size", "مقاس اللوحة")}</strong>
            <div className="vb-choices">
              {(["landscape", "square", "portrait", "phone", "desktop"] as Format[]).map(
                (format, i) => (
                  <button
                    key={format}
                    aria-pressed={board.format === format}
                    onClick={() => commit(fitFormat(board, format))}
                  >
                    {
                      (ar
                        ? ["أفقي", "مربع", "رأسي", "جوال", "حاسوب"]
                        : ["Wide", "Square", "Tall", "Phone", "PC"])[i]
                    }
                  </button>
                ),
              )}
            </div>
            {swatches(t("Background", "الخلفية"), papers, board.background, (background) =>
              commit({ ...board, background }),
            )}
            <label>
              <input
                type="checkbox"
                checked={board.grid}
                onChange={() => commit({ ...board, grid: !board.grid })}
              />{" "}
              {t("Grid paper", "ورق مربعات")}
            </label>
            <button className="vb-btn" onClick={() => commit(starter(ar))}>
              <LayoutTemplate size={17} />
              {t("Restore starter layout", "استعادة النموذج")}
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
