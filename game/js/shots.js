// Screenshot staging (?shot=table|title|win|loss&seed=n): real game states
// arranged at their most readable moment, rendered by the game's own code.
import { CARD_BY_ID } from "./cards.js";
import { newGame } from "./state.js";
import { freezeFx } from "./fx.js";

let shotUid = 90000;
const handCard = (defId) => ({ uid: shotUid++, defId });
function creature(defId, lane, { atk, hp, maxHp, ready = true, exhausted = false, aegis = false, resonant = false } = {}) {
  const def = CARD_BY_ID[defId];
  return { uid: shotUid++, defId, lane, atk: atk ?? def.atk, hp: hp ?? def.hp,
           maxHp: maxHp ?? def.hp, baseAtk: def.atk, baseHp: def.hp,
           ready, exhausted, aegis, resonant, justPlayed: false };
}
function stagedDuel(seed) {
  const state = newGame({ seed, difficulty: "knight",
    rivalId: "forge-tyrant", boonId: "kindled-soul" });
  state.round = 4;
  state.weather = { id: "wildfire", glyph: "🔥", name: "WILDFIRE",
    text: "Ember creatures deal +1 damage when they attack." };
  state.turn = "player";
  state.heroes.player.hp = 24;
  state.heroes.enemy.hp = 19;
  state.heroes.player.maxEnergy = 5;
  state.heroes.player.energy = 4;
  state.heroes.player.suitsPlayed = { ember: 1 };
  state.board.player = [
    creature("cinder-drake", 0, { atk: 5, hp: 3, maxHp: 3, resonant: true }),
    creature("moon-jelly", 1, { atk: 2, hp: 6, maxHp: 7, resonant: true }),
    creature("thorn-queen", 2, { atk: 6, hp: 8, maxHp: 8, ready: false, exhausted: true, resonant: true }),
  ];
  state.board.enemy = [
    creature("magma-brute", 0, { atk: 6, hp: 3, maxHp: 4 }),
    creature("reef-warden", 1, { atk: 2, hp: 4, maxHp: 4 }),
    creature("eclipse-knight", 2, { atk: 5, hp: 4, maxHp: 4, aegis: true }),
  ];
  state.heroes.player.hand = ["ashen-dragon", "ember-bolt", "nebula-cat", "overgrowth", "spark-imp"]
    .map(handCard);
  state.heroes.enemy.hand = ["ash-squire", "briar-wolf", "supernova", "void-oracle"].map(handCard);
  state.heroes.player.deck.length = 24;
  state.heroes.enemy.deck.length = 23;
  state.stats = { damageDealt: 13, cardsPlayed: 8, resonance: 2, slain: 3, spellsCast: 1,
                  kindles: 1, braces: 1, dominions: 1, combos: 3 };
  return state;
}
export function applyShotMode(shot, ctx) {
  document.body.classList.add("shot-mode");
  const seed = Number(new URLSearchParams(location.search).get("seed")) || 7;
  if (shot === "title") { ctx.showScreen("title-screen"); freezeFx(); return true; }
  if (shot === "table") {
    const state = stagedDuel(seed);
    ctx.setState(state);
    ctx.showScreen("table-screen");
    ctx.clearLog();
    ctx.logLine("Combo — Court Dominion! +1 energy.", "good");
    ctx.logLine("Kael summons Magma Brute — Ember might +1 attack.", "foe");
    ctx.logLine("Cinder Drake pierces through for 2.", "good");
    ctx.logLine("Ember Chain: draw a card, mend 1.", "good");
    ctx.logLine("You summon Thorn Queen — Resonance!", "good");
    ctx.ui.selectedUid = state.heroes.player.hand[1].uid; // Ember Bolt, targets lit
    ctx.refresh("Ember Bolt: click a ◎ target lane — 3 damage, or through an empty lane to the Warden.");
    freezeFx();
    return true;
  }
  if (shot === "win" || shot === "loss") {
    const state = stagedDuel(seed);
    state.round = 7;
    if (shot === "win") {
      state.winner = "player"; state.heroes.enemy.hp = 0; state.heroes.player.hp = 21;
      state.stats = { damageDealt: 34, cardsPlayed: 15, resonance: 3, slain: 8, spellsCast: 4,
                      kindles: 3, braces: 1, dominions: 1, combos: 5 };
    } else {
      state.winner = "enemy"; state.heroes.player.hp = 0; state.heroes.enemy.hp = 12;
      state.stats = { damageDealt: 18, cardsPlayed: 11, resonance: 2, slain: 5, spellsCast: 2,
                      kindles: 2, braces: 2, dominions: 0, combos: 2 };
    }
    state.turn = "over";
    ctx.setState(state);
    ctx.showEnd();
    freezeFx();
    return true;
  }
  return false;
}
