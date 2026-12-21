// Each independent action (turning a page, trying an item, starting music)
// gets its own indicator. Only the latest request may finish that indicator.
export function pickerFeedback() {
  let active;
  return function begin(button) {
    active?.button.removeAttribute("aria-busy");
    const request = button && { button };
    active = request;
    button?.setAttribute("aria-busy", "true");
    return (success = true) => {
      if (!request || request !== active) return;
      active = null;
      button.removeAttribute("aria-busy");
      if (!success || !button.isConnected || matchMedia("(prefers-reduced-motion: reduce)").matches)
        return;
      // Even cached choices get a little confirmation, without delaying play.
      button.animate?.(
        [
          { scale: "0.96", boxShadow: "0 0 0 1px #ef699e88" },
          { scale: "1.02", boxShadow: "0 0 0 5px #ed77aa40", offset: 0.4 },
          { scale: "1", boxShadow: "0 0 0 8px #ed77aa00" },
        ],
        { duration: 380, easing: "ease-out" },
      );
    };
  };
}

export function fittedCard(item) {
  return item.group === "dresses" || !!item.underlaps?.length;
}

export function cardURL(item) {
  const version = fittedCard(item) ? "?v=cards1" : "";
  return new URL(
    "../room/cards/" + encodeURIComponent(item.id) + ".webp" + version,
    import.meta.url,
  );
}
