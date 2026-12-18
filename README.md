# emberfall-ashen-court

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Jov3c/emberfall-ashen-court/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Jov3c/emberfall-ashen-court/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**EMBERFALL — Duel of the Ashen Court.** A complete original card battler for the desktop browser: three lanes (Ember ◆, Tide ●, Thorn ▲), four suits, and one throne of cinders. Summon creatures onto their matching lane to wake **Resonance** (+1/+1), play two cards of a suit in a turn to draw and mend, kindle spare cards into energy, brace wounded Guards, and read the Ashen Warden's telegraphed intent before it strikes. 30-card decks, 25 unique cards, keywords (Rush, Guard, Drain, Venom, Aegis, Blast, Rally, Insight), court spells, three difficulties, synthesized sound, and full keyboard + mouse play — static files, no network, no build step.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.
Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

**How to play:** click a hand card, then a glowing lane (keys `1–7`, then `Q/W/E`). Click a green-glowing creature to attack its lane; right-click (or `H`) to brace. `X` kindles a card for +1 energy, `Space` ends the turn, `M` mutes. Reduce the Warden to 0 health before your own court falls.

---

<sub>Entered on [make.fun](https://make.fun/?ref=jov3c&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
