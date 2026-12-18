// EMBERFALL — Duel of the Ashen Court. Main controller: screens, player
// actions, the Warden's animated turn, event presentation, win/loss flow.
import { CARD_BY_ID, CARD_POOL, LANES, SUITS } from "./cards.js";
import { BOONS, FEATS, RIVALS, earnedFeats } from "./court.js";
import { NO_TARGET_SPELLS, attack, brace, canAttack, castSpell, defOf, drainEvents,
         endTurn, kindle, mulligan, newGame, playCreature, victoryStars } from "./state.js";
import { nextAiAction } from "./ai.js";
import { cardElement, clearLog, creatureElement, heroElement, logLine,
         renderAll, setHint, showBanner, showScreen, slotElement } from "./render.js";
import { bindInput, fitStageToWindow } from "./input.js";
import { burstOnElement, celebrate, floater, initFx, isMuted, setMuted, sfx } from "./fx.js";
import { seedFromQuery } from "./rng.js";
import { applyShotMode } from "./shots.js";

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let state = null;
let difficulty = "knight";
let rivalId = "ashen-warden";
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
                       catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} },
};
const ui = { selectedUid: null, kindleMode: false, busy: false, focusLane: 1, justDrawn: new Set() };

function refresh(hint) {
  renderAll(state, ui);
  const focused = slotElement("player", ui.focusLane);
  if (focused && state.turn === "player") focused.style.outline = "2px solid rgba(255,226,154,.35)";
  if (hint) setHint(hint);
}
function defaultHint() {
  if (state.winner) return state.winner === "player" ? "The court is yours. ★" : "The embers fade…";
  if (state.turn !== "player") return "The Warden plots its reply…";
  const ready = [0, 1, 2].filter(l => canAttack(state, "player", l));
  if (ready.length) return "⚔ A creature glows green — click it to strike, right-click to brace (+2♥, Aegis).";
  return "Pick a card from your hand, kindle a spare (X), or end your turn (Space).";
}
// Turn engine events into chronicle lines, sound, particles and floaters.
function present(events) {
  for (const e of events) {
    const foe = e.side === "enemy";
    if (e.type === "draw" && e.side === "player") { ui.justDrawn.add(e.uid); sfx.draw(); }
    else if (e.type === "summon") {
      sfx.summon();
      burstOnElement(slotElement(e.side, e.lane), e.suit, e.resonant ? 34 : 18);
      if (e.resonant) floater("RESONANCE +1/+1", slotElement(e.side, e.lane), "info");
      logLine(`${foe ? "Warden summons" : "You summon"} ${e.name} to the ${LANES[e.lane].name.toLowerCase()}${e.resonant ? " — Resonance!" : "."}`,
              foe ? "foe" : "good");
    } else if (e.type === "spell") {
      sfx.spell();
      burstOnElement(e.lane != null ? slotElement(e.side === "player" ? "enemy" : "player", e.lane)
                                     : heroElement(e.side), e.suit, 36);
      logLine(`${foe ? "Warden casts" : "You cast"} ${e.name}.`, foe ? "foe" : "good");
    } else if (e.type === "attack") {
      sfx.attack();
      const el = creatureElement(e.side, e.lane);
      if (el) el.classList.add(e.side === "player" ? "lunging-up" : "lunging-down");
      logLine(`${e.name} ${e.targetKind === "hero" ? "strikes the hero" : "attacks"}${e.forcedByGuard ? " — forced onto the Guard" : ""}.`,
              foe ? "foe" : "");
    } else if (e.type === "creature-damage") {
      const el = creatureElement(e.side, e.lane);
      if (el) el.classList.add("hit");
      floater(`-${e.amount}`, slotElement(e.side, e.lane));
    } else if (e.type === "hero-damage") {
      sfx.hurt();
      const el = heroElement(e.side);
      el.classList.remove("hurt"); void el.offsetWidth; el.classList.add("hurt");
      floater(`-${e.amount} ♥`, el);
      logLine(`${e.side === "player" ? "You take" : "The Warden takes"} ${e.amount} damage${e.source === "fatigue" ? " from an empty deck" : ""}.`,
              e.side === "player" ? "bad" : "good");
    } else if (e.type === "death") {
      sfx.death();
      burstOnElement(slotElement(e.side, e.lane), e.suit, 40);
      floater("✦ SLAIN", slotElement(e.side, e.lane), "info");
      logLine(`${e.name} is destroyed.`, e.side === "enemy" ? "good" : "bad");
    } else if (e.type === "heal") {
      sfx.heal();
      floater(`+${e.amount} ♥`, heroElement(e.side), "heal");
    } else if (e.type === "aegis-pop") {
      floater("AEGIS!", slotElement(e.side, e.lane), "info");
      logLine(`${e.name}'s Aegis shatters, preventing the damage.`);
    } else if (e.type === "venom") {
      floater("☠ VENOM", slotElement(e.side, e.lane), "info");
    } else if (e.type === "rally") {
      logLine(`${e.name} rallies the court: allies +1 attack.`, foe ? "foe" : "good");
    } else if (e.type === "buff") {
      floater("+2/+2 ✦", slotElement(e.side, e.lane), "heal");
    } else if (e.type === "brace") {
      sfx.heal();
      floater("BRACED +2♥", slotElement(e.side, e.lane), "heal");
      logLine(`${e.name} braces behind its shield.`, foe ? "foe" : "");
    } else if (e.type === "kindle") {
      sfx.kindle();
      burstOnElement(heroElement(e.side), e.suit, 24);
      floater("+1 ENERGY", heroElement(e.side), "info");
      logLine(`${foe ? "Warden kindles" : "You kindle"} ${e.name} into energy.`, foe ? "foe" : "");
    } else if (e.type === "resonance-pair") {
      sfx.resonance();
      showBanner(`${SUITS[e.suit].glyph} RESONANCE PAIR ${SUITS[e.suit].glyph}`, 900);
      logLine(`${SUITS[e.suit].name} resonance: draw a card, mend 1.`, foe ? "foe" : "good");
    } else if (e.type === "combo") {
      sfx.resonance();
      showBanner(`${e.glyph} ${e.name.toUpperCase()} ${e.glyph}`, 1000);
      logLine(`Combo — ${e.name}!`, "good");
    } else if (e.type === "dominion") {
      logLine(foe ? "The rival holds all three lanes — Dominion +1 energy."
                  : "Court Dominion! All three lanes yours: +1 energy.", foe ? "foe" : "good");
    } else if (e.type === "echo") {
      logLine(`${e.name} echoes — ${foe ? "the rival draws" : "you draw"} a card.`, foe ? "foe" : "good");
    } else if (e.type === "pierce") {
      floater(`PIERCE -${e.amount}`, heroElement(foe ? "player" : "enemy"), "info");
      logLine(`${e.name} pierces through for ${e.amount}.`, foe ? "bad" : "good");
    } else if (e.type === "freeze") {
      floater("❄ FROZEN", slotElement(e.side, e.lane), "info");
      logLine(`${e.name} is frozen and will skip its attack.`, e.side === "enemy" ? "good" : "bad");
    } else if (e.type === "frozen-skip") {
      logLine(`${e.name} thaws, having missed its strike.`);
    } else if (e.type === "regen") {
      floater(`+${e.amount} ♥`, slotElement(e.side, e.lane), "heal");
    } else if (e.type === "weather") {
      showBanner(`${e.name}`, 900);
      logLine(`Ashfall: both heroes take 1 damage.`, "bad");
    } else if (e.type === "mulligan") {
      sfx.draw();
      logLine(`You mulligan — ${e.count} fresh cards.`, "good");
    } else if (e.type === "burn") {
      logLine(`${e.name} burns away — hand full.`, "bad");
    }
  }
}
async function commit(actionFn, lockMs = 240) {
  if (!actionFn()) return false;
  ui.selectedUid = null; ui.kindleMode = false;
  const events = drainEvents(state);
  refresh();
  present(events);
  if (state.winner) { await sleep(950); showEnd(); return true; }
  ui.busy = true; refresh();
  await sleep(lockMs);
  ui.busy = false;
  refresh(defaultHint());
  return true;
}
function selectedCard() {
  return ui.selectedUid ? state.heroes.player.hand.find(c => c.uid === ui.selectedUid) : null;
}
async function onHandCard(uid) {
  if (!state || state.turn !== "player" || ui.busy || state.winner) return;
  sfx.click();
  if (ui.kindleMode) { await commit(() => kindle(state, "player", uid)); return; }
  const card = state.heroes.player.hand.find(c => c.uid === uid);
  if (!card) return;
  const def = defOf(card);
  if (ui.selectedUid === uid && def.kind === "spell"
      && NO_TARGET_SPELLS.includes(def.effect)) {
    await commit(() => castSpell(state, "player", uid, null), 420);
    return;
  }
  ui.selectedUid = ui.selectedUid === uid ? null : uid;
  if (!ui.selectedUid) return refresh(defaultHint());
  if (state.heroes.player.energy < def.cost)
    return refresh(`Not enough energy for ${def.name} (cost ${def.cost}). Kindle a spare card with X, or end the turn.`);
  refresh(def.kind === "creature"
    ? `${def.name}: click a glowing lane to summon${def.suit === "star" ? " — Star wakes anywhere (+1/+1)" : ` — the ${SUITS[def.suit].name} lane grants Resonance +1/+1`}.`
    : NO_TARGET_SPELLS.includes(def.effect)
      ? `${def.name}: click the card again (or press Enter) to cast.`
      : `${def.name}: click a ◎ target lane to cast.`);
}
async function onSlot(side, lane) {
  if (!state || state.turn !== "player" || ui.busy || state.winner) return;
  ui.focusLane = lane;
  const card = selectedCard();
  if (card) {
    const def = defOf(card);
    if (def.kind === "creature" && side === "player") {
      if (await commit(() => playCreature(state, "player", card.uid, lane), 380)) return;
      refresh(state.board.player[lane] ? "That lane is occupied — pick an empty glowing lane."
                                       : "Not enough energy for that summon.");
      return;
    }
    if (def.kind === "spell") {
      if (await commit(() => castSpell(state, "player", card.uid, lane), 460)) return;
      refresh("That is not a valid target for this spell — follow the ◎ markers.");
      return;
    }
  }
  if (side === "player" && canAttack(state, "player", lane)) {
    await commit(() => attack(state, "player", lane), 520);
  } else refresh(defaultHint());
}
async function onBrace(lane) {
  if (!state || state.turn !== "player" || ui.busy || state.winner) return;
  await commit(() => brace(state, "player", lane), 320);
}
async function runEnemyTurn() {
  ui.busy = true; ui.selectedUid = null; ui.kindleMode = false;
  refresh("The Warden plots its reply…");
  showBanner("♜ WARDEN'S TURN", 950);
  sfx.turn();
  await sleep(1050);
  let guard = 0;
  while (!state.winner && guard++ < 24) {
    const action = nextAiAction(state);
    if (!action) break;
    if (action.kind === "summon") playCreature(state, "enemy", action.uid, action.lane);
    else if (action.kind === "spell") castSpell(state, "enemy", action.uid, action.lane);
    else if (action.kind === "attack") attack(state, "enemy", action.lane);
    else if (action.kind === "brace") brace(state, "enemy", action.lane);
    else if (action.kind === "kindle") kindle(state, "enemy", action.uid);
    const events = drainEvents(state);
    refresh();
    present(events);
    await sleep(action.kind === "attack" ? 780 : 680);
  }
  if (state.winner) { await sleep(700); showEnd(); return; }
  endTurn(state);
  const events = drainEvents(state);
  ui.busy = false;
  refresh();
  present(events);
  showBanner(`ROUND ${state.round} — YOUR TURN`, 950);
  sfx.turn();
  refresh(defaultHint());
}
async function onEndTurn() {
  if (!state || state.turn !== "player" || ui.busy || state.winner) return;
  endTurn(state);
  drainEvents(state);
  await runEnemyTurn();
}
function showEnd() {
  const won = state.winner === "player";
  showScreen("end-screen");
  $("end-screen").classList.toggle("defeat", !won);
  $("end-emblem").textContent = won ? "♛" : "♜";
  $("end-title").textContent = won ? "VICTORY" : "DEFEAT";
  $("end-flavour").textContent = won
    ? "The Ashen Court kneels. The embers, the lanes and the throne are yours."
    : "The Warden keeps the throne — this time. Shuffle, and challenge the court again.";
  const stars = victoryStars(state);
  $("end-stars").innerHTML = [1, 2, 3].map(i =>
    `<span class="${i <= stars ? "" : "dim"}">★</span>`).join("");
  const s = state.stats;
  $("end-stats").innerHTML = [
    [`${Math.max(0, state.heroes.player.hp)} ♥`, "YOUR HEALTH"],
    [`${Math.max(0, state.heroes.enemy.hp)} ♥`, "WARDEN HEALTH"],
    [state.round, "ROUNDS FOUGHT"],
    [s.damageDealt, "DAMAGE DEALT"],
    [s.slain, "CREATURES SLAIN"],
    [s.resonance, "RESONANCE PAIRS"],
    [s.combos, "COMBOS SUNG"],
  ].map(([v, label]) => `<div class="end-stat"><b>${v}</b><span>${label}</span></div>`).join("");
  const feats = earnedFeats(state);
  const owned = new Set(store.get("emberfall-feats", []));
  feats.forEach(f => owned.add(f.id));
  store.set("emberfall-feats", [...owned]);
  if (won) {
    const crowns = store.get("emberfall-crowns", {});
    crowns[state.rival.id] = (crowns[state.rival.id] || 0) + 1;
    store.set("emberfall-crowns", crowns);
  }
  $("end-feats").innerHTML = feats.length
    ? feats.map(f => `<span class="feat-chip" title="${f.text}">${f.glyph} ${f.name}</span>`).join("")
    : "";
  $("end-flavour").textContent += ` Feats held: ${owned.size}/${FEATS.length}.`;
  if (won) { sfx.win(); celebrate(); } else sfx.lose();
}
function startDuel(seed = seedFromQuery(), boonId = null) {
  state = newGame({ seed, difficulty, rivalId, boonId });
  ui.selectedUid = null; ui.kindleMode = false; ui.busy = false; ui.focusLane = 1;
  clearLog();
  drainEvents(state);
  showScreen("table-screen");
  logLine(`The duel begins. ${state.rival.name}, ${state.rival.title}, holds ${state.heroes.enemy.maxHp} health.`);
  logLine(state.rival.passiveText);
  if (state.boon) logLine(`Your boon: ${state.boon.name} — ${state.boon.text}`, "good");
  logLine("Summon onto matching lanes for Resonance +1/+1.");
  refresh("Your move: summon a creature onto its matching lane for Resonance +1/+1.");
  showBanner("⚔ DUEL BEGIN ⚔", 1000);
}
function buildRivalRow() {
  const host = $("rival-row");
  const crowns = store.get("emberfall-crowns", {});
  host.innerHTML = "";
  for (const rival of RIVALS) {
    const btn = document.createElement("button");
    btn.className = "rival-btn" + (rival.id === rivalId ? " selected" : "");
    btn.innerHTML = `<span class="r-crown">${crowns[rival.id] ? "♛ defeated ×" + crowns[rival.id] : ""}</span>
      <span class="r-glyph">${rival.glyph}</span>
      <span class="r-name">${rival.name}</span>
      <span class="r-title">${rival.title}</span>
      <span class="r-passive">${rival.passiveText}</span>`;
    btn.addEventListener("click", () => { rivalId = rival.id; sfx.click(); buildRivalRow(); });
    host.appendChild(btn);
  }
  const owned = store.get("emberfall-feats", []);
  $("title-feats").textContent =
    `FEATS HELD ${owned.length}/${FEATS.length} · RIVALS DEFEATED ${Object.keys(crowns).length}/${RIVALS.length}`;
}
function draftBoon() {
  const picks = [...BOONS].sort(() => Math.random() - 0.5).slice(0, 3);
  const rival = RIVALS.find(r => r.id === rivalId);
  $("boon-sub").textContent =
    `One blessing for the duel against ${rival.name}, ${rival.title}. Choose wisely.`;
  const host = $("boon-row");
  host.innerHTML = "";
  for (const boon of picks) {
    const card = document.createElement("button");
    card.className = "boon-card";
    card.innerHTML = `<span class="b-glyph">${boon.glyph}</span>
      <span class="b-name">${boon.name}</span><span class="b-text">${boon.text}</span>`;
    card.addEventListener("click", () => { sfx.turn(); startDuel(seedFromQuery(), boon.id); });
    host.appendChild(card);
  }
  showScreen("boon-screen");
}
function buildCollection() {
  const host = $("collection-grid");
  host.innerHTML = "";
  for (const def of CARD_POOL) host.appendChild(cardElement(def));
}
function buildTitleCards() {
  const host = $("title-cards");
  host.innerHTML = "";
  for (const id of ["thorn-queen", "abyss-leviathan", "eclipse-knight", "ashen-dragon"])
    host.appendChild(cardElement(CARD_BY_ID[id]));
}
function bindUi() {
  document.querySelectorAll(".diff-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      difficulty = btn.dataset.diff;
      document.querySelectorAll(".diff-btn").forEach(b => b.classList.toggle("selected", b === btn));
      sfx.click();
    });
  });
  $("start-btn").addEventListener("click", () => { sfx.turn(); draftBoon(); });
  $("again-btn").addEventListener("click", () => draftBoon());
  $("menu-btn").addEventListener("click", () => {
    buildTitleCards(); buildRivalRow(); showScreen("title-screen"); });
  $("restart-btn").addEventListener("click", () => { if (state && !ui.busy) draftBoon(); });
  $("collection-btn").addEventListener("click", () => {
    buildCollection(); showScreen("collection-screen"); });
  $("collection-close").addEventListener("click", () => showScreen("title-screen"));
  $("mulligan-btn").addEventListener("click", () => handlers.onMulligan());
  $("end-turn-btn").addEventListener("click", onEndTurn);
  $("kindle-btn").addEventListener("click", () => handlers.onKindleToggle());
  $("mute-btn").addEventListener("click", () => handlers.onMute());
}
const handlers = {
  onHandCard,
  onSlot,
  onBrace,
  onHandIndex(i) {
    const card = state && state.heroes.player.hand[i];
    if (card) onHandCard(card.uid);
  },
  onLaneKey(lane) {
    if (!state || state.turn !== "player" || ui.busy) return;
    ui.focusLane = lane;
    if (selectedCard()) {
      const def = defOf(selectedCard());
      onSlot(def.kind === "spell" && def.effect !== "buff-lane" ? "enemy" : "player", lane);
    } else if (canAttack(state, "player", lane)) onSlot("player", lane);
    else refresh(defaultHint());
  },
  onConfirm() {
    if (!state) return;
    if ($("title-screen").classList.contains("hidden") === false) return draftBoon();
    const card = selectedCard();
    if (card && defOf(card).kind === "spell"
        && NO_TARGET_SPELLS.includes(defOf(card).effect))
      return onHandCard(card.uid);
    onEndTurn();
  },
  onKindleToggle() {
    if (!state || state.turn !== "player" || ui.busy || state.heroes.player.kindled) return;
    ui.kindleMode = !ui.kindleMode;
    ui.selectedUid = null;
    refresh(ui.kindleMode ? "🔥 Kindle: click a hand card to burn it for +1 energy."
                          : defaultHint());
  },
  onBraceKey() { onBrace(ui.focusLane); },
  async onMulligan() {
    if (!state || state.turn !== "player" || ui.busy || state.winner) return;
    await commit(() => mulligan(state), 320);
  },
  onFocusMove(dir) {
    ui.focusLane = Math.max(0, Math.min(2, ui.focusLane + dir));
    if (state) refresh();
  },
  onMute() {
    const muted = setMuted(!isMuted());
    $("mute-btn").innerHTML = muted ? "♪ Sound off <kbd>M</kbd>" : "♪ Sound on <kbd>M</kbd>";
  },
  onCancel() {
    ui.selectedUid = null; ui.kindleMode = false;
    if (state) refresh(defaultHint());
  },
  onEnemyHero() {
    const card = selectedCard();
    if (card && defOf(card).effect === "damage-lane") {
      const lane = [0, 1, 2].find(l => !state.board.enemy[l]);
      if (lane !== undefined) onSlot("enemy", lane);
      else refresh("Every lane is guarded by a creature — the bolt must strike one of them.");
    }
  },
  onPlayerHero() { if (state) refresh(defaultHint()); },
};
initFx();
fitStageToWindow();
buildTitleCards();
buildRivalRow();
bindUi();
bindInput(handlers);
const shot = new URLSearchParams(location.search).get("shot");
if (shot) {
  const staged = applyShotMode(shot, { startDuel, showScreen, refresh, clearLog, logLine,
    setState: (s) => { state = s; }, getState: () => state, showEnd, ui });
  if (!staged) showScreen("title-screen");
} else {
  showScreen("title-screen");
}
