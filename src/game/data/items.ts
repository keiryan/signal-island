export const itemIds = [
  "driftwood",
  "fiber",
  "scrap",
  "berries",
  "signalShard",
  "signalAntenna",
  "fieldBattery",
  "terminalRepairKit",
] as const;

export type ItemId = (typeof itemIds)[number];

export type ItemDefinition = {
  id: ItemId;
  name: string;
  icon: string;
  color: number;
};

export const items: Record<ItemId, ItemDefinition> = {
  driftwood: { id: "driftwood", name: "Driftwood", icon: "DW", color: 0xa86f3d },
  fiber: { id: "fiber", name: "Fiber", icon: "FB", color: 0x7bc96f },
  scrap: { id: "scrap", name: "Scrap", icon: "SC", color: 0x8aa0a6 },
  berries: { id: "berries", name: "Berries", icon: "BR", color: 0xe54d6e },
  signalShard: { id: "signalShard", name: "Signal Shard", icon: "SS", color: 0x65f0ff },
  signalAntenna: { id: "signalAntenna", name: "Signal Antenna", icon: "SA", color: 0xffd166 },
  fieldBattery: { id: "fieldBattery", name: "Field Battery", icon: "BT", color: 0x8bd3ff },
  terminalRepairKit: { id: "terminalRepairKit", name: "Terminal Repair Kit", icon: "RK", color: 0xf7a072 },
};
