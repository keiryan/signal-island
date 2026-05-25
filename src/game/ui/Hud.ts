import Phaser from "phaser";
import { itemIds, items, type ItemId } from "../data/items";

export class Hud {
  private inventoryText: Phaser.GameObjects.Text;
  private objectiveText: Phaser.GameObjects.Text;
  private promptText: Phaser.GameObjects.Text;
  private hintText: Phaser.GameObjects.Text;

  constructor(private scene: Phaser.Scene) {
    const bg = scene.add.rectangle(0, 0, 1280, 76, 0x0e1b20, 0.72).setOrigin(0).setScrollFactor(0);
    bg.setDepth(1000);

    this.objectiveText = scene.add
      .text(18, 14, "", {
        color: "#f7ffef",
        fontFamily: "monospace",
        fontSize: "16px",
        backgroundColor: "rgba(0,0,0,0)",
      })
      .setScrollFactor(0)
      .setDepth(1001);

    this.inventoryText = scene.add
      .text(18, 42, "", {
        color: "#d5f7dd",
        fontFamily: "monospace",
        fontSize: "13px",
      })
      .setScrollFactor(0)
      .setDepth(1001);

    this.hintText = scene.add
      .text(900, 18, "Move WASD/Arrows  E Interact  C Craft", {
        color: "#bdeef5",
        fontFamily: "monospace",
        fontSize: "13px",
      })
      .setScrollFactor(0)
      .setDepth(1001);

    this.promptText = scene.add
      .text(640, 650, "", {
        color: "#102027",
        fontFamily: "monospace",
        fontSize: "16px",
        fontStyle: "bold",
        backgroundColor: "#f7ffef",
        padding: { left: 10, right: 10, top: 6, bottom: 6 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(1001)
      .setVisible(false);
  }

  updateInventory(counts: Partial<Record<ItemId, number>>): void {
    const entries = itemIds
      .filter((id) => (counts[id] ?? 0) > 0)
      .map((id) => `${items[id].icon}:${counts[id]}`);
    this.inventoryText.setText(entries.length ? entries.join("  ") : "Inventory: empty");
  }

  updateObjective(objective: string): void {
    this.objectiveText.setText(`Objective: ${objective}`);
  }

  showPrompt(prompt?: string): void {
    this.promptText.setVisible(Boolean(prompt));
    this.promptText.setText(prompt ? `E  ${prompt}` : "");
  }

  resize(width: number, height: number): void {
    this.promptText.setPosition(width / 2, height - 70);
    this.hintText.setPosition(Math.max(18, width - 360), 18);
  }
}
