import type { TerminalSystem } from "../systems/TerminalSystem";

export class TerminalOverlay {
  private root: HTMLDivElement;
  private output: HTMLDivElement;
  private input: HTMLInputElement;
  private openState = false;

  constructor(
    private terminal: TerminalSystem,
    private onClose: () => void,
    private onKey: () => void,
    private onError: () => void,
    private onSuccess: () => void,
  ) {
    this.root = document.createElement("div");
    this.root.className = "terminal-overlay";
    this.root.innerHTML = `
      <section class="terminal-window" role="dialog" aria-label="Signal terminal">
        <div class="terminal-title">
          <span>SIGNAL ISLAND // NODE ACCESS</span>
          <span>ESC to close</span>
        </div>
        <div class="terminal-output"></div>
        <label class="terminal-entry">
          <span>&gt;</span>
          <input autocomplete="off" spellcheck="false" />
        </label>
      </section>
    `;
    document.body.appendChild(this.root);
    this.output = this.root.querySelector(".terminal-output")!;
    this.input = this.root.querySelector("input")!;
    this.input.addEventListener("keydown", (event) => this.handleKeyDown(event));
  }

  open(): void {
    this.openState = true;
    this.root.classList.add("is-open");
    if (!this.output.textContent) {
      this.write(["boot handshake restored.", "type help for command list."]);
    }
    window.setTimeout(() => this.input.focus(), 0);
  }

  close(): void {
    if (!this.openState) return;
    this.openState = false;
    this.root.classList.remove("is-open");
    this.input.blur();
    this.onClose();
  }

  getOpen(): boolean {
    return this.openState;
  }

  private handleKeyDown(event: KeyboardEvent): void {
    event.stopPropagation();
    if (event.key === "Escape") {
      event.preventDefault();
      this.close();
      return;
    }

    if (event.key !== "Enter") return;
    event.preventDefault();
    const command = this.input.value;
    this.input.value = "";
    this.onKey();
    this.write([`> ${command}`]);
    const result = this.terminal.execute(command);
    if (result.clear) {
      this.output.innerHTML = "";
      return;
    }
    if (result.lines.length) this.write(result.lines);
    if (result.error) this.onError();
    if (result.success) this.onSuccess();
    if (result.close) window.setTimeout(() => this.close(), 120);
  }

  private write(lines: string[]): void {
    const block = document.createElement("div");
    block.textContent = lines.join("\n");
    this.output.appendChild(block);
    this.output.scrollTop = this.output.scrollHeight;
  }
}
