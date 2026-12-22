import { useSyncExternalStore } from "react";
import {
  getWallet,
  startingWallet,
  subscribe,
  updateWallet,
} from "../../public/games/pookies/wallet.js";

export { updateWallet };

export function usePookies() {
  return useSyncExternalStore(subscribe, getWallet, () => startingWallet);
}

export function earnPookies(amount: number) {
  return updateWallet((wallet) => ({ ...wallet, balance: wallet.balance + amount }));
}
