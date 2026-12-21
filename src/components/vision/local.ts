import { useEffect, useState } from "react";
import { fonts, type Board } from "./model";
import { sheet } from "./paint";

function draft(board?: Board) {
  return new Promise<Board | undefined>((resolve, reject) => {
    const open = indexedDB.open("gv-vision-board", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("boards");
    open.onerror = () => reject(open.error);
    open.onblocked = () => reject(new Error("Database busy"));
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("boards", board ? "readwrite" : "readonly");
      const store = tx.objectStore("boards");
      const request = board ? store.put(board, "draft") : store.get("draft");
      tx.oncomplete = () => resolve(board ?? request.result);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}

export function useDraft(board: Board | null, restore: (board?: Board) => void) {
  const [status, setStatus] = useState<"loading" | "saving" | "saved" | "unavailable">("loading");
  const [writable, setWritable] = useState(false);
  useEffect(() => {
    let active = true;
    draft()
      .then((saved) => {
        if (!active) return;
        restore(saved);
        setWritable(true);
        setStatus("saved");
      })
      .catch(() => {
        if (!active) return;
        restore();
        setStatus("unavailable");
      });
    return () => {
      active = false;
    };
  }, [restore]);

  useEffect(() => {
    if (!board || !writable) return;
    let active = true;
    setStatus("saving");
    const save = () => {
      draft(board).then(
        () => {
          if (active) setStatus("saved");
        },
        () => {
          if (active) setStatus("unavailable");
        },
      );
    };
    save();
    return () => {
      active = false;
    };
  }, [board, writable]);
  return status;
}

// Decode and resample locally. Never persist the original file or its EXIF metadata.
export async function importPhoto(file: File) {
  if (!/^image\/(jpeg|png|webp|avif|gif)$/i.test(file.type)) throw new Error("Unsupported file");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
    const source = canvas.toDataURL("image/webp", 0.9);
    const ratio = canvas.width / canvas.height;
    return { source, width: Math.min(425, 425 * ratio), height: Math.min(425, 425 / ratio) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function prepare(board: Board, cache: Map<string, HTMLImageElement>) {
  const sources = new Set<string>();
  for (const { content } of board.pieces)
    if (content.kind === "photo") {
      sources.add(typeof content.source === "number" ? sheet : content.source);
    }
  for (const key of cache.keys()) if (!sources.has(key)) cache.delete(key);
  await Promise.all(
    [...sources].map(async (source) => {
      if (cache.has(source)) return;
      const img = new Image();
      img.src = source;
      await img.decode();
      cache.set(source, img);
    }),
  );
  await Promise.all(Object.values(fonts).map((font) => document.fonts.load(font, "Dream أحلام")));
}
