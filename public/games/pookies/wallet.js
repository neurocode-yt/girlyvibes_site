// One save for the balance and everything it buys, including the café receipt.
// The React site and the two standalone wardrobes use this same module.
const key = "gv-pookies-v1";
const shared = Symbol.for(key);
export const startingWallet = {
  balance: 100,
  clothes: [],
  inventory: ["boba"],
  equipped: [],
  cafe: null,
  kitchen: null,
  puzzleStars: [],
  puzzlesMuted: false,
  temporary: false,
};

function ids(value, fallback = []) {
  return Array.isArray(value) && value.every((id) => typeof id === "string") ? value : fallback;
}

function amount(value, fallback = 0) {
  return Number.isSafeInteger(value) && value >= 0 ? value : fallback;
}

function migrate(storage) {
  function legacy(name) {
    try {
      return JSON.parse(storage.getItem(name));
    } catch {
      return null;
    }
  }
  const previous = legacy("gv-pookie-cafe-v1");
  const { coins, ...cafe } = previous || {};
  const arcade = amount(legacy("gv-carrot-coins"), startingWallet.balance);
  const outfit = legacy("gv-layered-studio-look");
  const clothes = ["tops", "bottoms", "dresses", "socks", "shoes"]
    .map((group) => outfit?.[group])
    .filter((id) => typeof id === "string");
  return {
    ...startingWallet,
    balance: amount(arcade + amount(coins), arcade),
    inventory: ids(legacy("gv-bunny-inventory"), startingWallet.inventory),
    equipped: ids(legacy("gv-bunny-equipped")),
    clothes,
    cafe: previous ? cafe : null,
  };
}

function createStore(host) {
  const listeners = new Set();
  let value = startingWallet;
  let saved;
  function read() {
    if (value.temporary) return value;
    try {
      const raw = host.localStorage.getItem(key);
      if (raw === saved) return value;
      if (raw === null) {
        saved = null;
        return migrate(host.localStorage);
      }
      const data = JSON.parse(raw);
      if (amount(data.balance, -1) < 0) throw Error("Invalid Pookies balance");
      saved = raw;
      return {
        balance: data.balance,
        clothes: ids(data.clothes),
        inventory: ids(data.inventory, startingWallet.inventory),
        equipped: ids(data.equipped),
        cafe: data.cafe ?? null,
        kitchen: data.kitchen ?? null,
        puzzleStars: ids(data.puzzleStars),
        puzzlesMuted: data.puzzlesMuted === true,
        temporary: false,
      };
    } catch {
      // Keep an unreadable save intact. The wallet still works in this tab.
      return { ...value, temporary: true };
    }
  }
  function publish(next) {
    if (next === value) return;
    value = next;
    for (const listener of listeners) listener();
  }
  function commit(change) {
    const current = read();
    const next = change(current);
    if (amount(next.balance, -1) < 0) throw Error("Invalid Pookies balance");
    if (!current.temporary && (next !== current || saved === null)) {
      try {
        const raw = JSON.stringify(next);
        host.localStorage.setItem(key, raw);
        saved = raw;
      } catch {
        publish({ ...next, temporary: true });
        return next !== current;
      }
    }
    publish(next);
    return next !== current;
  }
  function update(change) {
    // Read again inside the lock. Two tabs can confirm the same item or shift.
    if (host.navigator.locks) return host.navigator.locks.request(key, () => commit(change));
    return Promise.resolve(commit(change));
  }

  value = read();
  function refresh() {
    publish(read());
    if (saved === null && !value.temporary) void update((wallet) => wallet);
  }
  host.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) refresh();
  });
  host.addEventListener("pageshow", refresh);
  refresh();
  return {
    get: () => value,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    update,
  };
}

// Share even a temporary wallet with the embedded dressing room.
function store() {
  let host = window;
  try {
    if (window.parent.location.origin === location.origin) host = window.parent;
  } catch {
    // A third-party embed has its own wallet.
  }
  return (host[shared] ??= createStore(host));
}

export const getWallet = () => store().get();
export const subscribe = (listener) => store().subscribe(listener);
export const updateWallet = (change) => store().update(change);
