import { terminalCommands } from "../data/terminalCommands";
import type { AchievementSystem } from "./AchievementSystem";

export type TerminalResult = {
  lines: string[];
  close?: boolean;
  clear?: boolean;
  success?: boolean;
  error?: boolean;
};

export class TerminalSystem {
  constructor(
    private isRepaired: () => boolean,
    private isNodeRestored: () => boolean,
    private setNodeRestored: () => void,
    private achievements: AchievementSystem,
  ) {}

  execute(rawCommand: string): TerminalResult {
    const command = rawCommand.trim().toLowerCase().replace(/\s+/g, " ");
    if (command.length === 0) return { lines: [] };

    switch (command) {
      case "help":
        return { lines: [`available commands: ${terminalCommands.join(", ")}`] };
      case "status":
        return {
          lines: [
            `terminal: ${this.isRepaired() ? "repaired" : "damaged"}`,
            `node_01: ${this.isNodeRestored() ? "online" : "offline"}`,
          ],
        };
      case "scan":
        return { lines: ["nearby signal anomaly detected beneath ruin canopy."] };
      case "read log_001":
        return {
          lines: [
            "log_001:",
            "The caretakers taught the island to wear birdsong and salt air.",
            "When the storm came, the mask stayed on. We did not.",
          ],
        };
      case "restore node_01":
        if (!this.isRepaired()) {
          return { lines: ["restore failed: terminal repair required."], error: true };
        }
        if (!this.isNodeRestored()) {
          this.setNodeRestored();
          this.achievements.unlock("FIRST_SIGNAL");
        }
        return {
          success: true,
          lines: [
            "SIGNAL RESTORED",
            "NODE 01: ONLINE",
            "MESSAGE FRAGMENT:",
            "\"THE ISLAND IS LISTENING.\"",
            "fragment_id: GLASSWAVE_01",
          ],
        };
      case "clear":
        return { lines: [], clear: true };
      case "exit":
        return { lines: ["closing terminal..."], close: true };
      default:
        return { lines: [`unknown command: ${rawCommand}`], error: true };
    }
  }
}
