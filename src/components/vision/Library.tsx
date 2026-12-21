import { useEffect, useMemo, useRef, useState } from "react";
import { X, Plus, Trash2, Copy, FolderOpen } from "lucide-react";
import type { Board } from "./model";
import { listProjects, openProject, deleteProject, prepare } from "./local";
import { paint } from "./paint";
import { templates } from "./templates";

function Thumbnail({ board }: { board: Board }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const images = new Map<string, HTMLImageElement>();
    prepare(board, images)
      .then(() => {
        if (ref.current) paint(ref.current, board, images, 0.4);
      })
      .catch(() => {});
  }, [board]);
  return (
    <span>
      <canvas ref={ref} />
      {!board.pieces.length && <Plus />}
    </span>
  );
}

export function Library({
  board,
  ar,
  close,
  open,
  available,
}: {
  board: Board;
  ar: boolean;
  close: () => void;
  open: (board?: Board) => void;
  available: boolean;
}) {
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  const designs = useMemo(() => templates(ar), [ar]);
  const [entries, setEntries] = useState<Awaited<ReturnType<typeof listProjects>>>([]);
  const [name, setName] = useState(board.name ?? t("My vision board", "لوحة أحلامي"));
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const current = board.id ?? "draft";
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    listProjects()
      .then(setEntries)
      .catch(() => setFailed(true));
    return () => dialog.close();
  }, []);
  async function load(id: string) {
    try {
      const project = await openProject(id);
      if (!project) throw new Error();
      open(project);
    } catch {
      setFailed(true);
    }
  }
  async function remove(id: string) {
    if (
      !confirm(
        t(
          "Permanently delete this board from this browser?",
          "هل تريدين حذف اللوحة نهائيًا من هذا المتصفح؟",
        ),
      )
    )
      return;
    try {
      await deleteProject(id);
      if (current === id) open();
      else setEntries((rows) => rows.filter((row) => row.id !== id));
    } catch {
      setFailed(true);
    }
  }
  return (
    <dialog className="vb-library" ref={ref} onCancel={close} aria-labelledby="vb-my">
      <div className="vb-row">
        <h2 id="vb-my">{t("My boards", "لوحاتي")}</h2>
        <button className="vb-action" onClick={close} aria-label={t("Close", "إغلاق")}>
          <X size={20} />
        </button>
      </div>
      {(!available || failed) && (
        <p role="alert">
          {t(
            "Browser storage unavailable. Download your current work before starting over.",
            "التخزين غير متاح. نزّلي اللوحة قبل بدء لوحة جديدة.",
          )}
        </p>
      )}
      <form
        className="vb-row"
        onSubmit={(e) => {
          e.preventDefault();
          open({ ...board, name: name.trim() });
        }}
      >
        <input
          type="text"
          aria-label={t("Board name", "اسم اللوحة")}
          dir="auto"
          value={name}
          maxLength={64}
          onChange={(e) => setName(e.target.value)}
        />
        <button disabled={!name.trim()} className="vb-btn vb-primary">
          {t("Save name", "حفظ الاسم")}
        </button>
        <button
          type="button"
          className="vb-btn"
          disabled={!available}
          onClick={() =>
            open({ ...board, id: crypto.randomUUID(), name: name.trim() + t(" copy", " نسخة") })
          }
        >
          <Copy size={16} />
          {t("Copy", "نسخ")}
        </button>
      </form>
      <div className="vb-files">
        {entries.map((entry) => (
          <div className="vb-row" key={entry.id}>
            <button disabled={!available || entry.id === current} onClick={() => load(entry.id)}>
              <FolderOpen size={16} />
              <span>{entry.name || t("My vision board", "لوحة أحلامي")}</span>
            </button>
            <small>
              {entry.id === current
                ? t("Open", "مفتوحة")
                : new Date(entry.time).toLocaleDateString(ar ? "ar" : "en")}
            </small>
            <button
              className="vb-action"
              aria-label={t("Delete board ", "حذف اللوحة ") + entry.name}
              onClick={() => remove(entry.id)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
      <h3>{t("Start a new board", "ابدئي لوحة جديدة")}</h3>
      <div className="vb-designs">
        {designs.map((design) => (
          <button
            key={design.name}
            onClick={() => {
              if (
                !available &&
                !confirm(
                  t(
                    "Your edits cannot be saved. Replace this board?",
                    "لن تُحفظ تغييراتكِ. هل تريدين استبدال اللوحة؟",
                  ),
                )
              )
                return;
              open({ ...design, id: crypto.randomUUID() });
            }}
          >
            <Thumbnail board={design} />
            {design.name}
          </button>
        ))}
      </div>
    </dialog>
  );
}
