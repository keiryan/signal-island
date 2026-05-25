import { recipes, type Recipe } from "../data/recipes";
import type { InventorySystem } from "./InventorySystem";

export class CraftingSystem {
  constructor(private inventory: InventorySystem) {}

  getRecipes(): Recipe[] {
    return recipes;
  }

  canCraft(recipe: Recipe): boolean {
    return this.inventory.has(recipe.ingredients);
  }

  craft(recipeId: string): boolean {
    const recipe = recipes.find((candidate) => candidate.id === recipeId);
    if (!recipe || !this.canCraft(recipe)) return false;
    this.inventory.spend(recipe.ingredients);
    this.inventory.add(recipe.output, recipe.outputCount);
    return true;
  }
}
