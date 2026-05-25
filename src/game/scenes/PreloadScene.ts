import Phaser from "phaser";

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super("PreloadScene");
  }

  preload(): void {
    this.loadGeneratedSprites();
    this.createGeneratedHelpers();
  }

  create(): void {
    this.createPlayerAnimations();
    this.scene.start("GameScene");
  }

  private loadGeneratedSprites(): void {
    [
      "player-down-idle",
      "player-down-step-a",
      "player-down-step-b",
      "player-up-idle",
      "player-up-step-a",
      "player-up-step-b",
      "player-side-idle",
      "player-side-step-a",
      "player-side-step-b",
      "tree",
      "rock",
      "cave-wall",
      "terminal-broken",
      "terminal-repaired",
      "resource-driftwood",
      "resource-fiber",
      "resource-scrap",
      "resource-berries",
      "resource-signalShard",
    ].forEach((key) => {
      this.load.image(key, `/assets/sprites/${key}.png`);
    });

    [
      "island-background",
      "water-deep",
      "water-shallow",
      "shore-vertical",
      "shore-horizontal",
      "sand",
      "sand-grass-top",
      "sand-grass-side",
      "grass",
      "grass-flowers",
      "forest-grass",
      "dark-forest",
      "ruin-ground",
      "ruin-signal",
    ].forEach((key) => {
      this.load.image(`terrain-${key}`, `/assets/terrain/${key}.png`);
    });

    ["sand-over-grass", "grass-over-sand", "sand-over-water", "water-over-sand"].forEach((family) => {
      ["top", "bottom", "left", "right", "top-left", "top-right", "bottom-left", "bottom-right"].forEach(
        (direction) => {
          const key = `transition-${family}-${direction}`;
          this.load.image(key, `/assets/terrain/transitions/${family}-${direction}.png`);
        },
      );
    });

    [
      "grass-patch-1",
      "grass-patch-2",
      "grass-patch-3",
      "grass-patch-4",
      "grass-patch-5",
      "grass-patch-6",
      "forest-patch-1",
      "forest-patch-2",
      "forest-patch-3",
      "forest-patch-4",
      "sand-scuff-1",
      "sand-scuff-2",
      "sand-scuff-3",
      "sand-scuff-4",
      "shallows-wash-1",
      "shallows-wash-2",
      "shallows-wash-3",
      "flower-cluster-1",
      "flower-cluster-2",
      "flower-cluster-3",
      "flower-cluster-4",
      "flower-cluster-5",
      "flower-cluster-6",
      "flower-cluster-7",
      "flower-cluster-8",
    ].forEach((key) => {
      this.load.image(`terrain-${key}`, `/assets/terrain/patches/${key}.png`);
    });
  }

  private createGeneratedHelpers(): void {
    const g = this.add.graphics();

    const texture = (key: string, draw: () => void, width: number, height: number) => {
      g.clear();
      draw();
      g.generateTexture(key, width, height);
    };

    texture("shadow", () => {
      this.drawBlockShadow(g, 3, 7, 34, 8);
    }, 40, 20);

    g.destroy();
  }

  private createPlayerAnimations(): void {
    (["down", "up", "side"] as const).forEach((direction) => {
      this.anims.create({
        key: `player-${direction}-idle-anim`,
        frames: [{ key: `player-${direction}-idle` }],
        frameRate: 1,
        repeat: -1,
      });
      this.anims.create({
        key: `player-${direction}-walk`,
        frames: [
          { key: `player-${direction}-step-a` },
          { key: `player-${direction}-idle` },
          { key: `player-${direction}-step-b` },
          { key: `player-${direction}-idle` },
        ],
        frameRate: 9,
        repeat: -1,
      });
    });
  }

  private drawBlockShadow(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    width: number,
    height: number,
  ): void {
    g.fillStyle(0x000000, 0.2);
    g.fillRect(x + 4, y, width - 8, height);
    g.fillRect(x, y + 2, width, Math.max(2, height - 4));
  }
}
