import Phaser from "phaser";

export class Player extends Phaser.Physics.Arcade.Sprite {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys: Record<"W" | "A" | "S" | "D", Phaser.Input.Keyboard.Key>;
  private speed = 126;
  private movementEnabled = true;
  private facing: "down" | "up" | "side" = "down";

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, "player-down-idle");
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setScale(0.38);
    this.setSize(52, 34);
    this.setOffset(44, 110);
    this.setDepth(20);
    this.cursors = scene.input.keyboard!.createCursorKeys();
    this.keys = scene.input.keyboard!.addKeys("W,A,S,D") as Record<
      "W" | "A" | "S" | "D",
      Phaser.Input.Keyboard.Key
    >;
  }

  setMovementEnabled(enabled: boolean): void {
    this.movementEnabled = enabled;
    if (!enabled) this.setVelocity(0, 0);
  }

  update(): void {
    if (!this.movementEnabled) return;

    const xAxis =
      Number(this.cursors.right.isDown || this.keys.D.isDown) -
      Number(this.cursors.left.isDown || this.keys.A.isDown);
    const yAxis =
      Number(this.cursors.down.isDown || this.keys.S.isDown) -
      Number(this.cursors.up.isDown || this.keys.W.isDown);

    const velocity = new Phaser.Math.Vector2(xAxis, yAxis);
    if (velocity.lengthSq() > 0) {
      velocity.normalize().scale(this.speed);
      this.setVelocity(velocity.x, velocity.y);
      this.updateFacing(xAxis, yAxis);
      this.play(`player-${this.facing}-walk`, true);
    } else {
      this.setVelocity(0, 0);
      this.play(`player-${this.facing}-idle-anim`, true);
    }
  }

  private updateFacing(xAxis: number, yAxis: number): void {
    if (Math.abs(xAxis) > Math.abs(yAxis)) {
      this.facing = "side";
      this.setFlipX(xAxis > 0);
      return;
    }

    this.setFlipX(false);
    this.facing = yAxis < 0 ? "up" : "down";
  }
}
