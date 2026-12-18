// EMBERFALL court content: the six-rival Court Ladder, nine draftable
// boons, and twelve feats. Data only — state.js resolves the effects.

// ---- The Court Ladder: six named rivals, each with a passive rule, a
// suit-biased deck, and (for the later seats) a creature already seated.
export const RIVALS = [
  { id: "cinder-squire", name: "PELL", title: "the Cinder Squire", glyph: "♟",
    suit: "ember", hpMod: -3, bonusCard: 0, startCreature: null, passive: "none",
    passiveText: "No passive — a fair first duel." },
  { id: "tide-seer", name: "MOTHER VESS", title: "the Tide-Seer", glyph: "●",
    suit: "tide", hpMod: 0, bonusCard: 0, startCreature: null, passive: "tide-draw",
    passiveText: "Tide-Seer: draws an extra card every 3rd round." },
  { id: "thorn-mother", name: "SISTER BRIAR", title: "the Thorn Mother", glyph: "▲",
    suit: "thorn", hpMod: 1, bonusCard: 0, startCreature: "thorn-sprout", passive: "thorn-regen",
    passiveText: "Thorn Mother: her creatures mend 1 each turn; a Sprout starts seated." },
  { id: "void-oracle", name: "THE VOID ORACLE", title: "she who read this duel", glyph: "★",
    suit: "star", hpMod: 1, bonusCard: 0, startCreature: null, passive: "star-aegis",
    passiveText: "Void Oracle: her first summon each turn gains Aegis." },
  { id: "forge-tyrant", name: "KAEL", title: "the Forge-Tyrant", glyph: "♞",
    suit: "ember", hpMod: 2, bonusCard: 1, startCreature: null, passive: "ember-might",
    passiveText: "Forge-Tyrant: his Ember creatures arrive with +1 attack." },
  { id: "ashen-warden", name: "THE ASHEN WARDEN", title: "keeper of the cinder throne", glyph: "♜",
    suit: "star", hpMod: 3, bonusCard: 1, startCreature: "ash-squire", passive: "warden-thorns",
    passiveText: "Ashen Warden: creatures that strike him take 1 damage; a Squire starts seated." },
];
export const RIVAL_BY_ID = Object.fromEntries(RIVALS.map(r => [r.id, r]));

// ---- Boons: draft 1 of 3 before each duel.
export const BOONS = [
  { id: "ember-heart", glyph: "♥", name: "Ember Heart",
    text: "Your hero gains +5 max health." },
  { id: "kindled-soul", glyph: "🔥", name: "Kindled Soul",
    text: "Kindling a card grants +2 energy instead of +1." },
  { id: "resonance-choir", glyph: "✦", name: "Resonance Choir",
    text: "A resonance pair mends you for 3 instead of 1." },
  { id: "deep-pockets", glyph: "🃏", name: "Deep Pockets",
    text: "Start the duel with 2 extra cards." },
  { id: "first-flame", glyph: "⚡", name: "First Flame",
    text: "+2 energy on your first turn." },
  { id: "aegis-court", glyph: "🛡", name: "Aegis Court",
    text: "Your creatures costing 4+ arrive with Aegis." },
  { id: "dominion-banner", glyph: "♛", name: "Dominion Banner",
    text: "Court Dominion also mends you for 2." },
  { id: "thorn-pact", glyph: "🌿", name: "Thorn Pact",
    text: "Your creatures mend 1 at the start of your turn." },
  { id: "second-wind", glyph: "💨", name: "Second Wind",
    text: "Bracing grants +4 health instead of +2." },
];
export const BOON_BY_ID = Object.fromEntries(BOONS.map(b => [b.id, b]));

// ---- Feats: twelve honours, checked against a finished duel's stats.
export const FEATS = [
  { id: "first-blood", glyph: "🩸", name: "First Blood", text: "Destroy a creature.",
    check: (s) => s.stats.slain >= 1 },
  { id: "court-champion", glyph: "♛", name: "Court Champion", text: "Win a duel.",
    check: (s) => s.winner === "player" },
  { id: "flawless", glyph: "💎", name: "Flawless Court", text: "Win with 25+ health left.",
    check: (s) => s.winner === "player" && s.heroes.player.hp >= 25 },
  { id: "comeback", glyph: "🌅", name: "From the Ashes", text: "Win with 5 or less health left.",
    check: (s) => s.winner === "player" && s.heroes.player.hp <= 5 },
  { id: "swift", glyph: "⚔", name: "Swift Verdict", text: "Win by round 7.",
    check: (s) => s.winner === "player" && s.round <= 7 },
  { id: "slayer", glyph: "☠", name: "Court Slayer", text: "Destroy 8 creatures in one duel.",
    check: (s) => s.stats.slain >= 8 },
  { id: "resonant", glyph: "✦", name: "Resonance Singer", text: "Sing 3 resonance pairs.",
    check: (s) => s.stats.resonance >= 3 },
  { id: "kindler", glyph: "🔥", name: "Master Kindler", text: "Kindle 3 cards in one duel.",
    check: (s) => (s.stats.kindles || 0) >= 3 },
  { id: "bulwark", glyph: "🛡", name: "Bulwark", text: "Brace 3 times in one duel.",
    check: (s) => (s.stats.braces || 0) >= 3 },
  { id: "dominion", glyph: "♜", name: "Court Dominion", text: "Hold all three lanes at turn start.",
    check: (s) => (s.stats.dominions || 0) >= 1 },
  { id: "spellweaver", glyph: "✨", name: "Spellweaver", text: "Cast 4 spells in one duel.",
    check: (s) => s.stats.spellsCast >= 4 },
  { id: "hoarder", glyph: "🃏", name: "Grand Parade", text: "Play 15 cards in one duel.",
    check: (s) => s.stats.cardsPlayed >= 15 },
];
export function earnedFeats(state) {
  return FEATS.filter(f => { try { return f.check(state); } catch { return false; } });
}

// ---- Named combos: eight synergies the chronicle calls out by name the
// first time each fires in a duel.
export const COMBOS = {
  "ember-chain":   { glyph: "◆", name: "Ember Chain",    text: "Play 2 Ember cards in a turn." },
  "tide-chorus":   { glyph: "●", name: "Tide Chorus",    text: "Play 2 Tide cards in a turn." },
  "thorn-bloom":   { glyph: "▲", name: "Thorn Bloom",    text: "Play 2 Thorn cards in a turn." },
  "star-alignment":{ glyph: "★", name: "Star Alignment", text: "Play 2 Star cards in a turn." },
  "pyre-surge":    { glyph: "🔥", name: "Pyre Surge",     text: "Kindle, then summon in the same turn." },
  "iron-bastion":  { glyph: "🛡", name: "Iron Bastion",   text: "Brace a Guard." },
  "blood-price":   { glyph: "🩸", name: "Blood Price",    text: "Mend through Drain." },
  "court-dominion":{ glyph: "♛", name: "Court Dominion", text: "Hold all three lanes at turn start." },
};
export const SUIT_COMBO = { ember: "ember-chain", tide: "tide-chorus",
  thorn: "thorn-bloom", star: "star-alignment" };

// ---- Battlefield weather: the court turns every round, announced on the
// table so both duellists play around it.
export const WEATHERS = [
  { id: "ashfall",   glyph: "🌋", name: "ASHFALL",
    text: "At round start both heroes take 1 damage." },
  { id: "eclipse",   glyph: "🌑", name: "ECLIPSE",
    text: "Both duellists gain +1 energy this round." },
  { id: "wildfire",  glyph: "🔥", name: "WILDFIRE",
    text: "Ember creatures deal +1 damage when they attack." },
  { id: "sanctuary", glyph: "🕊", name: "SANCTUARY",
    text: "Each hero mends 1 at the start of their turn." },
];
export function weatherForRound(round) {
  return WEATHERS[(Math.max(1, round) - 1) % WEATHERS.length];
}
