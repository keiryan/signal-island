import { itemIds, type ItemId } from "../data/items";

export type InventoryListener = (items: Partial<Record<ItemId, number>>) => void;

export class InventorySystem {
  private counts: Partial<Record<ItemId, number>>;
  private listeners = new Set<InventoryListener>();

  constructor(initial: Partial<Record<ItemId, number>> = {}) {
    this.counts = { ...initial };
  }

  add(itemId: ItemId, amount = 1): void {
    this.counts[itemId] = this.get(itemId) + amount;
    this.emit();
  }

  remove(itemId: ItemId, amount = 1): boolean {
    if (this.get(itemId) < amount) return false;
    this.counts[itemId] = this.get(itemId) - amount;
    this.emit();
    return true;
  }

  has(cost: Partial<Record<ItemId, number>>): boolean {
    return Object.entries(cost).every(([id, amount]) => this.get(id as ItemId) >= (amount ?? 0));
  }

  spend(cost: Partial<Record<ItemId, number>>): boolean {
    if (!this.has(cost)) return false;
    Object.entries(cost).forEach(([id, amount]) => this.remove(id as ItemId, amount ?? 0));
    return true;
  }

  get(itemId: ItemId): number {
    return this.counts[itemId] ?? 0;
  }

  snapshot(): Partial<Record<ItemId, number>> {
    const snapshot: Partial<Record<ItemId, number>> = {};
    itemIds.forEach((id) => {
      const count = this.get(id);
      if (count > 0) snapshot[id] = count;
    });
    return snapshot;
  }

  onChange(listener: InventoryListener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot());
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    const snapshot = this.snapshot();
    this.listeners.forEach((listener) => listener(snapshot));
  }
}
