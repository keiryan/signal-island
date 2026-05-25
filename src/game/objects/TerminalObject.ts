import Phaser from "phaser";
import type { Interactable } from "./Interactable";

export class TerminalObject implements Interactable {
  public sprite: Phaser.Physics.Arcade.Sprite;
  public id = "broken-terminal";
  public prompt = "Inspect terminal";

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private isRepaired: () => boolean,
    private canRepair: () => boolean,
    private onRepair: () => void,
    private onOpen: () => void,
  ) {
    this.sprite = scene.physics.add.staticSprite(x, y, "terminal-broken");
    this.sprite.setScale(0.35);
    this.sprite.refreshBody();
    this.sprite.setDepth(y);
  }

  isAvailable(): boolean {
    return true;
  }

  interact(): void {
    if (!this.isRepaired() && this.canRepair()) {
      this.onRepair();
      this.sprite.setTexture("terminal-repaired");
      this.prompt = "Open terminal";
      return;
    }

    if (this.isRepaired()) {
      this.onOpen();
      return;
    }

    this.prompt = "Needs Terminal Repair Kit";
  }

  refreshTexture(): void {
    this.sprite.setTexture(this.isRepaired() ? "terminal-repaired" : "terminal-broken");
    this.prompt = this.isRepaired() ? "Open terminal" : "Inspect terminal";
  }

  getPosition(): Phaser.Math.Vector2 {
    return new Phaser.Math.Vector2(this.sprite.x, this.sprite.y);
  }
}
