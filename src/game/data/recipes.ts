import type { ItemId } from "./items";

export type Recipe = {
  id: string;
  output: ItemId;
  outputCount: number;
  ingredients: Partial<Record<ItemId, number>>;
};

export const recipes: Recipe[] = [
  {
    id: "signal-antenna",
    output: "signalAntenna",
    outputCount: 1,
    ingredients: { driftwood: 3, scrap: 2, signalShard: 1 },
  },
  {
    id: "field-battery",
    output: "fieldBattery",
    outputCount: 1,
    ingredients: { scrap: 2, fiber: 2 },
  },
  {
    id: "terminal-repair-kit",
    output: "terminalRepairKit",
    outputCount: 1,
    ingredients: { signalAntenna: 1, fieldBattery: 1 },
  },
];
