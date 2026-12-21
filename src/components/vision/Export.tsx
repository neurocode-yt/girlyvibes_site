import { useEffect, useRef, useState } from "react";
import { Download, Printer, X } from "lucide-react";
import { download } from "./paint";
export function Export({
  ar,
  canvas,
  name,
  close,
}: {
  ar: boolean;
  canvas: HTMLCanvasElement;
  name?: string;
  close: () => void;
}) {
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  const dialog = useRef<HTMLDialogElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const el = dialog.current!;
    preview.current!.getContext("2d")!.drawImage(canvas, 0, 0);
    el.showModal();
    return () => el.close();
  }, [canvas]);
  return (
    <dialog
      className="vb-library vb-export"
      ref={dialog}
      aria-labelledby="vb-export"
      onCancel={close}
    >
      <div className="vb-row">
        <h2 id="vb-export">{t("Download", "تنزيل")}</h2>
        <small dir="ltr">
          {canvas.width} × {canvas.height} px
        </small>
        <button className="vb-action" aria-label={t("Close", "إغلاق")} onClick={close}>
          <X size={18} />
        </button>
      </div>
      <canvas ref={preview} width={canvas.width} height={canvas.height} />
      <div className="vb-row">
        {(["png", "jpeg"] as const).map((format) => (
          <button
            key={format}
            className={"vb-btn " + (format === "png" ? "vb-primary" : "")}
            onClick={() => download(canvas, format, name).catch(() => setError(true))}
          >
            <Download size={17} />
            {format.toUpperCase()}
          </button>
        ))}
        <button className="vb-btn" onClick={() => window.print()}>
          <Printer size={17} />
          {t("Print", "طباعة")}
        </button>
      </div>
      {error && (
        <p role="alert">
          {t("Couldn’t download. Try printing instead.", "تعذّر التنزيل. جرّبي الطباعة.")}
        </p>
      )}
    </dialog>
  );
}
