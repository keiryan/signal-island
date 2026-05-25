export type AchievementListener = (achievementId: string) => void;

export class AchievementSystem {
  private achievements: Set<string>;
  private listeners = new Set<AchievementListener>();

  constructor(initial: string[] = []) {
    this.achievements = new Set(initial);
  }

  unlock(achievementId: string): boolean {
    if (this.achievements.has(achievementId)) return false;
    this.achievements.add(achievementId);
    this.listeners.forEach((listener) => listener(achievementId));
    return true;
  }

  has(achievementId: string): boolean {
    return this.achievements.has(achievementId);
  }

  snapshot(): string[] {
    return [...this.achievements];
  }

  onUnlock(listener: AchievementListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}
