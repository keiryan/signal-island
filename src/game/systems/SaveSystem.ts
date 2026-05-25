import type { ItemId } from "../data/items";

export type SaveData = {
  inventory: Partial<Record<ItemId, number>>;
  collectedNodes: string[];
  terminalRepaired: boolean;
  nodeRestored: boolean;
  achievements: string[];
  muted: boolean;
  volume: number;
};

const saveKey = "signal-island-save-v1";

export class SaveSystem {
  static load(): SaveData {
    const fallback: SaveData = {
      inventory: {},
      collectedNodes: [],
      terminalRepaired: false,
      nodeRestored: false,
      achievements: [],
      muted: false,
      volume: 0.45,
    };

    try {
      const raw = localStorage.getItem(saveKey);
      return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
    } catch {
      return fallback;
    }
  }

  static save(data: SaveData): void {
    localStorage.setItem(saveKey, JSON.stringify(data));
  }

  static reset(): void {
    localStorage.removeItem(saveKey);
  }
}
