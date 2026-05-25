import Phaser from "phaser";

export class Toast {
  private container: Phaser.GameObjects.Container;
  private bg: Phaser.GameObjects.Rectangle;
  private text: Phaser.GameObjects.Text;

  constructor(private scene: Phaser.Scene) {
    this.bg = scene.add.rectangle(0, 0, 360, 52, 0x13242a, 0.94).setStrokeStyle(2, 0x77ffd7);
    this.text = scene.add.text(-166, -11, "", {
      color: "#f7ffef",
      fontFamily: "monospace",
      fontSize: "15px",
      fontStyle: "bold",
    });
    this.container = scene.add.container(640, 102, [this.bg, this.text]).setDepth(1200).setScrollFactor(0);
    this.container.setVisible(false);
  }

  show(message: string): void {
    this.text.setText(message);
    this.container.setVisible(true).setAlpha(0).setY(90);
    this.scene.tweens.add({
      targets: this.container,
      y: 112,
      alpha: 1,
      duration: 180,
      yoyo: true,
      hold: 1900,
      ease: "Sine.easeOut",
      onComplete: () => this.container.setVisible(false),
    });
  }

  resize(width: number): void {
    this.container.setX(width / 2);
  }
}
