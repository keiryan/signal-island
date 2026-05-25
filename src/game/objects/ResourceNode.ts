import Phaser from "phaser";
import type { ItemId } from "../data/items";
import type { Interactable } from "./Interactable";

export class ResourceNode implements Interactable {
  public sprite: Phaser.Physics.Arcade.Sprite;
  public prompt: string;
  private collected = false;

  constructor(
    private scene: Phaser.Scene,
    public id: string,
    public itemId: ItemId,
    x: number,
    y: number,
    texture: string,
    private onCollect: (node: ResourceNode) => void,
  ) {
    this.sprite = scene.physics.add.staticSprite(x, y, texture);
    this.sprite.setScale(this.itemId === "signalShard" ? 0.3 : 0.24);
    this.sprite.refreshBody();
    this.sprite.setDepth(y);
    this.prompt = `Collect ${this.getReadableName()}`;
  }

  isAvailable(): boolean {
    return !this.collected && this.sprite.active;
  }

  interact(): void {
    if (!this.isAvailable()) return;
    this.collected = true;
    this.sprite.disableBody(true, true);
    this.onCollect(this);
  }

  markCollected(): void {
    this.collected = true;
    this.sprite.disableBody(true, true);
  }

  getPosition(): Phaser.Math.Vector2 {
    return new Phaser.Math.Vector2(this.sprite.x, this.sprite.y);
  }

  private getReadableName(): string {
    return this.itemId.replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase());
  }
}
