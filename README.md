# emberfall-ashen-court

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Jov3c/emberfall-ashen-court/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Jov3c/emberfall-ashen-court/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**EMBERFALL — Duel of the Ashen Court.** A complete original three-lane card battler for the desktop browser.

**49 cards · 4 suits · 11 keywords · 6 rivals · 8 combos · 9 boons · 4 weathers · 12 feats · 3 difficulties**

Three lanes (Ember ◆, Tide ●, Thorn ▲), four suits, and one throne of cinders. Summon creatures onto their matching lane to wake **Resonance** (+1/+1); play two cards of a suit in a turn to sing a named combo (Ember Chain, Tide Chorus, Thorn Bloom, Star Alignment) and draw + mend. Kindle spare cards into energy, brace wounded Guards, mulligan your opening hand, hold all three lanes for **Court Dominion**, and read your rival's telegraphed intent before it strikes.

- **49 unique cards** in 36-card court decks, browsable in the in-game **Collection** screen; keywords Rush, Guard, Drain, Venom, Aegis, Blast, Rally, Insight, Pierce, Regen, Echo, plus freeze, burn-draw, court-mend and overgrowth spells.
- **The Court Ladder:** 6 named rivals — Pell the Cinder Squire, Mother Vess the Tide-Seer, Sister Briar the Thorn Mother, the Void Oracle, Kael the Forge-Tyrant, and the Ashen Warden — each with a passive rule, a suit-biased deck, and crowns tracked between duels.
- **Boon draft:** pick 1 of 9 boons (Ember Heart, Kindled Soul, Resonance Choir, Deep Pockets, First Flame, Aegis Court, Dominion Banner, Thorn Pact, Second Wind) before every duel.
- **Court weather** turns every round — Ashfall, Eclipse, Wildfire, Sanctuary — announced on the table so both duellists play around it.
- **8 named combos** called out in the chronicle (Pyre Surge, Iron Bastion, Blood Price, Court Dominion and the four suit chains) and **12 feats** persisted between sessions.
- Three difficulties, a readable intent-telegraphing AI, synthesized sound, particle bursts, floaters and banners, and full keyboard + mouse play — static files, no network, no build step.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.
Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

**How to play:** click a hand card, then a glowing lane (keys `1–7`, then `Q/W/E`). Click a green-glowing creature to attack its lane; right-click (or `H`) to brace. `X` kindles a card for +1 energy, `R` mulligans (round 1), `Space` ends the turn, `M` mutes. Reduce your rival to 0 health before your own court falls.

---

<sub>Entered on [make.fun](https://make.fun/?ref=jov3c&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
