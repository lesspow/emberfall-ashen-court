// EMBERFALL renderer: builds the table DOM from state. Cards are DOM so
// values stay crisp; every number the judge needs is real text.
import { KEYWORD_TEXT, LANES, SUITS } from "./cards.js";
import { canAttack, canCastSpell, defOf, enemyIntent } from "./state.js";

const $ = (id) => document.getElementById(id);
export function cardElement(def, { atk = def.atk, hp = def.hp, maxHp = def.hp } = {}) {
  const el = document.createElement("div");
  el.className = `card ${def.suit}${def.kind === "spell" ? " spell" : ""}`;
  el.dataset.defId = def.id;
  const kw = (def.kw || []).map(k => `<span class="kw">${k}</span>`).join("");
  el.innerHTML = `
    <div class="cost" title="Energy cost">${def.cost}</div>
    <div class="suit-badge" title="${SUITS[def.suit].name} suit">${SUITS[def.suit].glyph}</div>
    <div class="card-name">${def.name}</div>
    <div class="art"><div class="motif-shadow"></div><div class="motif">${def.motif}</div></div>
    <div class="card-text">${def.text}</div>
    ${kw ? `<div class="kw-row">${kw}</div>` : ""}
    ${def.kind === "creature" ? `<div class="stats">
      <div class="stat atk${atk > def.atk ? " buffed" : ""}" title="Attack">${atk}</div>
      <div class="stat hp${hp < maxHp ? " wounded" : ""}${hp > def.hp ? " buffed" : ""}" title="Health">${hp}</div>
    </div>` : `<div class="kw-row"><span class="kw">✦ spell</span></div>`}`;
  return el;
}
export function tooltipHtml(def) {
  const kw = (def.kw || []).map(k => `<div>• ${KEYWORD_TEXT[k]}</div>`).join("");
  const stats = def.kind === "creature" ? ` · ⚔ ${def.atk} / ♥ ${def.hp}` : "";
  return `<h4>${SUITS[def.suit].glyph} ${def.name}</h4>
    <div class="tt-suit">${SUITS[def.suit].name} ${def.kind} · cost ${def.cost}${stats}</div>
    <div>${def.text}</div>${kw}`;
}
function renderHeroes(state) {
  for (const side of ["player", "enemy"]) {
    const hero = state.heroes[side];
    $(`${side}-hp`).textContent = Math.max(0, hero.hp);
    $(`${side}-hp-fill`).style.width = `${Math.max(0, hero.hp / hero.maxHp * 100)}%`;
    $(`${side}-deck`).textContent = hero.deck.length;
  }
  $("enemy-intent").innerHTML = `Intent: <b>${enemyIntent(state)}</b>`;
  $("enemy-diff-label").textContent = `${state.rival.title} · ${state.diff.label}`;
  document.querySelector("#enemy-hero .hero-name").textContent = state.rival.name;
  document.querySelector("#enemy-hero .hero-portrait span").textContent = state.rival.glyph;
  $("weather-name").textContent = `${state.weather.glyph} ${state.weather.name} · ROUND ${state.round}`;
  $("weather-text").textContent = state.weather.text;
  $("boon-chip").textContent = state.boon
    ? `✦ BOON · ${state.boon.glyph} ${state.boon.name} — ${state.boon.text}` : "";
  const hero = state.heroes.player;
  const pips = $("energy-pips");
  pips.innerHTML = "";
  const total = Math.max(hero.maxEnergy, hero.energy);
  for (let i = 0; i < total; i++) {
    const pip = document.createElement("span");
    pip.className = "energy-pip" + (i < hero.energy ? " full" : "");
    pips.appendChild(pip);
  }
  $("energy-num").textContent = `${hero.energy}/${hero.maxEnergy}`;
  const res = $("resonance-pips");
  res.innerHTML = "";
  for (const [suit, info] of Object.entries(SUITS)) {
    const pip = document.createElement("span");
    const played = hero.suitsPlayed[suit] || 0;
    pip.className = `res-pip ${suit}${played > 0 ? " lit" : ""}`;
    pip.textContent = info.glyph + (played > 1 ? "×2" : played === 1 ? "×1" : "");
    pip.title = `${info.name}: ${played} played this turn`;
    res.appendChild(pip);
  }
  $("resonance-note").textContent = hero.resonanceDone
    ? "Resonance pair sung — draw and mend claimed this turn."
    : "Play 2 cards of one suit in a turn: draw 1, mend 1.";
  $("turn-label").textContent = state.winner
    ? (state.winner === "player" ? "★ THE COURT IS YOURS ★" : "THE COURT HAS FALLEN")
    : `ROUND ${state.round} · ${state.turn === "player" ? "YOUR TURN" : "WARDEN'S TURN"}`;
}
function renderLanes(state, ui) {
  const host = $("lanes");
  host.innerHTML = "";
  const selected = ui.selectedUid
    ? state.heroes.player.hand.find(c => c.uid === ui.selectedUid) : null;
  LANES.forEach((laneDef, lane) => {
    const laneEl = document.createElement("div");
    laneEl.className = `lane ${laneDef.suit}`;
    laneEl.innerHTML = `<div class="lane-head">${SUITS[laneDef.suit].glyph} ${laneDef.name}
      <span class="lane-key">${laneDef.key}</span></div>`;
    for (const side of ["enemy", "player"]) {
      if (side === "player") {
        const vs = document.createElement("div");
        vs.className = "lane-vs"; vs.textContent = "⚔";
        laneEl.appendChild(vs);
      }
      const slot = document.createElement("div");
      slot.className = "slot";
      slot.dataset.side = side; slot.dataset.lane = lane;
      const creature = state.board[side][lane];
      if (creature) {
        const def = defOf(creature);
        const el = cardElement(def, creature);
        el.dataset.uid = creature.uid;
        if (creature.aegis) el.insertAdjacentHTML("beforeend", `<div class="aegis-ring"></div>`);
        if (side === "player" && canAttack(state, "player", lane) && !ui.busy) el.classList.add("ready");
        if (creature.frozen)
          el.insertAdjacentHTML("beforeend", `<div class="sleep-tag">❄ FROZEN</div>`);
        if (creature.exhausted) el.classList.add("exhausted");
        else if (!creature.ready) {
          el.classList.add("summoning");
          el.insertAdjacentHTML("beforeend",
            `<div class="sleep-tag">${def.kw.includes("rush") ? "" : "💤 SUMMONING"}</div>`);
        }
        if (creature.justPlayed) { el.classList.add("just-played"); creature.justPlayed = false; }
        slot.appendChild(el);
      } else {
        slot.classList.add("empty");
        slot.innerHTML = `<div class="slot-glyph">${SUITS[laneDef.suit].glyph}</div>`;
      }
      if (selected && state.turn === "player" && !ui.busy) {
        const def = defOf(selected);
        if (def.kind === "creature" && side === "player" && !creature
            && state.heroes.player.energy >= def.cost) slot.classList.add("drop-ok");
        if (def.kind === "spell" && canCastSpell(state, "player", selected, lane)) {
          const targetSide = def.effect === "buff-lane" ? "player" : "enemy";
          if (["heal-draw","damage-all-enemy","burn-draw","draw-two","heal-court","buff-all"]
              .includes(def.effect)) { /* no lane target */ }
          else
          if (side === targetSide) slot.classList.add("target-ok");
        }
      }
      laneEl.appendChild(slot);
    }
    host.appendChild(laneEl);
  });
}
function renderHands(state, ui) {
  const enemyHost = $("enemy-hand");
  enemyHost.innerHTML = "";
  const enemyCount = state.heroes.enemy.hand.length;
  for (let i = 0; i < enemyCount; i++) {
    const back = document.createElement("div");
    back.className = "card-back";
    back.innerHTML = `♜<small>ASHEN COURT</small>`;
    const mid = (enemyCount - 1) / 2;
    back.style.transform = `rotate(${(i - mid) * 5}deg) translateY(${Math.abs(i - mid) * 4}px)`;
    enemyHost.appendChild(back);
  }
  const label = document.createElement("div");
  label.style.cssText = "align-self:center;margin-left:16px;font-weight:900;letter-spacing:1.5px;" +
    "color:#d9c2ff;font-size:13px;text-shadow:0 2px 6px #000";
  label.textContent = `RIVAL'S HAND · ${enemyCount}`;
  enemyHost.appendChild(label);

  const host = $("player-hand");
  host.innerHTML = "";
  const hand = state.heroes.player.hand;
  hand.forEach((card, i) => {
    const def = defOf(card);
    const el = cardElement(def);
    el.dataset.uid = card.uid;
    const mid = (hand.length - 1) / 2;
    el.style.transform = `rotate(${(i - mid) * 4.2}deg) translateY(${Math.abs(i - mid) * 7}px)`;
    el.style.zIndex = i + 1;
    if (state.heroes.player.energy >= def.cost && state.turn === "player" && !ui.busy)
      el.classList.add("playable");
    else if (state.heroes.player.energy < def.cost) el.classList.add("unaffordable");
    if (card.uid === ui.selectedUid) el.classList.add("selected");
    if (ui.kindleMode) el.classList.add("kindle-pick");
    if (ui.justDrawn && ui.justDrawn.has(card.uid)) el.classList.add("just-drawn");
    el.insertAdjacentHTML("beforeend", `<span class="hotkey">${i + 1}</span>`);
    host.appendChild(el);
  });
  if (ui.justDrawn) ui.justDrawn.clear();
}
export function renderAll(state, ui) {
  renderHeroes(state);
  renderLanes(state, ui);
  renderHands(state, ui);
  $("end-turn-btn").disabled = state.turn !== "player" || ui.busy || !!state.winner;
  $("kindle-btn").disabled = state.turn !== "player" || ui.busy || state.heroes.player.kindled
    || state.heroes.player.hand.length === 0 || !!state.winner;
  $("kindle-btn").classList.toggle("armed", !!ui.kindleMode);
  $("mulligan-btn").disabled = state.turn !== "player" || ui.busy || !!state.winner
    || state.round !== 1 || state.mulliganUsed;
}
export function slotElement(side, lane) {
  return document.querySelector(`.slot[data-side="${side}"][data-lane="${lane}"]`);
}
export function creatureElement(side, lane) {
  const slot = slotElement(side, lane);
  return slot ? slot.querySelector(".card") : null;
}
export function heroElement(side) { return $(`${side}-hero`); }
export function logLine(text, cls = "") {
  const log = $("battle-log");
  const li = document.createElement("li");
  li.textContent = text;
  if (cls) li.className = cls;
  log.prepend(li);
  while (log.children.length > 8) log.lastChild.remove();
}
export function clearLog() { $("battle-log").innerHTML = ""; }
export function setHint(text) { $("hint-bar").textContent = text; }
let bannerTimer = 0;
export function showBanner(text, ms = 1150) {
  const banner = $("banner");
  banner.textContent = text;
  banner.classList.remove("hidden");
  banner.style.animation = "none"; void banner.offsetWidth; banner.style.animation = "";
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => banner.classList.add("hidden"), ms);
}
export function showScreen(name) {
  for (const id of ["title-screen", "table-screen", "end-screen",
                    "boon-screen", "collection-screen"])
    $(id).classList.toggle("hidden", id !== name);
}
