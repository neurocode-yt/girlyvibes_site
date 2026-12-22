import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { ArrowRight, ChefHat, CupSoda, Heart, Mail, Puzzle, Shirt, X } from "lucide-react";
import { destinations } from "@/lib/destinations";
import { useI18n } from "@/lib/i18n";
import { usePookies } from "@/lib/pookies";

export function PookieCoin() {
  return <i className="pookie-coin" aria-hidden="true" />;
}

const activities = [
  { id: "boba", icon: CupSoda, en: "100–150 per shift", ar: "١٠٠–١٥٠ لكل وردية" },
  { id: "kitchen", icon: ChefHat, en: "20–30 per dish", ar: "٢٠–٣٠ لكل طبق" },
  { id: "puzzles", icon: Puzzle, en: "10–20 per win", ar: "١٠–٢٠ لكل فوز" },
  { id: "tamagotchi", icon: Heart, en: "10+ per balloon game", ar: "١٠ أو أكثر في لعبة البالونات" },
  { id: "hallmark", icon: Mail, en: "50 per saved card", ar: "٥٠ لكل بطاقة تحفظينها" },
  { id: "dressup", icon: Shirt, en: "Unlock new outfits", ar: "افتحي أزياء جديدة" },
] as const;

export type SelectGame = (id: (typeof activities)[number]["id"]) => void;

export function Pookies({ select }: { select?: SelectGame }) {
  const { lang, dir } = useI18n();
  const [open, setOpen] = useState(false);
  const { balance, temporary } = usePookies();
  const ar = lang === "ar";
  const name = ar ? "بوكيز" : "Pookies";
  const amount = balance.toLocaleString(lang);
  const label = (ar ? "محفظتي" : "My wallet") + " · " + amount + " " + name;
  const compact =
    balance >= 10000
      ? balance.toLocaleString(lang, { notation: "compact", maximumFractionDigits: 1 })
      : amount;

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button type="button" className="pookie-chip" aria-label={label} title={label}>
          <PookieCoin />
          <bdi>{compact}</bdi>
          <span className="pookie-unit">{name}</span>
          {temporary && <span aria-hidden>!</span>}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="pookie-shade" />
        <Dialog.Content className="pookie-wallet" dir={dir}>
          <Dialog.Close className="pookie-close" aria-label={ar ? "إغلاق" : "Close"}>
            <X size={19} />
          </Dialog.Close>
          <PookieCoin />
          <Dialog.Title aria-live="polite">
            <bdi>{amount}</bdi> {name}
          </Dialog.Title>
          <Dialog.Description>
            {temporary
              ? ar
                ? "التخزين غير متاح. رصيدكِ ومشترياتكِ لهذه الزيارة فقط."
                : "Storage is unavailable. Your Pookies and purchases last for this visit only."
              : ar
                ? "رصيدكِ وأزياؤكِ محفوظة في هذا المتصفح."
                : "Your balance and outfits are saved in this browser."}
          </Dialog.Description>
          <div className="pookie-activities">
            {activities.map(({ id, icon: Icon, ...hint }) => (
              <Dialog.Close asChild key={id}>
                <a
                  href={"/games?lang=" + lang + "#" + id}
                  onClick={(event) => {
                    if (!select || event.ctrlKey || event.metaKey || event.shiftKey) return;
                    event.preventDefault();
                    setOpen(false);
                    select(id);
                  }}
                >
                  <Icon aria-hidden />
                  <span>
                    <strong>{destinations.find((item) => item.id === id)![lang]}</strong>
                    <small>{hint[lang]}</small>
                  </span>
                  <ArrowRight size={18} aria-hidden />
                </a>
              </Dialog.Close>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
