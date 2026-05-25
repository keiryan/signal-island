import Phaser from "phaser";
import { items, type ItemId } from "../data/items";
import { AudioManager } from "../systems/AudioManager";
import { AchievementSystem } from "../systems/AchievementSystem";
import { CraftingSystem } from "../systems/CraftingSystem";
import { InventorySystem } from "../systems/InventorySystem";
import { QuestSystem } from "../systems/QuestSystem";
import { SaveSystem, type SaveData } from "../systems/SaveSystem";
import { TerminalSystem } from "../systems/TerminalSystem";
import type { Interactable } from "../objects/Interactable";
import { Player } from "../objects/Player";
import { ResourceNode } from "../objects/ResourceNode";
import { TerminalObject } from "../objects/TerminalObject";
import { CraftingPanel } from "../ui/CraftingPanel";
import { Hud } from "../ui/Hud";
import { TerminalOverlay } from "../ui/TerminalOverlay";
import { Toast } from "../ui/Toast";

type ResourceConfig = {
  id: string;
  itemId: ItemId;
  x: number;
  y: number;
};

type TerrainTile = "W" | "S" | "G" | "F" | "R";
type CardinalDirection = "top" | "bottom" | "left" | "right";
type CornerDirection = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private obstacles!: Phaser.Physics.Arcade.StaticGroup;
  private interactables: Interactable[] = [];
  private nearest?: Interactable;
  private interactKey!: Phaser.Input.Keyboard.Key;
  private craftKey!: Phaser.Input.Keyboard.Key;
  private escapeKey!: Phaser.Input.Keyboard.Key;
  private save!: SaveData;
  private inventory!: InventorySystem;
  private crafting!: CraftingSystem;
  private quests!: QuestSystem;
  private achievements!: AchievementSystem;
  private audio!: AudioManager;
  private terminalSystem!: TerminalSystem;
  private terminalOverlay!: TerminalOverlay;
  private craftingPanel!: CraftingPanel;
  private terminalObject!: TerminalObject;
  private hud!: Hud;
  private toast!: Toast;
  private mutedButton!: HTMLButtonElement;
  private readonly tileSize = 64;
  private readonly terrainOriginY = 80;
  private readonly terrainRows: string[] = [
    "WWWSSSSSSSSSSSSSSWWW",
    "WWSSGGGGGGGGGGGGSSWW",
    "WWSGGGGGGGGGGGGGGSWW",
    "WWSGGGFFFFFGGGRRRSWW",
    "WWSGGGFFFFFGGGRRRSWW",
    "WWSGGGGFFFFGGGRRRSWW",
    "WWSGGGGGGGGGGGGGGSWW",
    "WWSSGGGGGGGGGGGGSSWW",
    "WWWSSSGGGGGGGGSSSWWW",
    "WWWWWSSSSSSSSSSWWWWW",
  ];

  constructor() {
    super("GameScene");
  }

  create(): void {
    this.save = SaveSystem.load();
    this.inventory = new InventorySystem(this.save.inventory);
    this.achievements = new AchievementSystem(this.save.achievements);
    this.audio = new AudioManager(this.save.muted, this.save.volume);
    this.crafting = new CraftingSystem(this.inventory);
    this.quests = new QuestSystem(
      this.inventory,
      () => this.save.terminalRepaired,
      () => this.save.nodeRestored,
    );
    this.terminalSystem = new TerminalSystem(
      () => this.save.terminalRepaired,
      () => this.save.nodeRestored,
      () => this.restoreNode(),
      this.achievements,
    );

    this.drawIsland();
    this.createObstacles();
    this.createObjects();

    const [spawnX, spawnY] = this.tileCenter(4, 6);
    this.player = new Player(this, spawnX, spawnY);
    this.physics.add.collider(this.player, this.obstacles);
    this.cameras.main.setBounds(0, 0, 1280, 720);
    this.physics.world.setBounds(0, 0, 1280, 720);
    this.player.setCollideWorldBounds(true);

    this.hud = new Hud(this);
    this.toast = new Toast(this);
    this.createHtmlUi();
    this.registerInput();
    this.registerPersistence();
    this.installDevHarness();
    this.refreshHud();
    this.scale.on("resize", this.handleResize, this);
    this.handleResize({ width: this.scale.width, height: this.scale.height } as Phaser.Structs.Size);
  }

  update(): void {
    const menuOpen = this.terminalOverlay.getOpen() || this.craftingPanel.getOpen();
    this.player.setMovementEnabled(!menuOpen);
    this.player.update();
    this.player.setDepth(this.player.y);
    this.updateNearestInteractable();
  }

  private drawIsland(): void {
    this.terrainRows.forEach((row, rowIndex) => {
      [...row].forEach((tile, colIndex) => {
        const [x, y] = this.tileCenter(colIndex, rowIndex);
        const terrain = this.terrainForTile(tile as TerrainTile, colIndex, rowIndex);
        this.add
          .image(x, y, terrain.texture)
          .setDisplaySize(this.tileSize, this.tileSize)
          .setFlipX(terrain.flipX)
          .setFlipY(terrain.flipY)
          .setDepth(-20);
      });
    });

    this.addTerrainTransitions();
    this.addOrganicTerrainDetail();
  }

  private terrainForTile(
    tile: TerrainTile,
    col: number,
    row: number,
  ): { texture: string; flipX: boolean; flipY: boolean } {
    if (tile === "W") {
      const above = this.isLand(col, row - 1);
      const below = this.isLand(col, row + 1);
      const left = this.isLand(col - 1, row);
      const right = this.isLand(col + 1, row);
      if (below) return { texture: "terrain-shore-horizontal", flipX: false, flipY: false };
      if (above) return { texture: "terrain-shore-horizontal", flipX: false, flipY: true };
      if (right) return { texture: "terrain-shore-vertical", flipX: false, flipY: false };
      if (left) return { texture: "terrain-shore-vertical", flipX: true, flipY: false };
      return { texture: "terrain-water-deep", flipX: false, flipY: false };
    }
    if (tile === "S") return { texture: "terrain-sand", flipX: false, flipY: false };
    if (tile === "F") return { texture: "terrain-forest-grass", flipX: false, flipY: false };
    if (tile === "R") {
      return {
        texture: row === 4 && col === 13 ? "terrain-ruin-signal" : "terrain-ruin-ground",
        flipX: false,
        flipY: false,
      };
    }
    return {
      texture: (col * 7 + row * 3) % 9 === 0 ? "terrain-grass-flowers" : "terrain-grass",
      flipX: false,
      flipY: false,
    };
  }

  private isLand(col: number, row: number): boolean {
    const tile = this.terrainRows[row]?.[col];
    return tile !== undefined && tile !== "W";
  }

  private addTerrainTransitions(): void {
    this.terrainRows.forEach((row, rowIndex) => {
      [...row].forEach((tile, colIndex) => {
        const current = tile as TerrainTile;
        if (current === "G" || current === "F") {
          this.addTransitionFamily("sand-over-grass", colIndex, rowIndex, (neighbor) => neighbor === "S");
        }
        if (current === "S") {
          this.addTransitionFamily(
            "grass-over-sand",
            colIndex,
            rowIndex,
            (neighbor) => neighbor === "G" || neighbor === "F",
          );
          this.addTransitionFamily("water-over-sand", colIndex, rowIndex, (neighbor) => neighbor === "W");
        }
        if (current === "W") {
          this.addTransitionFamily("sand-over-water", colIndex, rowIndex, (neighbor) => neighbor === "S");
        }
      });
    });
  }

  private addTransitionFamily(
    family: "sand-over-grass" | "grass-over-sand" | "sand-over-water" | "water-over-sand",
    col: number,
    row: number,
    shouldBlend: (neighbor: TerrainTile | undefined) => boolean,
  ): void {
    const cardinal: Array<[CardinalDirection, number, number]> = [
      ["top", 0, -1],
      ["bottom", 0, 1],
      ["left", -1, 0],
      ["right", 1, 0],
    ];
    cardinal.forEach(([direction, dx, dy]) => {
      if (shouldBlend(this.getTerrain(col + dx, row + dy))) {
        this.addTransition(`transition-${family}-${direction}`, col, row, direction);
      }
    });

    const corners: Array<[CornerDirection, number, number, CardinalDirection, CardinalDirection]> = [
      ["top-left", -1, -1, "top", "left"],
      ["top-right", 1, -1, "top", "right"],
      ["bottom-left", -1, 1, "bottom", "left"],
      ["bottom-right", 1, 1, "bottom", "right"],
    ];
    corners.forEach(([corner, dx, dy, first, second]) => {
      const diagonal = shouldBlend(this.getTerrain(col + dx, row + dy));
      const adjacentA = shouldBlend(this.getTerrain(col + (dx === 0 ? 0 : dx), row));
      const adjacentB = shouldBlend(this.getTerrain(col, row + (dy === 0 ? 0 : dy)));
      if (diagonal || (adjacentA && adjacentB)) {
        this.addTransition(`transition-${family}-${corner}`, col, row, first, second);
      }
    });
  }

  private addTransition(texture: string, col: number, row: number, ...directions: string[]): void {
    const [x, y] = this.tileCenter(col, row);
    const edgePriority = directions.some((direction) => direction.includes("water")) ? 0 : 1;
    this.add.image(x, y, texture).setDisplaySize(this.tileSize, this.tileSize).setDepth(-14 + edgePriority);
  }

  private getTerrain(col: number, row: number): TerrainTile | undefined {
    return this.terrainRows[row]?.[col] as TerrainTile | undefined;
  }

  private addOrganicTerrainDetail(): void {
    this.terrainRows.forEach((row, rowIndex) => {
      [...row].forEach((tile, colIndex) => {
        const terrain = tile as TerrainTile;
        const [x, y] = this.tileCenter(colIndex, rowIndex);
        const seed = this.hashTile(colIndex, rowIndex);

        if (terrain === "G" || terrain === "F") {
          this.addPatch(
            `terrain-${terrain === "F" ? "forest" : "grass"}-patch-${(seed % (terrain === "F" ? 4 : 6)) + 1}`,
            x + ((seed % 23) - 11),
            y + (((seed >> 3) % 23) - 11),
            0.68 + (seed % 4) * 0.05,
            -6,
            seed,
          );

          if (seed % 3 === 0) {
            this.addPatch(
              `terrain-flower-cluster-${(seed % 8) + 1}`,
              x + (((seed >> 4) % 48) - 24),
              y + (((seed >> 8) % 38) - 19),
              0.72,
              -5,
              seed >> 2,
            );
          }
        }

        if (terrain === "S" && seed % 2 === 0) {
          this.addPatch(
            `terrain-sand-scuff-${(seed % 4) + 1}`,
            x + ((seed % 25) - 12),
            y + (((seed >> 5) % 25) - 12),
            0.7,
            -7,
            seed,
          );
        }

        if (terrain === "W" && this.hasNeighborType(colIndex, rowIndex, "S") && seed % 2 === 0) {
          this.addPatch(
            `terrain-shallows-wash-${(seed % 3) + 1}`,
            x + ((seed % 17) - 8),
            y + (((seed >> 4) % 17) - 8),
            0.78,
            -13,
            seed,
          );
        }

        this.addBoundaryPatch(colIndex, rowIndex, terrain, seed);
      });
    });
  }

  private addBoundaryPatch(col: number, row: number, terrain: TerrainTile, seed: number): void {
    const neighbors: Array<[number, number]> = [
      [1, 0],
      [0, 1],
    ];
    neighbors.forEach(([dx, dy], index) => {
      const neighbor = this.getTerrain(col + dx, row + dy);
      if (!neighbor || neighbor === terrain) return;
      if (!this.shouldSoftenBoundary(terrain, neighbor)) return;
      const [x, y] = this.tileCenter(col, row);
      const texture =
        terrain === "W" || neighbor === "W"
          ? `terrain-shallows-wash-${((seed + index) % 3) + 1}`
          : terrain === "S" || neighbor === "S"
            ? `terrain-sand-scuff-${((seed + index) % 4) + 1}`
            : `terrain-grass-patch-${((seed + index) % 6) + 1}`;
      this.addPatch(
        texture,
        x + dx * this.tileSize * 0.5,
        y + dy * this.tileSize * 0.5,
        0.82,
        -4,
        seed + index * 13,
      );
    });
  }

  private shouldSoftenBoundary(a: TerrainTile, b: TerrainTile): boolean {
    const pair = new Set([a, b]);
    return (
      (pair.has("G") && pair.has("S")) ||
      (pair.has("F") && pair.has("G")) ||
      (pair.has("F") && pair.has("S")) ||
      (pair.has("S") && pair.has("W"))
    );
  }

  private addPatch(texture: string, x: number, y: number, scale: number, depth: number, seed: number): void {
    this.add
      .image(x, y, texture)
      .setScale(scale)
      .setAlpha(0.82)
      .setAngle((seed % 3) * 90)
      .setFlipX(seed % 2 === 0)
      .setFlipY(seed % 5 === 0)
      .setDepth(depth);
  }

  private hasNeighborType(col: number, row: number, target: TerrainTile): boolean {
    return [
      this.getTerrain(col - 1, row),
      this.getTerrain(col + 1, row),
      this.getTerrain(col, row - 1),
      this.getTerrain(col, row + 1),
    ].includes(target);
  }

  private hashTile(col: number, row: number): number {
    return Math.abs((col + 11) * 928371 + (row + 17) * 689287) % 9973;
  }

  private tileCenter(col: number, row: number): [number, number] {
    return [col * this.tileSize + this.tileSize / 2, this.terrainOriginY + row * this.tileSize + this.tileSize / 2];
  }

  private createObstacles(): void {
    this.obstacles = this.physics.add.staticGroup();

    this.addWaterCollisions();

    [
      [6, 2],
      [7, 2],
      [5, 3],
      [12, 1],
      [13, 2],
      [14, 1],
      [5, 5],
      [14, 6],
      [15, 6],
    ].forEach(([col, row]) => this.addGridObstacleSprite("tree", col, row, 24, 18, 6, 25));

    [
      [9, 7],
      [10, 7],
      [11, 7],
      [16, 4],
      [3, 3],
    ].forEach(([col, row]) => this.addGridObstacleSprite("rock", col, row, 28, 18, 6, 12));

    this.addGridObstacleSprite("cave-wall", 13, 3, 62, 34, 1, 9);
  }

  private addWaterCollisions(): void {
    this.terrainRows.forEach((row, rowIndex) => {
      [...row].forEach((tile, colIndex) => {
        if (tile !== "W") return;
        const [x, y] = this.tileCenter(colIndex, rowIndex);
        this.obstacles.add(this.add.zone(x, y, this.tileSize, this.tileSize));
      });
    });
  }

  private addGridObstacleSprite(
    texture: string,
    col: number,
    row: number,
    bodyWidth: number,
    bodyHeight: number,
    offsetX: number,
    offsetY: number,
  ): void {
    const [x, y] = this.tileCenter(col, row);
    this.addObstacleSprite(texture, x, y, bodyWidth, bodyHeight, offsetX, offsetY);
  }

  private addObstacleSprite(
    texture: string,
    x: number,
    y: number,
    bodyWidth: number,
    bodyHeight: number,
    offsetX: number,
    offsetY: number,
  ): void {
    const sprite = this.physics.add.staticSprite(x, y, texture);
    const scaleByTexture: Record<string, number> = {
      tree: 0.24,
      rock: 0.27,
      "cave-wall": 0.36,
    };
    sprite.setScale(scaleByTexture[texture] ?? 1);
    sprite.setDepth(y);
    sprite.body!.setSize(bodyWidth, bodyHeight);
    sprite.body!.setOffset(offsetX, offsetY);
    sprite.refreshBody();
    this.obstacles.add(sprite);
  }

  private createObjects(): void {
    const resources: ResourceConfig[] = [
      this.resourceAt("driftwood-1", "driftwood", 3, 7),
      this.resourceAt("driftwood-2", "driftwood", 5, 8),
      this.resourceAt("driftwood-3", "driftwood", 16, 7),
      this.resourceAt("fiber-1", "fiber", 7, 5),
      this.resourceAt("fiber-2", "fiber", 11, 5),
      this.resourceAt("scrap-1", "scrap", 12, 4),
      this.resourceAt("scrap-2", "scrap", 14, 4),
      this.resourceAt("scrap-3", "scrap", 13, 5),
      this.resourceAt("scrap-4", "scrap", 15, 4),
      this.resourceAt("berries-1", "berries", 8, 3),
      this.resourceAt("signal-shard-1", "signalShard", 13, 2),
    ];

    resources.forEach((resource) => {
      const node = new ResourceNode(
        this,
        resource.id,
        resource.itemId,
        resource.x,
        resource.y,
        `resource-${resource.itemId}`,
        (collected) => this.collectResource(collected),
      );
      if (this.save.collectedNodes.includes(resource.id)) node.markCollected();
      this.interactables.push(node);
    });

    this.terminalObject = new TerminalObject(
      this,
      this.tileCenter(13, 4)[0],
      this.tileCenter(13, 4)[1],
      () => this.save.terminalRepaired,
      () => this.inventory.get("terminalRepairKit") > 0,
      () => this.repairTerminal(),
      () => this.openTerminal(),
    );
    this.terminalObject.refreshTexture();
    this.interactables.push(this.terminalObject);
  }

  private resourceAt(id: string, itemId: ItemId, col: number, row: number): ResourceConfig {
    const [x, y] = this.tileCenter(col, row);
    return { id, itemId, x, y };
  }

  private createHtmlUi(): void {
    this.craftingPanel = new CraftingPanel(this.crafting, this.inventory, (recipe) => {
      this.audio.playCraft();
      this.toast.show(`Crafted ${items[recipe.output].name}`);
      this.persist();
      this.refreshHud();
    }, () => undefined);

    this.terminalOverlay = new TerminalOverlay(
      this.terminalSystem,
      () => undefined,
      () => this.audio.playTerminalKey(),
      () => this.audio.playTerminalError(),
      () => {
        this.audio.playTerminalSuccess();
        this.persist();
        this.refreshHud();
      },
    );

    this.mutedButton = document.createElement("button");
    this.mutedButton.className = "mute-button";
    this.mutedButton.type = "button";
    this.mutedButton.title = "Toggle audio";
    document.body.appendChild(this.mutedButton);
    this.updateMuteButton();
    this.mutedButton.addEventListener("click", () => {
      this.audio.setMuted(!this.audio.isMuted());
      this.save.muted = this.audio.isMuted();
      this.updateMuteButton();
      this.persist();
    });
  }

  private registerInput(): void {
    this.interactKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.craftKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.C);
    this.escapeKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

    this.interactKey.on("down", () => {
      if (this.terminalOverlay.getOpen() || this.craftingPanel.getOpen()) return;
      this.nearest?.interact();
      this.refreshHud();
    });

    this.craftKey.on("down", () => {
      if (!this.terminalOverlay.getOpen()) this.craftingPanel.toggle();
    });

    this.escapeKey.on("down", () => {
      if (this.craftingPanel.getOpen()) this.craftingPanel.close();
      if (this.terminalOverlay.getOpen()) this.terminalOverlay.close();
    });
  }

  private registerPersistence(): void {
    this.inventory.onChange(() => {
      this.save.inventory = this.inventory.snapshot();
      this.persist();
      this.refreshHud();
    });
    this.achievements.onUnlock((achievementId) => {
      this.save.achievements = this.achievements.snapshot();
      this.audio.playAchievement();
      this.toast.show(`Achievement unlocked: ${achievementId}`);
      this.persist();
    });
  }

  private collectResource(node: ResourceNode): void {
    this.inventory.add(node.itemId, 1);
    this.save.collectedNodes = [...new Set([...this.save.collectedNodes, node.id])];
    this.audio.playPickup();
    this.toast.show(`Picked up ${items[node.itemId].name}`);
    this.persist();
  }

  private repairTerminal(): void {
    if (!this.inventory.remove("terminalRepairKit", 1)) return;
    this.save.terminalRepaired = true;
    this.terminalObject.refreshTexture();
    this.audio.playCraft();
    this.toast.show("Terminal repaired");
    this.persist();
  }

  private openTerminal(): void {
    this.audio.playTerminalOpen();
    this.terminalOverlay.open();
  }

  private restoreNode(): void {
    this.save.nodeRestored = true;
    this.persist();
  }

  private updateNearestInteractable(): void {
    let nearest: Interactable | undefined;
    let nearestDistance = 58;
    this.interactables.forEach((interactable) => {
      if (!interactable.isAvailable()) return;
      const distance = Phaser.Math.Distance.BetweenPoints(this.player, interactable.getPosition());
      if (distance < nearestDistance) {
        nearest = interactable;
        nearestDistance = distance;
      }
    });
    this.nearest = nearest;
    this.hud.showPrompt(nearest?.prompt);
  }

  private refreshHud(): void {
    this.hud?.updateInventory(this.inventory.snapshot());
    this.hud?.updateObjective(this.quests.current().objective);
  }

  private persist(): void {
    this.save.inventory = this.inventory.snapshot();
    this.save.achievements = this.achievements.snapshot();
    this.save.muted = this.audio.isMuted();
    this.save.volume = this.audio.getVolume();
    SaveSystem.save(this.save);
  }

  private updateMuteButton(): void {
    this.mutedButton.textContent = this.audio.isMuted() ? "Muted" : "Audio";
  }

  private handleResize(size: Phaser.Structs.Size): void {
    this.hud?.resize(size.width, size.height);
    this.toast?.resize(size.width);
  }

  private installDevHarness(): void {
    if (!import.meta.env.DEV) return;
    const debugApi = {
      snapshot: () => ({
        inventory: this.inventory.snapshot(),
        terminalRepaired: this.save.terminalRepaired,
        nodeRestored: this.save.nodeRestored,
        achievements: this.achievements.snapshot(),
        collectedNodes: this.save.collectedNodes,
        objective: this.quests.current().objective,
        player: { x: Math.round(this.player.x), y: Math.round(this.player.y) },
      }),
      setPlayerPosition: (x: number, y: number) => {
        this.player.setPosition(x, y);
      },
      interactNearest: () => {
        this.updateNearestInteractable();
        this.nearest?.interact();
        this.refreshHud();
      },
      runCommand: (command: string) => this.terminalSystem.execute(command),
      resetSave: () => {
        SaveSystem.reset();
        window.location.reload();
      },
    };
    window.__signalIslandDebug = debugApi;
    document.addEventListener("signal-island-debug", (event) => {
      const detail = (event as CustomEvent<{ action: string; x?: number; y?: number; command?: string }>).detail;
      if (!detail) return;
      let result: unknown;
      if (detail.action === "snapshot") result = debugApi.snapshot();
      if (detail.action === "setPlayerPosition" && detail.x !== undefined && detail.y !== undefined) {
        result = debugApi.setPlayerPosition(detail.x, detail.y);
      }
      if (detail.action === "interactNearest") result = debugApi.interactNearest();
      if (detail.action === "runCommand" && detail.command) result = debugApi.runCommand(detail.command);
      document.body.dataset.signalIslandDebugResult = JSON.stringify(result ?? null);
    });
    this.createDevControls(debugApi);
  }

  private createDevControls(debugApi: NonNullable<Window["__signalIslandDebug"]>): void {
    const root = document.createElement("div");
    root.id = "signal-island-dev-controls";
    root.style.cssText =
      "position:fixed;left:0;top:0;z-index:9999;opacity:0;width:160px;height:120px;overflow:hidden;";
    root.innerHTML = `
      <input id="signal-dev-x" />
      <input id="signal-dev-y" />
      <input id="signal-dev-command" />
      <textarea id="signal-dev-result"></textarea>
      <button id="signal-dev-set-position" type="button">set-position</button>
      <button id="signal-dev-interact" type="button">interact</button>
      <button id="signal-dev-command-run" type="button">command</button>
      <button id="signal-dev-snapshot" type="button">snapshot</button>
    `;
    document.body.appendChild(root);
    const xInput = document.getElementById("signal-dev-x") as HTMLInputElement;
    const yInput = document.getElementById("signal-dev-y") as HTMLInputElement;
    const commandInput = document.getElementById("signal-dev-command") as HTMLInputElement;
    const result = document.getElementById("signal-dev-result") as HTMLTextAreaElement;
    const write = (value: unknown) => {
      const serialized = JSON.stringify(value ?? null);
      result.value = serialized;
      result.textContent = serialized;
    };
    document.getElementById("signal-dev-set-position")!.addEventListener("click", () => {
      write(debugApi.setPlayerPosition(Number(xInput.value), Number(yInput.value)));
    });
    document.getElementById("signal-dev-interact")!.addEventListener("click", () => {
      write(debugApi.interactNearest());
    });
    document.getElementById("signal-dev-command-run")!.addEventListener("click", () => {
      write(debugApi.runCommand(commandInput.value));
    });
    document.getElementById("signal-dev-snapshot")!.addEventListener("click", () => {
      write(debugApi.snapshot());
    });
  }
}

declare global {
  interface Window {
    __signalIslandDebug?: {
      snapshot: () => unknown;
      setPlayerPosition: (x: number, y: number) => void;
      interactNearest: () => void;
      runCommand: (command: string) => unknown;
      resetSave: () => void;
    };
  }
}
