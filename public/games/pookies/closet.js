import { cardURL } from "../dress-up/feedback.js?v=1";
import { getWallet, subscribe } from "./wallet.js";
import { priceOf, purchase, wearable } from "./prices.js";

function node(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text) element.textContent = text;
  return element;
}

function checkout(item, name, tr, wear) {
  // Center on the player's screen even when the studio iframe is several screens tall.
  const host = window.frameElement ? window.parent.document : document;
  const price = priceOf(item);
  const dialog = node("dialog", "pw-checkout");
  dialog.dir = tr("ltr", "rtl");
  dialog.lang = tr("en", "ar");
  dialog.setAttribute("aria-label", tr("Unlock outfit", "فتح الزي"));
  const preview = node("img", "pw-preview");
  preview.alt = "";
  preview.src = cardURL(item);
  const heading = node("strong", "pw-name", name);
  heading.dir = "auto";
  const cost = node("b", "pw-cost", price + tr(" Pookies", " بوكيز"));
  const summary = node("p", "pw-summary");
  summary.setAttribute("aria-live", "polite");
  const notice = node("small", "pw-notice", tr("Saved for this visit only", "لهذه الزيارة فقط"));
  const buy = node("button", "pw-buy");
  const earn = node("a", "pw-earn", tr("Earn at the café", "اكسبي بوكيز في المقهى"));
  earn.href =
    host.location.pathname === "/games" ? "#boba" : "/games?lang=" + dialog.lang + "#boba";
  earn.target = "_top";
  const cancel = node("button", "pw-cancel", tr("Cancel", "إلغاء"));
  cancel.autofocus = true;
  const actions = node("div", "pw-actions");
  actions.append(cancel, buy, earn);
  dialog.append(preview, heading, cost, summary, notice, actions);

  function refresh() {
    const wallet = getWallet();
    const owned = wallet.clothes.includes(item.id);
    const left = wallet.balance - price;
    notice.hidden = !wallet.temporary;
    buy.hidden = !owned && left < 0;
    earn.hidden = !buy.hidden;
    buy.textContent = owned ? tr("Wear", "ارتداء") : tr("Buy & wear", "شراء وارتداء");
    const now = wallet.balance.toLocaleString(dialog.lang);
    const difference = Math.abs(left).toLocaleString(dialog.lang);
    if (owned) summary.textContent = tr("Already in your closet", "موجودة في خزانتكِ");
    else if (left < 0) {
      summary.textContent = tr(
        "You have " + now + ". Earn " + difference + " more Pookies.",
        "رصيدكِ " + now + "، تحتاجين إلى " + difference + " بوكيز إضافية.",
      );
    } else {
      summary.textContent = tr(
        "You have " + now + " · " + difference + " left after purchase",
        "رصيدكِ " + now + " · المتبقي بعد الشراء " + difference,
      );
    }
  }

  function dismiss() {
    if (!buy.disabled) dialog.close();
  }
  cancel.onclick = dismiss;
  earn.onclick = dismiss;
  dialog.onclick = (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dismiss();
  };
  dialog.oncancel = (event) => {
    if (buy.disabled) event.preventDefault();
  };
  buy.onclick = async () => {
    if (buy.disabled) return;
    buy.disabled = cancel.disabled = true;
    try {
      if (!wearable(item)) await purchase(item);
      if (wearable(item) && dialog.open) {
        dialog.close();
        wear();
      }
    } finally {
      buy.disabled = cancel.disabled = false;
      refresh();
    }
  };
  const unsubscribe = subscribe(refresh);
  function remove() {
    unsubscribe();
    window.removeEventListener("pagehide", remove);
    dialog.remove();
  }
  window.addEventListener("pagehide", remove);
  dialog.onclose = remove;
  refresh();
  host.body.append(dialog);
  dialog.showModal();
}

export function createCloset(tr, redraw, { itemTooltips = true } = {}) {
  const balance = node("output", "pw-balance");
  balance.dir = tr("ltr", "rtl");
  const unit = tr("Pookies", "بوكيز");
  const total = node("bdi", "pw-total");
  const temporary = node("span", "pw-temporary", "!");
  balance.append(total, node("span", "pw-unit", unit), temporary);
  const filter = node("button", "pw-filter", tr("My closet", "خزانتي"));
  filter.type = "button";
  filter.title = tr("Show free and owned pieces", "عرض القطع المجانية والمملوكة");
  let onlyMine = false;
  let lastClothes;
  filter.setAttribute("aria-pressed", "false");
  filter.onclick = () => {
    onlyMine = !onlyMine;
    filter.setAttribute("aria-pressed", String(onlyMine));
    redraw();
  };

  function updateTag(button, wallet) {
    const { price, sku } = button.dataset;
    const tag = button.querySelector(".pw-tag");
    const state = price === "0" ? "free" : wallet.clothes.includes(sku) ? "owned" : "price";
    if (tag.dataset.kind === state) return;
    tag.dataset.kind = state;
    tag.textContent =
      state === "free" ? tr("Free", "مجاني") : state === "owned" ? tr("Owned", "مملوك") : price;
    const description = state === "price" ? price + " " + unit : tag.textContent;
    const accessibleName = button.dataset.label + " · " + description;
    button.setAttribute("aria-label", accessibleName);
    if (itemTooltips) button.title = accessibleName;
    if (state === "price") button.setAttribute("aria-haspopup", "dialog");
    else button.removeAttribute("aria-haspopup");
  }

  function refresh() {
    const wallet = getWallet();
    const lang = tr("en", "ar");
    const amount = wallet.balance.toLocaleString(lang);
    total.textContent =
      wallet.balance >= 10000
        ? wallet.balance.toLocaleString(lang, { notation: "compact", maximumFractionDigits: 1 })
        : amount;
    temporary.hidden = !wallet.temporary;
    const notice = wallet.temporary ? tr(" · This visit only", " · لهذه الزيارة فقط") : "";
    balance.title = amount + " " + unit + notice;
    balance.setAttribute("aria-label", balance.title);
    if (wallet.clothes === lastClothes) return;
    lastClothes = wallet.clothes;
    if (onlyMine && !filter.hidden) redraw();
    else for (const btn of document.querySelectorAll("button[data-sku]")) updateTag(btn, wallet);
  }
  refresh();
  const unsubscribe = subscribe(refresh);
  window.addEventListener("pagehide", (event) => {
    if (!event.persisted) unsubscribe();
  });

  function bind(button, item, name, wear) {
    const price = priceOf(item);
    if (price === null) {
      button.onclick = wear;
      return;
    }
    button.dataset.sku = item.id;
    button.dataset.price = String(price);
    button.dataset.label = name;
    const tag = node("b", "pw-tag");
    tag.setAttribute("aria-hidden", "true");
    button.append(tag);
    updateTag(button, getWallet());
    button.onclick = () => {
      if (wearable(item)) wear();
      else checkout(item, name, tr, wear);
    };
  }

  return {
    balance,
    filter,
    bind,
    get onlyMine() {
      return onlyMine;
    },
    choices(items) {
      if (!onlyMine) return items;
      const wallet = getWallet();
      return items.filter((item) => wearable(item, wallet));
    },
  };
}
