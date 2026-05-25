import { items } from "../data/items";
import type { Recipe } from "../data/recipes";
import type { CraftingSystem } from "../systems/CraftingSystem";
import type { InventorySystem } from "../systems/InventorySystem";

export class CraftingPanel {
  private root: HTMLDivElement;
  private list: HTMLDivElement;
  private isOpen = false;

  constructor(
    private crafting: CraftingSystem,
    private inventory: InventorySystem,
    private onCraft: (recipe: Recipe) => void,
    private onClose: () => void,
  ) {
    this.root = document.createElement("div");
    this.root.className = "crafting-panel";
    this.root.innerHTML = `
      <section class="crafting-card" role="dialog" aria-label="Crafting">
        <div class="crafting-header">
          <h2>Crafting</h2>
          <button type="button" data-close>Close</button>
        </div>
        <div class="crafting-list"></div>
      </section>
    `;
    document.body.appendChild(this.root);
    this.list = this.root.querySelector(".crafting-list")!;
    this.root.querySelector("[data-close]")!.addEventListener("click", () => this.close());
    this.root.addEventListener("click", (event) => {
      if (event.target === this.root) this.close();
    });
    this.inventory.onChange(() => this.render());
  }

  open(): void {
    this.isOpen = true;
    this.root.classList.add("is-open");
    this.render();
  }

  close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.root.classList.remove("is-open");
    this.onClose();
  }

  toggle(): void {
    this.isOpen ? this.close() : this.open();
  }

  getOpen(): boolean {
    return this.isOpen;
  }

  private render(): void {
    if (!this.list) return;
    this.list.innerHTML = "";
    this.crafting.getRecipes().forEach((recipe) => {
      const row = document.createElement("article");
      row.className = "recipe-row";
      const missing = Object.entries(recipe.ingredients)
        .map(([itemId, amount]) => {
          const item = items[itemId as keyof typeof items];
          const owned = this.inventory.get(item.id);
          return `${item.name} ${owned}/${amount}`;
        })
        .join("  |  ");
      row.innerHTML = `
        <div>
          <h3>${items[recipe.output].name}</h3>
          <p>${missing}</p>
        </div>
        <button type="button" data-recipe-id="${recipe.id}">${this.crafting.canCraft(recipe) ? "Craft" : "Missing"}</button>
      `;
      const button = row.querySelector("button")!;
      button.disabled = !this.crafting.canCraft(recipe);
      button.addEventListener("click", () => {
        if (this.crafting.craft(recipe.id)) {
          this.onCraft(recipe);
          this.render();
        }
      });
      this.list.appendChild(row);
    });
  }
}
