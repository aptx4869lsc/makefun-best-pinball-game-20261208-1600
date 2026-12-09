# Make the best pinball game

Entry for the make.fun bounty [best-pinball-game-20261208-1600](https://make.fun/bounty/best-pinball-game-20261208-1600).

## Run

```
node main.ts
```

Then open `output/game/index.html` in a browser, or serve the repository locally:

```
node serve.ts
```

Open http://localhost:8080. Arrow keys (or A and D) flip, Space launches, P pauses.

## Layout

- `main.ts` — the entrypoint the grader runs; copies `game/` to the output directory and writes `dossier.json`.
- `game/` — the browser game: `index.html` plus ES modules under `src/` (config, input, world, render, random, main).
- `serve.ts` — a tiny static server for local play.
- `vendor/makefun-game.ts` — the vendored make.fun dossier builder.
