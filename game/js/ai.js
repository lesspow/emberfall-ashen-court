// The Ashen Warden: a readable opponent. It values resonance lanes, takes
// favourable trades, guards when behind, and hunts lethal — with skill
// setting how often it simply picks a lesser line.
import { suitMatchesLane } from "./cards.js";
import { attackTarget, canAttack, canCastSpell, canPlayCreature, defOf, guardsOf } from "./state.js";

const SIDE = "enemy", FOE = "player";
function creatureValue(def) {
  let v = def.atk * 1.15 + def.hp;
  if (def.kw.includes("guard")) v += 1.4;
  if (def.kw.includes("venom")) v += 1.6;
  if (def.kw.includes("aegis")) v += 1.1;
  if (def.kw.includes("drain")) v += 1.0;
  if (def.kw.includes("rush")) v += 0.8;
  if (def.kw.includes("draw")) v += 1.2;
  if (def.kw.includes("rally")) v += 1.0;
  if (def.kw.includes("pierce")) v += 0.9;
  if (def.kw.includes("regen")) v += 0.9;
  if (def.kw.includes("echo")) v += 0.9;
  if (def.blast) v += def.blast * 0.9;
  return v;
}
function pickBest(state, options) {
  if (!options.length) return null;
  options.sort((a, b) => b.score - a.score);
  const skill = state.diff.aiSkill;
  if (options.length > 1 && state.rng() > skill && state.rng() < 0.55) {
    return options[Math.min(options.length - 1, 1 + Math.floor(state.rng() * 2))];
  }
  return options[0];
}
function spellOptions(state) {
  const out = [];
  const hero = state.heroes[SIDE];
  for (const card of hero.hand) {
    const def = defOf(card);
    if (def.kind !== "spell" || hero.energy < def.cost) continue;
    if (def.effect === "damage-all-enemy") {
      const targets = state.board[FOE].filter(Boolean);
      const kills = targets.filter(c => c.hp <= def.amount && !c.aegis).length;
      if (targets.length >= 2 || kills >= 1)
        out.push({ kind: "spell", uid: card.uid, lane: null, score: 4 + targets.length * 2 + kills * 3 });
    } else if (def.effect === "heal-draw") {
      if (hero.hp <= hero.maxHp - 6)
        out.push({ kind: "spell", uid: card.uid, lane: null, score: 3 + (hero.maxHp - hero.hp) * 0.2 });
    } else if (def.effect === "damage-lane") {
      for (let lane = 0; lane < 3; lane++) {
        if (!canCastSpell(state, SIDE, card, lane)) continue;
        const c = state.board[FOE][lane];
        if (c && c.hp <= def.amount && !c.aegis)
          out.push({ kind: "spell", uid: card.uid, lane, score: 5 + creatureValue(defOf(c)) * 0.5 });
        else if (!c && state.heroes[FOE].hp <= def.amount)
          out.push({ kind: "spell", uid: card.uid, lane, score: 99 });
      }
    } else if (def.effect === "weaken-lane") {
      for (let lane = 0; lane < 3; lane++) {
        const c = state.board[FOE][lane];
        if (c && c.atk >= 3 && canCastSpell(state, SIDE, card, lane))
          out.push({ kind: "spell", uid: card.uid, lane, score: 2.5 + c.atk * 0.7 });
      }
    } else if (def.effect === "freeze-lane") {
      for (let lane = 0; lane < 3; lane++) {
        const c = state.board[FOE][lane];
        if (c && c.ready && c.atk >= 3 && canCastSpell(state, SIDE, card, lane))
          out.push({ kind: "spell", uid: card.uid, lane, score: 2.2 + c.atk * 0.8 });
      }
    } else if (def.effect === "burn-draw") {
      out.push({ kind: "spell", uid: card.uid, lane: null,
        score: state.heroes[FOE].hp <= def.amount ? 99 : 3.2 });
    } else if (def.effect === "draw-two") {
      if (hero.hand.length <= 5)
        out.push({ kind: "spell", uid: card.uid, lane: null, score: 3.0 });
    } else if (def.effect === "heal-court") {
      const wounded = state.board[SIDE].filter(c => c && c.hp < c.maxHp).length;
      if (wounded >= 2 || hero.hp <= hero.maxHp - 8)
        out.push({ kind: "spell", uid: card.uid, lane: null, score: 2.6 + wounded });
    } else if (def.effect === "buff-all") {
      const mine = state.board[SIDE].filter(Boolean).length;
      if (mine >= 2)
        out.push({ kind: "spell", uid: card.uid, lane: null, score: 2.4 + mine * 1.1 });
    } else if (def.effect === "buff-lane") {
      for (let lane = 0; lane < 3; lane++) {
        const c = state.board[SIDE][lane];
        if (c && c.ready && canCastSpell(state, SIDE, card, lane))
          out.push({ kind: "spell", uid: card.uid, lane, score: 3.4 });
      }
    }
  }
  return out;
}
function summonOptions(state) {
  const out = [];
  const hero = state.heroes[SIDE];
  const playerThreat = state.board[FOE].reduce((s, c) => s + (c ? c.atk : 0), 0);
  for (const card of hero.hand) {
    const def = defOf(card);
    if (def.kind !== "creature" || hero.energy < def.cost) continue;
    for (let lane = 0; lane < 3; lane++) {
      if (!canPlayCreature(state, SIDE, card, lane)) continue;
      let score = creatureValue(def) - def.cost * 0.55;
      if (suitMatchesLane(def.suit, lane)) score += 2.1;            // resonance +1/+1
      if (hero.suitsPlayed[def.suit] === 1 && !hero.resonanceDone) score += 1.8; // pair draw
      const opposite = state.board[FOE][lane];
      if (def.blast && opposite && opposite.hp <= def.blast && !opposite.aegis) score += 3.2;
      if (def.kw.includes("guard") && playerThreat >= 5) score += 2.0;
      if (def.kw.includes("rush") && !opposite && !guardsOf(state, FOE).length) {
        score += 1.2;
        if (def.atk + (suitMatchesLane(def.suit, lane) ? 1 : 0) >= state.heroes[FOE].hp) score += 60;
      }
      if (opposite && def.atk >= opposite.hp && def.hp > opposite.atk) score += 1.1; // wins its lane
      out.push({ kind: "summon", uid: card.uid, lane, score });
    }
  }
  return out;
}
function attackOptions(state) {
  const out = [];
  for (let lane = 0; lane < 3; lane++) {
    if (!canAttack(state, SIDE, lane)) continue;
    const attacker = state.board[SIDE][lane];
    const def = defOf(attacker);
    const target = attackTarget(state, SIDE, lane);
    let score;
    if (target.kind === "hero") {
      score = 3 + attacker.atk * 1.3;
      if (attacker.atk >= state.heroes[FOE].hp) score = 100;
    } else {
      const defender = state.board[FOE][target.lane];
      const kills = defender.aegis ? false
        : attacker.atk >= defender.hp || def.kw.includes("venom");
      const survives = attacker.aegis || attacker.hp > defender.atk;
      score = kills && survives ? 6 + creatureValue(defOf(defender)) * 0.6
        : kills ? 3.6 + creatureValue(defOf(defender)) * 0.45 - creatureValue(def) * 0.35
        : 0.6 + attacker.atk * 0.4 - (survives ? 0 : 2.4);
      if (def.kw.includes("drain")) score += 1.0;
    }
    out.push({ kind: "attack", lane, score });
    // Bracing a wounded Guard can be worth more than a doomed swing.
    if (def.kw.includes("guard") && attacker.hp <= 2 && state.heroes[SIDE].hp <= 14)
      out.push({ kind: "brace", lane, score: 4.2 });
  }
  return out;
}
function kindleOption(state) {
  const hero = state.heroes[SIDE];
  if (hero.kindled || hero.hand.length < 3) return null;
  const unlocks = hero.hand.some(c => defOf(c).cost === hero.energy + 1
    && (defOf(c).kind === "spell" || state.board[SIDE].some(s => !s)));
  if (!unlocks) return null;
  const spare = [...hero.hand].sort((a, b) => defOf(a).cost - defOf(b).cost)[0];
  if (defOf(spare).cost > 2) return null;
  return { kind: "kindle", uid: spare.uid, score: 2.2 };
}
// One action at a time; the caller animates, then asks again. Null = pass.
export function nextAiAction(state) {
  if (state.winner || state.turn !== SIDE) return null;
  const spells = spellOptions(state);
  const lethal = spells.find(o => o.score >= 99);
  if (lethal) return lethal;
  const summons = summonOptions(state);
  const attacks = attackOptions(state);
  // Summon before attacking (rally/blast can change the trades), unless a
  // lethal swing is already on the board.
  const lethalSwing = attacks.find(o => o.score >= 100);
  if (lethalSwing) return lethalSwing;
  const best = pickBest(state, [...spells, ...summons]);
  if (best && best.score > 0.4) return best;
  const kindle = kindleOption(state);
  if (kindle && summonOptions(state).length === 0) {
    // Only kindle if the extra energy actually unlocks a follow-up play.
    state.heroes[SIDE].energy += 1;
    const unlocks = summonOptions(state).length + spellOptions(state).length > 0;
    state.heroes[SIDE].energy -= 1;
    if (unlocks) return kindle;
  }
  const swing = pickBest(state, attacks);
  if (swing && swing.score > 0.2) return swing;
  return null;
}
