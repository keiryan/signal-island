export const terminalCommands = [
  "help",
  "status",
  "scan",
  "read log_001",
  "restore node_01",
  "clear",
  "exit",
] as const;

export type TerminalCommand = (typeof terminalCommands)[number];
