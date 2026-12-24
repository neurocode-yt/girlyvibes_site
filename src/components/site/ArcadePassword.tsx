import * as Dialog from "@radix-ui/react-dialog";
import { KeyRound, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useI18n } from "@/lib/i18n";
import { earnPookies, usePookies } from "@/lib/pookies";
import { PookieCoin } from "./Pookies";

// A test shortcut for the browser-local wallet. Keep the literal code out of the bundle.
const codeDigest = "de428431c7009105d4dd9ec7a5102d061a5f154af58cbaf060f525702ad4b60c";
const reward = 500_000;

export function ArcadePassword() {
  const { lang, dir } = useI18n();
  const ar = lang === "ar";
  return (
    <Dialog.Root>
      <Dialog.Trigger className="satin-button pearl arcade-password">
        <KeyRound aria-hidden />
        {ar ? "كلمة المرور" : "Password"}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="pookie-shade" />
        <Dialog.Content className="pookie-wallet" dir={dir}>
          <PookieCoin />
          <Dialog.Title>{ar ? "كلمة مرور الألعاب" : "Arcade password"}</Dialog.Title>
          <RewardForm />
          <Dialog.Close className="pookie-close" aria-label={ar ? "إغلاق" : "Close"}>
            <X size={19} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function RewardForm() {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const { balance, temporary } = usePookies();
  const [status, setStatus] = useState<"idle" | "pending" | "invalid" | "failed" | "added">("idle");
  const amount = reward.toLocaleString(lang);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "pending") return;
    const input = event.currentTarget.querySelector("input")!;
    const bytes = new TextEncoder().encode(input.value);
    input.value = "";
    setStatus("pending");
    try {
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      const hex = Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, "0")).join(
        "",
      );
      if (hex !== codeDigest) {
        setStatus("invalid");
        input.focus();
        return;
      }
      await earnPookies(reward);
      setStatus("added");
    } catch {
      setStatus("failed");
    }
  }

  if (status === "added") {
    return (
      <div className="arcade-reward">
        <Dialog.Description role="status">
          {ar ? `أُضيفت ${amount} بوكيز` : `${amount} Pookies added!`}
        </Dialog.Description>
        <strong>
          {ar ? "رصيدكِ الآن" : "New balance"} · <bdi>{balance.toLocaleString(lang)}</bdi>
        </strong>
        {temporary && <p>{ar ? "لهذه الزيارة فقط" : "For this visit only."}</p>}
        <Dialog.Close className="satin-button">{ar ? "تم" : "Done"}</Dialog.Close>
      </div>
    );
  }

  const label = ar ? "كلمة المرور" : "Password";
  return (
    <form className="arcade-reward" onSubmit={submit}>
      <Dialog.Description>
        {ar
          ? `أدخلي كلمة المرور لإضافة ${amount} بوكيز.`
          : `Enter the password to add ${amount} Pookies.`}
      </Dialog.Description>
      <input
        type="password"
        aria-label={label}
        placeholder={label}
        autoComplete="off"
        required
        readOnly={status === "pending"}
        aria-invalid={status === "invalid"}
        onChange={() => setStatus("idle")}
      />
      {status === "invalid" && (
        <p role="alert">{ar ? "كلمة المرور غير صحيحة" : "Incorrect password."}</p>
      )}
      {status === "failed" && (
        <p role="alert">
          {ar ? "تعذّرت الإضافة. حاولي مجدداً." : "Couldn’t add Pookies. Try again."}
        </p>
      )}
      <button className="satin-button" disabled={status === "pending"}>
        {ar ? "إضافة بوكيز" : "Add Pookies"}
      </button>
    </form>
  );
}
