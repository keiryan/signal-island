import Phaser from "phaser";

export interface Interactable {
  id: string;
  sprite: Phaser.GameObjects.GameObject;
  prompt: string;
  isAvailable(): boolean;
  interact(): void;
  getPosition(): Phaser.Math.Vector2;
}
