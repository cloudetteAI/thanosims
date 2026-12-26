# TerraNova

A standalone, mobile-first 2030 world strategy simulator. Complete a required World Charter, then run a SimCity-style quarter loop: solve domain scenarios, resolve advisor dispatches, and keep Happiness, Health, Investment, and the resource pool in balance.

## What you can do

- On a fresh session, play or skip the one-time Cyborg Cloudette TerraNova intro video on a white pop-out card over the command-center war room, then complete the required three-step World Charter. Scope, doctrine, starting heat, difficulty, resource lock, and one strategic bet are all required.
- After launch, use the 2030 Q1 clock to Play, Pause, or advance Next Quarter. Reloads return to the live charter until New Game is chosen.
- Choose exactly one emulation scope: Global, Country, or Habitat.
- Tap the Active Emulation bar or its Customize button to open a world-specific pop-out: seal global regions, pick a country and border, or retask habitat decks. The same controls stay in sync on the Scope & Boundaries tab.
- Tap the Heat tile to open a focused decision-heat pop-out with Measured, Bold, and Aggressive presets.
- Watch the live holographic viewport immediately below that selector: a rotatable globe with sealable zones, a cartographic region map with preset or drawn borders, or a spaceship / silo / orbital cutaway with editable decks.
- See refined 2030 human silhouettes moving through open regions and habitat decks.
- Tune the world from a tabbed command deck with toggles, sliders, dropdowns, and telemetry tables.
- Solve 15 domain scenarios. Each response drains a fixed Compute, Power, Capital, and Talent pool for the active scope, and moves Happiness, Health, and Investment. Filter by domain or solved status, customize response costs, and add future resources when the pool is tight.
- If any resource is fully drained or over-allocated, TerraNova flags that scenario solutions need adjustment.
- Compare live radar scores against a pinned baseline rendition.
- Save named renditions in this browser and compare them side by side.
- Write a custom scenario twist and tag which radar it boosts.

## Privacy

This prototype uses synthetic local data only. There are no external APIs, analytics, or accounts. Saved renditions and the current mix live in `localStorage` in this browser. Existing Clean Slate sessions migrate automatically to TerraNova keys. Use **Reset and clear local data** to wipe them.

## Develop

```bash
npm install
npm run dev
```

`npm run dev` uses Vite's module graph. The production Content Security Policy in `index.html` is strict (`script-src 'self'; style-src 'self'`). Verify the shipped app with:

```bash
npm run build
npm run preview
```

## Build

```bash
npm run build
```

The production files are written to `dist/`. Vite uses `base: "./"` so the same build loads correctly from a GitHub Pages project path such as `https://cloudetteai.github.io/thanosims/`.

## GitHub Pages

Pushes to `main` run `.github/workflows/deploy.yml`. The workflow installs dependencies, builds the static site, and deploys `dist/` with GitHub Pages. In the repository settings, set Pages source to **GitHub Actions**.
