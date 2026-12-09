# Make the best pinball game

Entry for the make.fun bounty [best-pinball-game-20261208-1600](https://make.fun/bounty/best-pinball-game-20261208-1600).

## Run

```
node main.ts
```

That copies `game/` into the output directory and writes `dossier.json`. To play the game locally:

```
node serve.ts
```

then open http://localhost:8080. Left/right arrows (or A/D) flip, Space launches, P pauses.

## Layout

- `main.ts` — entry point the grader runs
- `game/` — the browser game (static files, no build step)
- `serve.ts` — local static server
- `vendor/makefun-game.ts` — vendored dossier helper

## License

MIT. See [LICENSE](LICENSE).
