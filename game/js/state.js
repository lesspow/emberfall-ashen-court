// EMBERFALL rules engine: pure state transitions, each pushing events the
// renderer turns into animation, sound and chronicle lines.
import { CARD_BY_ID, buildDeckIds, suitMatchesLane } from "./cards.js";
import { BOON_BY_ID, COMBOS, RIVAL_BY_ID, SUIT_COMBO, weatherForRound } from "./court.js";
import { makeRng, shuffled } from "./rng.js";

export const DIFFICULTIES = {
  squire: { label: "Squire of the Court", enemyHp: 19, aiSkill: 0.25, enemyBonusCard: 0 },
  knight: { label: "Knight of the Court", enemyHp: 22, aiSkill: 0.6, enemyBonusCard: 0 },
  warden: { label: "Warden of the Ashen Court", enemyHp: 27, aiSkill: 0.9, enemyBonusCard: 1 },
};
let nextUid = 1;
const inst = (defId) => ({ uid: nextUid++, defId });
export const defOf = (card) => CARD_BY_ID[card.defId];
export const other = (side) => (side === "player" ? "enemy" : "player");

function makeHero(hp, deck) {
  return { hp, maxHp: hp, energy: 0, maxEnergy: 0, deck, hand: [],
           kindled: false, fatigue: 0, suitsPlayed: {}, resonanceDone: false };
}
export function newGame({ seed = 1, difficulty = "knight", rivalId = "ashen-warden", boonId = null } = {}) {
  const rng = makeRng(seed);
  const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.knight;
  const rival = RIVAL_BY_ID[rivalId] || RIVAL_BY_ID["ashen-warden"];
  const boon = boonId ? BOON_BY_ID[boonId] || null : null;
  const state = {
    seed, difficulty, diff, rival, boon, rng, round: 1, turn: "player", winner: null,
    weather: weatherForRound(1), mulliganUsed: false, combosSeen: {},
    heroes: {
      player: makeHero(30 + (boon?.id === "ember-heart" ? 5 : 0),
        shuffled(buildDeckIds(), rng).map(inst)),
      enemy: makeHero(diff.enemyHp + rival.hpMod,
        shuffled(buildDeckIds(rival.suit), rng).map(inst)),
    },
    board: { player: [null, null, null], enemy: [null, null, null] },
    events: [],
    stats: { damageDealt: 0, cardsPlayed: 0, resonance: 0, slain: 0, spellsCast: 0,
             kindles: 0, braces: 0, dominions: 0, combos: 0 },
  };
  if (rival.startCreature) {
    const def = CARD_BY_ID[rival.startCreature];
    const lane = def.suit === "star" ? 1 : { ember: 0, tide: 1, thorn: 2 }[def.suit];
    state.board.enemy[lane] = {
      uid: nextUid++, defId: def.id, lane, atk: def.atk, hp: def.hp,
      maxHp: def.hp, baseAtk: def.atk, baseHp: def.hp,
      ready: false, exhausted: false, aegis: def.kw.includes("aegis"),
      resonant: true, justPlayed: false,
    };
  }
  drawCards(state, "player", 4 + (boon?.id === "deep-pockets" ? 2 : 0), true);
  drawCards(state, "enemy", 4 + diff.enemyBonusCard + rival.bonusCard, true);
  beginTurn(state, "player", true);
  return state;
}
export function noteCombo(state, side, comboId) {
  if (side !== "player" || state.combosSeen[comboId]) return;
  state.combosSeen[comboId] = true;
  state.stats.combos += 1;
  emit(state, "combo", { side, comboId, name: COMBOS[comboId].name, glyph: COMBOS[comboId].glyph });
}
export function emit(state, type, data = {}) { state.events.push({ type, ...data }); }
export function drainEvents(state) { const e = state.events; state.events = []; return e; }

export function drawCards(state, side, count, silent = false) {
  const hero = state.heroes[side];
  for (let i = 0; i < count; i++) {
    if (hero.deck.length === 0) {
      hero.fatigue += 1;
      damageHero(state, side, hero.fatigue, "fatigue");
      continue;
    }
    const card = hero.deck.pop();
    if (hero.hand.length >= 7) {
      emit(state, "burn", { side, name: defOf(card).name });
    } else {
      hero.hand.push(card);
      if (!silent) emit(state, "draw", { side, uid: card.uid });
    }
  }
}
export function beginTurn(state, side, firstTurn = false) {
  const hero = state.heroes[side];
  state.turn = side;
  state.weather = weatherForRound(state.round);
  hero.maxEnergy = Math.min(9, state.round + 1);
  hero.energy = hero.maxEnergy;
  if (state.weather.id === "eclipse" && state.round > 1) hero.energy += 1;
  if (side === "player" && firstTurn && state.boon?.id === "first-flame") hero.energy += 2;
  hero.kindled = false;
  hero.kindledThisTurn = false;
  hero.aegisUsed = false;
  hero.suitsPlayed = {};
  hero.resonanceDone = false;
  for (const c of state.board[side]) if (c) {
    c.exhausted = false;
    if (c.frozen) { c.frozen = false; c.ready = false;
      emit(state, "frozen-skip", { side, lane: c.lane, name: defOf(c).name }); }
    else c.ready = true;
    const regen = defOf(c).kw.includes("regen") ? 2
      : (side === "player" && state.boon?.id === "thorn-pact") ? 1
      : (side === "enemy" && state.rival.passive === "thorn-regen") ? 1 : 0;
    if (regen && c.hp < c.maxHp) {
      c.hp = Math.min(c.maxHp, c.hp + regen);
      emit(state, "regen", { side, lane: c.lane, name: defOf(c).name, amount: regen });
    }
  }
  if (!firstTurn) drawCards(state, side, 1);
  if (side === "enemy" && state.rival.passive === "tide-draw" && state.round % 3 === 0)
    drawCards(state, side, 1);
  if (state.weather.id === "sanctuary" && !firstTurn) healHero(state, side, 1);
  if (side === "player" && state.round > 1 && state.weather.id === "ashfall") {
    emit(state, "weather", { weather: state.weather.id, name: state.weather.name });
    damageHero(state, "player", 1, "ashfall");
    damageHero(state, "enemy", 1, "ashfall");
  }
  // Court Dominion: holding all three lanes at turn start pays out.
  if (!firstTurn && state.board[side].every(Boolean)) {
    hero.energy += 1;
    if (side === "player") {
      state.stats.dominions += 1;
      noteCombo(state, side, "court-dominion");
      if (state.boon?.id === "dominion-banner") healHero(state, side, 2);
    }
    emit(state, "dominion", { side });
  }
  emit(state, "turn", { side, round: state.round });
}
export function endTurn(state) {
  if (state.winner) return;
  const next = other(state.turn);
  if (next === "player") state.round += 1;
  // Neither duellist draws on their very first turn.
  beginTurn(state, next, state.round === 1 && next === "enemy");
}
function noteSuitPlayed(state, side, suit) {
  const hero = state.heroes[side];
  hero.suitsPlayed[suit] = (hero.suitsPlayed[suit] || 0) + 1;
  if (hero.suitsPlayed[suit] === 2 && !hero.resonanceDone) {
    hero.resonanceDone = true;
    if (side === "player") state.stats.resonance += 1;
    emit(state, "resonance-pair", { side, suit });
    noteCombo(state, side, SUIT_COMBO[suit]);
    healHero(state, side, side === "player" && state.boon?.id === "resonance-choir" ? 3 : 1);
    drawCards(state, side, 1);
  }
}
export function healHero(state, side, amount) {
  const hero = state.heroes[side];
  const healed = Math.min(amount, hero.maxHp - hero.hp);
  if (healed > 0) { hero.hp += healed; emit(state, "heal", { side, amount: healed }); }
  return healed;
}
export function damageHero(state, side, amount, source = "attack") {
  if (amount <= 0 || state.winner) return 0;
  const hero = state.heroes[side];
  hero.hp -= amount;
  if (side === "enemy") state.stats.damageDealt += amount;
  emit(state, "hero-damage", { side, amount, source });
  checkWinner(state);
  return amount;
}
export function damageCreature(state, side, lane, amount, { venom = false, source = "attack" } = {}) {
  const c = state.board[side][lane];
  if (!c || amount <= 0) return 0;
  if (c.aegis) {
    c.aegis = false;
    emit(state, "aegis-pop", { side, lane, name: defOf(c).name });
    return 0;
  }
  c.hp -= amount;
  emit(state, "creature-damage", { side, lane, amount, source, name: defOf(c).name });
  if (venom && c.hp > 0) { c.hp = 0; emit(state, "venom", { side, lane, name: defOf(c).name }); }
  if (c.hp <= 0) killCreature(state, side, lane);
  return amount;
}
function killCreature(state, side, lane) {
  const c = state.board[side][lane];
  if (!c) return;
  state.board[side][lane] = null;
  if (side === "enemy") state.stats.slain += 1;
  emit(state, "death", { side, lane, name: defOf(c).name, suit: defOf(c).suit });
  if (defOf(c).kw.includes("echo")) {
    emit(state, "echo", { side, name: defOf(c).name });
    drawCards(state, side, 1);
  }
}
export function checkWinner(state) {
  if (state.winner) return state.winner;
  if (state.heroes.enemy.hp <= 0) state.winner = "player";
  else if (state.heroes.player.hp <= 0) state.winner = "enemy";
  if (state.winner) { state.turn = "over"; emit(state, "game-over", { winner: state.winner }); }
  return state.winner;
}
function spendForCard(state, side, handCard) {
  const hero = state.heroes[side];
  const def = defOf(handCard);
  if (hero.energy < def.cost) return false;
  hero.energy -= def.cost;
  hero.hand = hero.hand.filter(c => c.uid !== handCard.uid);
  if (side === "player") state.stats.cardsPlayed += 1;
  return true;
}
export function canPlayCreature(state, side, handCard, lane) {
  const def = defOf(handCard);
  return !state.winner && state.turn === side && def.kind === "creature"
    && state.heroes[side].energy >= def.cost && !state.board[side][lane];
}
export function playCreature(state, side, uid, lane) {
  const handCard = state.heroes[side].hand.find(c => c.uid === uid);
  if (!handCard || !canPlayCreature(state, side, handCard, lane)) return false;
  const def = defOf(handCard);
  spendForCard(state, side, handCard);
  const resonant = suitMatchesLane(def.suit, lane);
  const creature = {
    uid: handCard.uid, defId: def.id, lane,
    atk: def.atk + (resonant ? 1 : 0), hp: def.hp + (resonant ? 1 : 0),
    maxHp: def.hp + (resonant ? 1 : 0), baseAtk: def.atk, baseHp: def.hp,
    ready: def.kw.includes("rush"), exhausted: false,
    aegis: def.kw.includes("aegis")
      || (side === "player" && state.boon?.id === "aegis-court" && def.cost >= 4)
      || (side === "enemy" && state.rival.passive === "star-aegis" && !state.heroes.enemy.aegisUsed),
    resonant, justPlayed: true,
  };
  if (side === "enemy" && state.rival.passive === "star-aegis") state.heroes.enemy.aegisUsed = true;
  if (side === "enemy" && state.rival.passive === "ember-might" && def.suit === "ember")
    creature.atk += 1;
  if (state.heroes[side].kindledThisTurn) noteCombo(state, side, "pyre-surge");
  state.board[side][lane] = creature;
  emit(state, "summon", { side, lane, name: def.name, suit: def.suit, resonant });
  if (def.kw.includes("rally")) {
    for (const ally of state.board[side]) if (ally && ally !== creature) ally.atk += 1;
    emit(state, "rally", { side, name: def.name });
  }
  if (def.kw.includes("draw")) drawCards(state, side, 1);
  if (def.kw.includes("blast") && def.blast) {
    const foe = other(side);
    if (state.board[foe][lane]) damageCreature(state, foe, lane, def.blast, { source: "blast" });
    else damageHero(state, foe, def.blast, "blast");
  }
  noteSuitPlayed(state, side, def.suit);
  checkWinner(state);
  return true;
}
export const SPELL_TARGETS = {
  "damage-lane": "enemy-lane", "weaken-lane": "enemy-creature",
  "buff-lane": "own-creature", "heal-draw": "none", "damage-all-enemy": "none",
  "freeze-lane": "enemy-creature", "burn-draw": "none", "draw-two": "none",
  "heal-court": "none", "buff-all": "none",
};
export const NO_TARGET_SPELLS = Object.keys(SPELL_TARGETS)
  .filter(e => SPELL_TARGETS[e] === "none");
export function canCastSpell(state, side, handCard, lane = null) {
  const def = defOf(handCard);
  if (state.winner || state.turn !== side || def.kind !== "spell"
      || state.heroes[side].energy < def.cost) return false;
  const target = SPELL_TARGETS[def.effect];
  if (target === "none") return true;
  if (lane === null || lane < 0 || lane > 2) return false;
  if (target === "enemy-creature") return !!state.board[other(side)][lane];
  if (target === "own-creature") return !!state.board[side][lane];
  return true; // enemy-lane: empty lane sends it through to the hero
}
export function castSpell(state, side, uid, lane = null) {
  const handCard = state.heroes[side].hand.find(c => c.uid === uid);
  if (!handCard || !canCastSpell(state, side, handCard, lane)) return false;
  const def = defOf(handCard);
  spendForCard(state, side, handCard);
  if (side === "player") state.stats.spellsCast += 1;
  const foe = other(side);
  emit(state, "spell", { side, lane, name: def.name, suit: def.suit, effect: def.effect });
  if (def.effect === "damage-lane") {
    if (state.board[foe][lane]) damageCreature(state, foe, lane, def.amount, { source: "spell" });
    else damageHero(state, foe, def.amount, "spell");
  } else if (def.effect === "weaken-lane") {
    const c = state.board[foe][lane];
    if (c) { c.atk = Math.max(0, c.atk - def.amount); damageCreature(state, foe, lane, 1, { source: "spell" }); }
  } else if (def.effect === "buff-lane") {
    const c = state.board[side][lane];
    if (c) { c.atk += def.amount; c.hp += def.amount; c.maxHp += def.amount; c.aegis = true;
             emit(state, "buff", { side, lane, name: defOf(c).name }); }
  } else if (def.effect === "heal-draw") {
    healHero(state, side, def.amount);
    drawCards(state, side, 1);
  } else if (def.effect === "damage-all-enemy") {
    for (let l = 0; l < 3; l++) if (state.board[foe][l]) damageCreature(state, foe, l, def.amount, { source: "spell" });
  } else if (def.effect === "freeze-lane") {
    const c = state.board[foe][lane];
    if (c) { c.frozen = true; c.ready = false;
             emit(state, "freeze", { side: foe, lane, name: defOf(c).name }); }
  } else if (def.effect === "burn-draw") {
    damageHero(state, foe, def.amount, "spell");
    drawCards(state, side, 1);
  } else if (def.effect === "draw-two") {
    drawCards(state, side, def.amount);
  } else if (def.effect === "heal-court") {
    for (const c of state.board[side]) if (c) c.hp = Math.min(c.maxHp, c.hp + def.amount);
    healHero(state, side, 2);
    emit(state, "buff", { side, lane: null, name: def.name });
  } else if (def.effect === "buff-all") {
    for (const c of state.board[side]) if (c) {
      c.atk += def.amount; c.hp += def.amount; c.maxHp += def.amount;
    }
    emit(state, "buff", { side, lane: null, name: def.name });
  }
  noteSuitPlayed(state, side, def.suit);
  checkWinner(state);
  return true;
}
export function guardsOf(state, side) {
  return state.board[side].map((c, lane) => (c && defOf(c).kw.includes("guard") ? lane : -1))
    .filter(l => l >= 0);
}
// Where an attack from `lane` must go: a Guard if any stands, else the
// creature opposite, else the hero. Returns {kind, lane}.
export function attackTarget(state, side, lane) {
  const foe = other(side);
  const guards = guardsOf(state, foe);
  if (guards.length && !guards.includes(lane)) {
    const weakest = guards.sort((a, b) => state.board[foe][a].hp - state.board[foe][b].hp)[0];
    return { kind: "creature", lane: weakest, forcedByGuard: true };
  }
  if (state.board[foe][lane]) return { kind: "creature", lane };
  return { kind: "hero", lane };
}
export function canAttack(state, side, lane) {
  const c = state.board[side][lane];
  return !state.winner && state.turn === side && !!c && c.ready && !c.exhausted && c.atk > 0;
}
export function attack(state, side, lane) {
  if (!canAttack(state, side, lane)) return false;
  const foe = other(side);
  const attacker = state.board[side][lane];
  const def = defOf(attacker);
  const target = attackTarget(state, side, lane);
  attacker.exhausted = true;
  attacker.ready = false;
  emit(state, "attack", { side, lane, targetLane: target.lane, targetKind: target.kind,
                          name: def.name, forcedByGuard: !!target.forcedByGuard });
  const power = attacker.atk
    + (state.weather.id === "wildfire" && def.suit === "ember" ? 1 : 0);
  let dealt = 0;
  if (target.kind === "hero") {
    dealt = damageHero(state, foe, power, "attack");
    if (side === "player" && state.rival.passive === "warden-thorns"
        && state.board[side][lane] === attacker)
      damageCreature(state, side, lane, 1, { source: "thorns" });
  } else {
    const defender = state.board[foe][target.lane];
    const defenderAtk = defender ? defender.atk : 0;
    const defenderHp = defender ? defender.hp : 0;
    const defenderAegis = defender ? defender.aegis : false;
    const defenderVenom = defender ? defOf(defender).kw.includes("venom") : false;
    dealt = damageCreature(state, foe, target.lane, power,
                           { venom: def.kw.includes("venom") });
    if (def.kw.includes("pierce") && !defenderAegis && power > defenderHp) {
      const spill = power - defenderHp;
      emit(state, "pierce", { side, lane, amount: spill, name: def.name });
      damageHero(state, foe, spill, "pierce");
    }
    if (state.board[side][lane] === attacker && defenderAtk > 0) {
      damageCreature(state, side, lane, defenderAtk, { venom: defenderVenom });
    }
  }
  if (def.kw.includes("drain") && dealt > 0) {
    healHero(state, side, dealt);
    noteCombo(state, side, "blood-price");
  }
  checkWinner(state);
  return true;
}
export function brace(state, side, lane) {
  const c = state.board[side][lane];
  if (state.winner || state.turn !== side || !c || !c.ready || c.exhausted) return false;
  c.exhausted = true; c.ready = false;
  const gain = side === "player" && state.boon?.id === "second-wind" ? 4 : 2;
  c.hp += gain; c.maxHp += gain; c.aegis = true;
  if (side === "player") {
    state.stats.braces += 1;
    if (defOf(c).kw.includes("guard")) noteCombo(state, side, "iron-bastion");
  }
  emit(state, "brace", { side, lane, name: defOf(c).name });
  return true;
}
export function kindle(state, side, uid) {
  const hero = state.heroes[side];
  const card = hero.hand.find(c => c.uid === uid);
  if (state.winner || state.turn !== side || hero.kindled || !card) return false;
  hero.hand = hero.hand.filter(c => c.uid !== uid);
  hero.kindled = true;
  hero.kindledThisTurn = true;
  hero.energy += side === "player" && state.boon?.id === "kindled-soul" ? 2 : 1;
  if (side === "player") state.stats.kindles += 1;
  emit(state, "kindle", { side, name: defOf(card).name, suit: defOf(card).suit });
  return true;
}
// The Warden's telegraphed intent: readable, so the player can counter it.
export function enemyIntent(state) {
  const board = state.board.enemy.filter(Boolean);
  const readyAtk = state.board.enemy.reduce((sum, c, lane) => {
    if (!c) return sum;
    const t = attackTarget(state, "enemy", lane);
    return sum + (t.kind === "hero" ? c.atk : 0);
  }, 0);
  if (state.winner) return "The duel is decided";
  if (readyAtk >= state.heroes.player.hp && readyAtk > 0) return "☠ LETHAL — it strikes for the throne!";
  if (guardsOf(state, "player").length) return "⚔ It must break your Guard first";
  if (readyAtk >= 6) return `⚔ It will strike your hero for ${readyAtk}`;
  if (board.length === 0) return "✦ It gathers its court";
  if (state.heroes.enemy.hand.length >= 5) return "✦ A full hand — expect summons";
  return "⚔ It presses the lanes";
}
export function victoryStars(state) {
  if (state.winner !== "player") return 0;
  const hp = state.heroes.player.hp;
  return hp >= 20 ? 3 : hp >= 10 ? 2 : 1;
}

// Opening mulligan: once, on your first turn, shuffle the hand back and
// redraw the same number of cards.
export function mulligan(state) {
  const hero = state.heroes.player;
  if (state.winner || state.turn !== "player" || state.round !== 1 || state.mulliganUsed)
    return false;
  state.mulliganUsed = true;
  const count = hero.hand.length;
  hero.deck = shuffled([...hero.deck, ...hero.hand], state.rng);
  hero.hand = [];
  drawCards(state, "player", count, true);
  emit(state, "mulligan", { side: "player", count });
  return true;
}
