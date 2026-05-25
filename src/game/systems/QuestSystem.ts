import { quests, type QuestDefinition } from "../data/quests";
import type { InventorySystem } from "./InventorySystem";

export class QuestSystem {
  constructor(
    private inventory: InventorySystem,
    private getTerminalRepaired: () => boolean,
    private getNodeRestored: () => boolean,
  ) {}

  current(): QuestDefinition {
    if (this.getNodeRestored()) {
      return {
        id: "restoreNode",
        title: "Signal Restored",
        objective: "Node 01 restored - mystery fragment unlocked",
      };
    }
    if (this.getTerminalRepaired()) return quests[4];
    if (this.inventory.get("terminalRepairKit") > 0) return quests[3];
    if (this.inventory.get("signalAntenna") > 0) return quests[2];
    if (
      this.inventory.get("driftwood") >= 3 &&
      this.inventory.get("scrap") >= 2 &&
      this.inventory.get("signalShard") >= 1
    ) {
      return quests[1];
    }
    return quests[0];
  }
}
