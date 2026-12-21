import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Check,
  Command,
  Type,
  Image,
  Pencil,
  Palette,
  Layers,
  Sticker,
  Upload,
  Lock,
  Scan,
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
import { Commands, type BoardCommand } from "./Commands";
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
  const [commands, setCommands] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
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
  function pick(replace: boolean) {
    const input = fileInput.current!;
    input.multiple = !replace;
    input.click();
  }
  function addText() {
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
    );
    requestAnimationFrame(() =>
      document.querySelector<HTMLTextAreaElement>(".vb-options textarea")?.select(),
    );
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
  const items: BoardCommand[] = [
    { label: t("Add text", "أضيفي نصًا"), icon: Type, shortcut: "T", run: addText },
    {
      label: t("Upload photos", "ارفعي صوركِ"),
      icon: Upload,
      shortcut: "U",
      run: () => pick(false),
    },
    {
      label: t("Browse photos", "تصفحي الصور"),
      icon: Image,
      shortcut: "P",
      run: () => setTab("photos"),
    },
    {
      label: t("Add stickers", "أضيفي ملصقات"),
      icon: Sticker,
      shortcut: "S",
      run: () => setTab("stickers"),
    },
    {
      label: tab === "draw" ? t("Finish drawing", "إنهاء الرسم") : t("Draw", "رسم"),
      icon: Pencil,
      shortcut: "D",
      run: () => {
        select();
        setTab(tab === "draw" ? "layers" : "draw");
      },
    },
    {
      label: t("Board size and background", "مقاس اللوحة والخلفية"),
      icon: Palette,
      shortcut: "B",
      run: () => setTab("paper"),
    },
    {
      label: t("Manage layers", "إدارة الطبقات"),
      icon: Layers,
      shortcut: "L",
      run: () => setTab("layers"),
    },
    {
      label: t("My boards and templates", "لوحاتي والقوالب"),
      icon: LayoutTemplate,
      run: () => setLibrary(true),
      disabled: status === "saving",
    },
    {
      label: t("Download or print", "تنزيل أو طباعة"),
      icon: Download,
      run: () => setExporting(true),
      disabled: ready !== "ready",
    },
    {
      label: t("Undo", "تراجع"),
      icon: Undo2,
      shortcut: "Ctrl+Z",
      run: () => commit("undo"),
      disabled: !history?.past.length,
    },
    {
      label: t("Redo", "إعادة"),
      icon: Redo2,
      shortcut: "Ctrl+Shift+Z",
      run: () => commit("redo"),
      disabled: !history?.future.length,
    },
  ];
  if (piece)
    items.unshift(
      { label: t("Duplicate", "نسخ"), icon: Copy, shortcut: "Ctrl+D", run: duplicate },
      {
        label: t("Center item", "توسيط العنصر"),
        icon: Scan,
        shortcut: "C",
        run: () => change({ ...piece, x: w / 2, y: h / 2 }),
      },
      {
        label: t("Bring forward", "للأمام"),
        icon: ArrowUpToLine,
        shortcut: "]",
        disabled: piece === board.pieces.at(-1),
        run: () => arrange(1),
      },
      {
        label: t("Send backward", "للخلف"),
        icon: ArrowDownToLine,
        shortcut: "[",
        disabled: piece === board.pieces[0],
        run: () => arrange(-1),
      },
      {
        label: t("Rotate right", "دوران لليمين"),
        icon: RotateCw,
        shortcut: "R",
        run: () => change({ ...piece, angle: piece.angle + 15 }),
      },
      {
        label: t("Lock layer", "قفل الطبقة"),
        icon: Lock,
        run: () => {
          change({ ...piece, locked: true });
          select();
          setTab("layers");
        },
      },
      { label: t("Delete", "حذف"), icon: Trash2, shortcut: "Delete", run: remove },
    );
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.altKey ||
        commands ||
        status === "loading" ||
        document.querySelector("[role=dialog]") ||
        library ||
        exporting ||
        busy ||
        (e.target instanceof HTMLElement && e.target.isContentEditable) ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (e.key === "Escape") {
        select();
        if (tab === "draw") setTab("layers");
      }
      const mod = e.ctrlKey || e.metaKey;
      if ((mod && e.code === "KeyK" && !e.shiftKey) || (!mod && e.key === "/")) {
        e.preventDefault();
        setCommands(true);
        return;
      }
      if (!mod && e.shiftKey) return;
      const key = e.code.startsWith("Key") ? e.code.slice(3) : e.key;
      const shortcut = mod
        ? key === "Y"
          ? "Ctrl+Shift+Z"
          : (e.shiftKey ? "Ctrl+Shift+" : "Ctrl+") + key
        : key;
      const command = items.find((item) => item.shortcut === shortcut);
      if (command) {
        e.preventDefault();
        if (!command.disabled && !e.repeat) command.run();
      }
    }
    function paste(e: ClipboardEvent) {
      if (!commands && !library && !exporting && e.clipboardData?.files.length) {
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
        <input
          hidden
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/webp,image/png,image/avif,image/gif"
          onChange={(e) => {
            void upload(Array.from(e.target.files ?? []), !e.target.multiple);
            e.target.value = "";
          }}
        />
        {commands && <Commands ar={ar} items={items} close={() => setCommands(false)} />}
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
              className="vb-btn vb-launch"
              aria-haspopup="dialog"
              aria-keyshortcuts="Control+k Meta+k /"
              aria-label={t("Commands", "الأوامر")}
              title={t("Commands (Ctrl / ⌘ + K)", "الأوامر (Ctrl / ⌘ + K)")}
              onClick={() => setCommands(true)}
            >
              <Command size={17} />
              <span>{t("Commands", "الأوامر")}</span>
              <kbd dir="ltr">/</kbd>
            </button>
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
              pick,
              addText,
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
