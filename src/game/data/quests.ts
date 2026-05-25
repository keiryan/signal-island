export const questIds = [
  "gather",
  "craftAntenna",
  "craftRepairKit",
  "repairTerminal",
  "restoreNode",
] as const;

export type QuestId = (typeof questIds)[number];

export type QuestDefinition = {
  id: QuestId;
  title: string;
  objective: string;
};

export const quests: QuestDefinition[] = [
  { id: "gather", title: "Quest 1", objective: "Gather basic supplies" },
  { id: "craftAntenna", title: "Quest 2", objective: "Craft a Signal Antenna" },
  { id: "craftRepairKit", title: "Quest 3", objective: "Craft a Terminal Repair Kit" },
  { id: "repairTerminal", title: "Quest 4", objective: "Repair the broken terminal" },
  { id: "restoreNode", title: "Quest 5", objective: "Use the terminal to restore Node 01" },
];
