import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Check,
  Copy,
  Download,
  LayoutTemplate,
  Minus,
  MousePointer2,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  Sparkles,
  Trash2,
  Undo2,
  X,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  formats,
  historyStep,
  initial,
  move,
  resize,
  starter,
  type Board,
  type Piece,
  type Content,
  type History,
} from "./model";
import { importPhoto, useDraft } from "./local";
import { Export } from "./Export";
import { Library } from "./Library";
import { Stage } from "./Stage";
import { Tools, type Tab } from "./Tools";

function Action({
  icon: Icon,
  label,
  run,
  disabled = false,
}: {
  icon: LucideIcon;
  label: string;
  run: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      className="vb-action"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={run}
    >
      <Icon size={18} />
    </button>
  );
}

export function Editor() {
  const ar = useI18n().lang === "ar";
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  const [history, setHistory] = useState<History>();
  const restore = useCallback((saved?: Board) => {
    if (saved) setHistory(initial(saved));
  }, []);
  const status = useDraft(history?.current ?? null, restore);
  const example = useMemo(() => starter(ar), [ar]);
  const board = history?.current ?? example;
  const [w, h] = formats[board.format];
  const [active, setActive] = useState<string>();
  const piece = board.pieces.find((p) => p.id === active && !p.locked);
  const [tab, setTab] = useState<Tab>("photos");
  const [pen, setPen] = useState({ color: "#d6356a", size: 8 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState<"ready" | "loading" | "error">("loading");
  const [exporting, setExporting] = useState(false);
  const [library, setLibrary] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  function select(p?: Piece) {
    setActive(p?.id);
    if (p)
      setTab(
        p.content.kind === "photo"
          ? "photos"
          : p.content.kind === "text"
            ? "text"
            : p.content.kind === "sketch"
              ? "layers"
              : "stickers",
      );
  }
  const lastEdit = useRef({ key: "", time: 0 });
  function commit(action: Board | "undo" | "redo", key = "") {
    const time = Date.now();
    const merge = key && lastEdit.current.key === key && time - lastEdit.current.time < 700;
    lastEdit.current = { key, time };
    setHistory((prev) =>
      merge && prev && typeof action === "object"
        ? { ...prev, current: action }
        : historyStep(prev ?? initial(example), action),
    );
  }
  function change(next: Piece) {
    const field = document.activeElement;
    const group =
      field instanceof HTMLTextAreaElement || field instanceof HTMLInputElement
        ? next.id + (field.getAttribute("aria-label") ?? field.parentElement?.textContent)
        : "";
    commit({ ...board, pieces: board.pieces.map((p) => (p.id === next.id ? next : p)) }, group);
  }
  function remove() {
    commit({ ...board, pieces: board.pieces.filter((p) => p.id !== active) });
    select();
  }
  function arrange(offset: number) {
    if (!piece) return;
    const pieces = board.pieces.filter((p) => p !== piece);
    pieces.splice(board.pieces.indexOf(piece) + offset, 0, piece);
    commit({ ...board, pieces });
  }
  function insert(pieces: Piece[]) {
    commit({ ...board, pieces: [...board.pieces, ...pieces] });
    select(pieces[pieces.length - 1]);
  }
  function add(content: Content, width: number, height: number) {
    const offset = ((board.pieces.length % 5) - 2) * 14;
    insert([
      {
        id: crypto.randomUUID(),
        x: w / 2 + offset,
        y: h / 2 + offset,
        width,
        height,
        angle: 0,
        content,
      },
    ]);
  }
  function duplicate() {
    if (piece)
      insert([
        { ...move(piece, piece.x + 36, piece.y + 36, board.format), id: crypto.randomUUID() },
      ]);
  }
  async function upload(files: File[], replace = false) {
    if (!files.length || busy || status === "loading") return;
    setBusy(true);
    setError("");
    const pieces: Piece[] = [];
    for (const file of files) {
      try {
        const { source, width, height } = await importPhoto(file);
        if (replace && piece?.content.kind === "photo") {
          change({ ...piece, content: { ...piece.content, source, zoom: 1, panX: 50, panY: 50 } });
          break;
        }
        const offset = (pieces.length % 7) * 36;
        pieces.push({
          id: crypto.randomUUID(),
          x: w * 0.4 + offset,
          y: h * 0.4 + offset,
          width,
          height,
          angle: 0,
          content: { kind: "photo", source, frame: "plain" },
        });
      } catch {
        setError(
          t(
            "Some photos couldn’t open. Try JPG, PNG or WebP.",
            "تعذر فتح بعض الصور. جرّبي JPG أو PNG أو WebP.",
          ),
        );
      }
    }
    if (pieces.length) insert(pieces);
    setBusy(false);
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        library ||
        exporting ||
        busy ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (e.key === "Escape") {
        select();
        if (tab === "draw") setTab("layers");
      }
      if (piece && !e.defaultPrevented && e.key === "Delete") {
        e.preventDefault();
        remove();
      }
      if (e.metaKey || e.ctrlKey) {
        const key = e.key.toLowerCase();
        if (key === "z" || key === "y") {
          e.preventDefault();
          commit(e.shiftKey || key === "y" ? "redo" : "undo");
        }
        if (key === "d" && piece) {
          e.preventDefault();
          duplicate();
        }
      }
    }
    function paste(e: ClipboardEvent) {
      if (!library && !exporting && e.clipboardData?.files.length) {
        e.preventDefault();
        void upload([...e.clipboardData.files]);
      }
    }
    window.addEventListener("keydown", shortcut);
    window.addEventListener("paste", paste);
    return () => {
      window.removeEventListener("keydown", shortcut);
      window.removeEventListener("paste", paste);
    };
  });
  const saved = {
    loading: t("Opening…", "جارٍ الفتح…"),
    saving: t("Saving…", "جارٍ الحفظ…"),
    saved: history
      ? t("Saved in this browser", "محفوظة في هذا المتصفح")
      : t("Autosaves in this browser", "حفظ تلقائي في هذا المتصفح"),
    unavailable: t("Can’t save here. Download a copy.", "تعذّر الحفظ. نزّلي نسخة."),
  };
  return (
    <main
      className="vb"
      id="main-content"
      tabIndex={-1}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        void upload([...e.dataTransfer.files]);
      }}
    >
      <div className="vb-shell" inert={busy || status === "loading"}>
        <div className="vb-top">
          <div>
            <h1>
              {t("Vision Board", "لوحة الأحلام")} <Sparkles size={25} />
            </h1>
            <small role="status">
              {status === "saved" && <Check size={15} />} {board.name && <bdi>{board.name} · </bdi>}
              {saved[status]}
            </small>
          </div>
          <div className="vb-actions">
            <Action
              icon={Undo2}
              label={t("Undo", "تراجع")}
              run={() => commit("undo")}
              disabled={!history?.past.length}
            />
            <Action
              icon={Redo2}
              label={t("Redo", "إعادة")}
              run={() => commit("redo")}
              disabled={!history?.future.length}
            />
            <button
              className="vb-btn"
              disabled={status === "saving"}
              onClick={() => setLibrary(true)}
            >
              <LayoutTemplate size={17} />
              {t("My boards", "لوحاتي")}
              <span className="vb-and">{t("& templates", "والقوالب")}</span>
            </button>
            <button
              className="vb-btn vb-primary"
              disabled={ready !== "ready"}
              onClick={() => setExporting(true)}
            >
              <Download size={17} />
              {t("Download", "تنزيل")}
            </button>
          </div>
        </div>
        {(error || ready === "error") && (
          <p role="alert">
            {error ||
              t("Couldn’t load the board. Please reload.", "تعذّر فتح اللوحة. أعيدي تحميل الصفحة.")}
            <button onClick={() => setError("")}>
              <X size={18} />
            </button>
          </p>
        )}
        {exporting && canvas.current && (
          <Export
            ar={ar}
            name={board.name}
            canvas={canvas.current}
            close={() => setExporting(false)}
          />
        )}
        {library && (
          <Library
            board={board}
            ar={ar}
            available={status === "saved"}
            close={() => setLibrary(false)}
            open={(next) => {
              setLibrary(false);
              select();
              setTab("photos");
              setError("");
              if (!next) {
                setHistory(undefined);
                return;
              }
              if (next.id === board.id) {
                commit(next);
                return;
              }
              setHistory(initial(next));
            }}
          />
        )}
        <div className="vb-work">
          <Tools
            pen={pen}
            setPen={setPen}
            showLibrary={() => setLibrary(true)}
            selectLayer={(p) => setActive(p.id)}
            {...{
              ar,
              tab,
              setTab: (key: Tab) => {
                if (key === "draw") select();
                setTab(key);
              },
              board,
              piece,
              change,
              add,
              upload,
              busy,
            }}
            commit={(b) => {
              commit({ ...b, id: board.id, name: board.name });
              select();
            }}
          />
          <section className="vb-desk">
            <Stage
              pen={tab === "draw" ? pen : undefined}
              finish={(stroke) => commit({ ...board, pieces: [...board.pieces, stroke] })}
              {...{ board, canvas, ar, active, select, change, remove }}
              onReady={setReady}
            />
            <div className="vb-strip">
              {tab === "draw" ? (
                <button className="vb-btn" onClick={() => setTab("layers")}>
                  {t("Finish drawing", "إنهاء الرسم")}
                </button>
              ) : piece ? (
                <div className="vb-actions">
                  <Action
                    icon={Minus}
                    label={t("Smaller", "تصغير")}
                    run={() => change(resize(piece, 0.9))}
                  />
                  <Action
                    icon={Plus}
                    label={t("Larger", "تكبير")}
                    run={() => change(resize(piece, 1.1))}
                  />
                  <Action
                    icon={RotateCcw}
                    label={t("Rotate left", "دوران لليسار")}
                    run={() => change({ ...piece, angle: piece.angle - 15 })}
                  />
                  <Action
                    icon={RotateCw}
                    label={t("Rotate right", "دوران لليمين")}
                    run={() => change({ ...piece, angle: piece.angle + 15 })}
                  />
                  <Action
                    icon={ArrowDownToLine}
                    label={t("Send backward", "للخلف")}
                    disabled={board.pieces[0] === piece}
                    run={() => arrange(-1)}
                  />
                  <Action
                    icon={ArrowUpToLine}
                    label={t("Bring forward", "للأمام")}
                    disabled={board.pieces.at(-1) === piece}
                    run={() => arrange(1)}
                  />
                  <Action icon={Copy} label={t("Duplicate", "نسخ")} run={duplicate} />
                  <Action icon={Trash2} label={t("Delete", "حذف")} run={remove} />
                  <Action icon={X} label={t("Deselect", "إلغاء التحديد")} run={() => select()} />
                </div>
              ) : (
                <small>
                  <MousePointer2 size={16} />
                  {board.pieces.length
                    ? t(
                        "Select an item to edit it. Drag to move.",
                        "اختاري عنصرًا لتعديله واسحبيه لتحريكه.",
                      )
                    : t(
                        "Add a photo, text or a sticker to begin.",
                        "أضيفي صورة أو نصًا أو ملصقًا للبدء.",
                      )}
                </small>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
