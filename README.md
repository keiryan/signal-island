# Signal Island

A small browser-playable prototype for a cozy top-down pixel survival game with a hidden terminal mystery layer. Built with Phaser, Vite, and TypeScript.

## Setup

```bash
npm install
npm run dev
```

Open the local Vite URL shown in the terminal, usually `http://localhost:5173`.

## Controls

- `WASD` / Arrow Keys: Move
- `E`: Interact or collect nearby objects
- `C`: Open or close crafting
- `Escape`: Close crafting or terminal
- `Enter`: Submit terminal command while terminal input is focused
- Audio button: Toggle placeholder audio beeps

## Implemented Prototype Loop

- Explore a compact top-down island with beach, forest, ruin/cave, water boundaries, trees, rocks, and cave wall collisions.
- Collect resource nodes: Driftwood, Fiber, Scrap, Berries, and Signal Shard.
- Craft:
  - Signal Antenna: 3 Driftwood, 2 Scrap, 1 Signal Shard
  - Field Battery: 2 Scrap, 2 Fiber
  - Terminal Repair Kit: 1 Signal Antenna, 1 Field Battery
- Repair the broken terminal with the Terminal Repair Kit.
- Open an HTML terminal overlay and run fictional commands:
  - `help`
  - `status`
  - `scan`
  - `read log_001`
  - `restore node_01`
  - `clear`
  - `exit`
- Restore Node 01 to unlock the first mystery message:

```text
SIGNAL RESTORED
NODE 01: ONLINE
MESSAGE FRAGMENT:
"THE ISLAND IS LISTENING."
fragment_id: GLASSWAVE_01
```

- Unlocks local achievement `FIRST_SIGNAL`.
- Saves inventory, collected resources, terminal state, node state, achievements, and mute state to `localStorage`.

## Notes

Current character, prop, terminal, cave, resource, tree, rock, ground, and water art uses original AI-generated pixel-art assets saved under `public/assets/sprites` and `public/assets/terrain`. Phaser still generates a tiny helper shadow texture in code. There are no backend services, accounts, payment flows, multiplayer systems, procedural generation, combat, or real hacking mechanics in this prototype.

## Recommended Next Steps

- Replace generated placeholders with a small original tileset and character sprites.
- Add a proper tilemap workflow through Tiled or LDtk.
- Add more terminal logs and gated island areas after `FIRST_SIGNAL`.
- Add touch controls for mobile browsers.
- Add a deployment target such as Netlify, Vercel, or GitHub Pages.
