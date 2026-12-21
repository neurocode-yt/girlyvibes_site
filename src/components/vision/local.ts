import { useEffect, useState } from "react";
import { fonts, type Board } from "./model";
import { sheet } from "./paint";

type Entry = { id: string; name: string; time: number };

function transaction<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore, finish: (result: T) => void) => void,
) {
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open("gv-vision-board", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("boards");
    open.onerror = () => reject(open.error);
    open.onblocked = () => reject(new Error("Database busy"));
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("boards", mode);
      let result: T;
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error);
      try {
        run(tx.objectStore("boards"), (value) => (result = value));
      } catch (error) {
        tx.abort();
        reject(error);
      }
      db.close();
    };
  });
}

export function openProject(id?: string) {
  return transaction<Board | undefined>("readonly", (store, done) => {
    function read(key: string) {
      const request = store.get(key);
      request.onsuccess = () => done(request.result);
    }
    if (id) return read(id);
    const last = store.get("last");
    last.onsuccess = () => read(last.result ?? "draft");
  });
}

export function listProjects() {
  return transaction<Entry[]>("readonly", (store, done) => {
    const request = store.getAll(IDBKeyRange.bound("info:", "info:~"));
    request.onsuccess = () => done((request.result as Entry[]).sort((a, b) => b.time - a.time));
  });
}

export function deleteProject(id: string) {
  return transaction<void>("readwrite", (store) => {
    store.delete(id);
    store.delete("info:" + id);
    const last = store.get("last");
    last.onsuccess = () => {
      if (last.result === id) store.delete("last");
    };
  });
}

function saveProject(board: Board) {
  const id = board.id ?? "draft";
  return transaction<void>("readwrite", (store) => {
    store.put(board, id);
    store.put({ id, name: board.name ?? "", time: Date.now() }, "info:" + id);
    store.put(id, "last");
  });
}

export function useDraft(board: Board | null, restore: (board?: Board) => void) {
  const [status, setStatus] = useState<"loading" | "saving" | "saved" | "unavailable">("loading");
  const [writable, setWritable] = useState(false);
  useEffect(() => {
    let active = true;
    openProject()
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
      saveProject(board).then(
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
