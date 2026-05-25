export class AudioManager {
  private context?: AudioContext;
  private muted: boolean;
  private volume: number;

  constructor(initialMuted = false, initialVolume = 0.45) {
    this.muted = initialMuted;
    this.volume = initialVolume;
  }

  playPickup(): void {
    this.beep(640, 0.055, "triangle");
  }

  playCraft(): void {
    this.beep(420, 0.08, "square");
    window.setTimeout(() => this.beep(680, 0.08, "triangle"), 80);
  }

  playTerminalOpen(): void {
    this.beep(180, 0.08, "sawtooth");
  }

  playTerminalKey(): void {
    this.beep(520, 0.025, "square");
  }

  playTerminalError(): void {
    this.beep(120, 0.12, "sawtooth");
  }

  playTerminalSuccess(): void {
    [440, 660, 880].forEach((tone, index) => {
      window.setTimeout(() => this.beep(tone, 0.08, "triangle"), index * 90);
    });
  }

  playAchievement(): void {
    [523, 659, 784, 1046].forEach((tone, index) => {
      window.setTimeout(() => this.beep(tone, 0.07, "triangle"), index * 75);
    });
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  setVolume(volume: number): void {
    this.volume = Math.min(1, Math.max(0, volume));
  }

  getVolume(): number {
    return this.volume;
  }

  private ensureContext(): AudioContext | undefined {
    if (this.muted) return undefined;
    this.context ??= new AudioContext();
    return this.context;
  }

  private beep(frequency: number, duration: number, type: OscillatorType): void {
    const context = this.ensureContext();
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.value = this.volume * 0.12;
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
    oscillator.stop(context.currentTime + duration);
  }
}
