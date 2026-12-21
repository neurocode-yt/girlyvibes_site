import { useEffect, useRef } from "react";
import { Command } from "cmdk";
import { Search, X, type LucideIcon } from "lucide-react";

export type BoardCommand = {
  label: string;
  icon: LucideIcon;
  run: () => void;
  shortcut?: string;
  disabled?: boolean;
};

export function Commands({
  ar,
  items,
  close,
}: {
  ar: boolean;
  items: BoardCommand[];
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    input.current?.focus();
    return () => el.close();
  }, []);
  function dismiss() {
    dialog.current?.close();
    close();
  }
  const title = ar ? "الأوامر" : "Commands";
  const placeholder = ar ? "ابحثي عن أمر…" : "Search commands…";
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);
  return (
    <dialog
      ref={dialog}
      className="vb-library vb-commands"
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <Command label={title} loop>
        <div className="vb-row">
          <Search size={19} />
          <Command.Input ref={input} placeholder={placeholder} aria-label={placeholder} />
          <button className="vb-action" aria-label={ar ? "إغلاق" : "Close"} onClick={dismiss}>
            <X size={18} />
          </button>
        </div>
        <Command.List>
          <Command.Empty>{ar ? "لم نجد أمرًا مطابقًا" : "No matching commands"}</Command.Empty>
          {items.map(({ label, icon: Icon, run, disabled, shortcut }) => (
            <Command.Item
              key={label}
              value={label}
              disabled={disabled}
              onSelect={() => {
                dismiss();
                run();
              }}
            >
              <Icon size={17} />
              {label}
              {shortcut && <kbd dir="ltr">{mac ? shortcut.replace("Ctrl", "⌘") : shortcut}</kbd>}
            </Command.Item>
          ))}
        </Command.List>
      </Command>
    </dialog>
  );
}
