export interface Wallet {
  balance: number;
  clothes: string[];
  inventory: string[];
  equipped: string[];
  cafe: unknown;
  kitchen: unknown;
  puzzleStars: string[];
  puzzlesMuted: boolean;
  temporary: boolean;
}

export const startingWallet: Wallet;
export function getWallet(): Wallet;
export function subscribe(listener: () => void): () => void;
export function updateWallet(change: (current: Wallet) => Wallet): Promise<boolean>;
