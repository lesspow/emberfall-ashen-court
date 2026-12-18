// EMBERFALL card pool: four suits, creatures with keywords, and court spells.
// Suits are told apart by colour AND shape: ember ◆, tide ●, thorn ▲, star ★.
export const SUITS = {
  ember: { name: "Ember", glyph: "◆", lane: 0 },
  tide:  { name: "Tide",  glyph: "●", lane: 1 },
  thorn: { name: "Thorn", glyph: "▲", lane: 2 },
  star:  { name: "Star",  glyph: "★", lane: -1 }, // star wakes in any lane
};
export const LANES = [
  { suit: "ember", name: "EMBER LANE", key: "Q" },
  { suit: "tide",  name: "TIDE LANE",  key: "W" },
  { suit: "thorn", name: "THORN LANE", key: "E" },
];
export const KEYWORD_TEXT = {
  rush:  "Rush — attacks the turn it is summoned.",
  guard: "Guard — enemies must strike Guards before anything else.",
  drain: "Drain — damage it deals mends your hero.",
  venom: "Venom — any damage it deals destroys a creature.",
  aegis: "Aegis — the first damage it takes is prevented.",
  blast: "Blast — on summon, deals damage across its lane.",
  rally: "Rally — on summon, your other creatures gain +1 attack.",
  draw:  "Insight — on summon, draw a card.",
};
// kind: creature | spell. Spell effect ids are resolved in state.js.
export const CARD_POOL = [
  // ---- Ember ◆ : aggression, blast, rush ----
  { id:"cinder-fox",    name:"Cinder Fox",      suit:"ember", kind:"creature", cost:1, atk:2, hp:1, motif:"🦊", kw:["rush"],
    text:"<b>Rush.</b> It arrives already running." },
  { id:"ash-squire",    name:"Ash Squire",      suit:"ember", kind:"creature", cost:1, atk:1, hp:3, motif:"♟", kw:["guard"],
    text:"<b>Guard.</b> First to the fire, last to leave." },
  { id:"ember-archer",  name:"Ember Archer",    suit:"ember", kind:"creature", cost:2, atk:3, hp:2, motif:"🏹", kw:["blast"], blast:1,
    text:"<b>Blast 1</b> across its lane on summon." },
  { id:"forge-knight",  name:"Forge Knight",    suit:"ember", kind:"creature", cost:3, atk:3, hp:4, motif:"♞", kw:["aegis"],
    text:"<b>Aegis.</b> The forge tempered her twice." },
  { id:"magma-brute",   name:"Magma Brute",     suit:"ember", kind:"creature", cost:4, atk:5, hp:4, motif:"🌋", kw:[],
    text:"It does not knock. The wall apologises." },
  { id:"phoenix-herald",name:"Phoenix Herald",  suit:"ember", kind:"creature", cost:5, atk:4, hp:5, motif:"🔥", kw:["blast","rally"], blast:2,
    text:"<b>Blast 2, Rally.</b> Ashes, then trumpets." },
  { id:"ember-bolt",    name:"Ember Bolt",      suit:"ember", kind:"spell", cost:2, motif:"⚡", effect:"damage-lane", amount:3,
    text:"Deal <b>3 damage</b> to a lane's creature — or through an empty lane to the hero." },
  // ---- Tide ● : draw, mend, drain ----
  { id:"tide-sprite",   name:"Tide Sprite",     suit:"tide", kind:"creature", cost:1, atk:1, hp:2, motif:"🫧", kw:["draw"],
    text:"<b>Insight.</b> It whispers what the river saw." },
  { id:"reef-warden",   name:"Reef Warden",     suit:"tide", kind:"creature", cost:2, atk:2, hp:4, motif:"🐚", kw:["guard"],
    text:"<b>Guard.</b> The reef remembers every ship." },
  { id:"mist-serpent",  name:"Mist Serpent",    suit:"tide", kind:"creature", cost:3, atk:3, hp:3, motif:"🐍", kw:["drain"],
    text:"<b>Drain.</b> It drinks the warmth from wounds." },
  { id:"wavecaller",    name:"Wavecaller",      suit:"tide", kind:"creature", cost:3, atk:2, hp:4, motif:"🌊", kw:["draw","rally"],
    text:"<b>Insight, Rally.</b> The tide answers in chorus." },
  { id:"abyss-leviathan",name:"Abyss Leviathan",suit:"tide", kind:"creature", cost:6, atk:6, hp:7, motif:"🐙", kw:["guard"],
    text:"<b>Guard.</b> Below the court, something vast turns over." },
  { id:"tide-mend",     name:"Tide Mend",       suit:"tide", kind:"spell", cost:2, motif:"💧", effect:"heal-draw", amount:4,
    text:"Mend your hero for <b>4</b> and <b>draw a card</b>." },
  // ---- Thorn ▲ : venom, bulk, growth ----
  { id:"thorn-sprout",  name:"Thorn Sprout",    suit:"thorn", kind:"creature", cost:1, atk:1, hp:1, motif:"🌱", kw:["venom"],
    text:"<b>Venom.</b> Small thorn, final lesson." },
  { id:"briar-wolf",    name:"Briar Wolf",      suit:"thorn", kind:"creature", cost:2, atk:3, hp:2, motif:"🐺", kw:["rush"],
    text:"<b>Rush.</b> The hedge parts. Teeth first." },
  { id:"moss-golem",    name:"Moss Golem",      suit:"thorn", kind:"creature", cost:3, atk:2, hp:6, motif:"🗿", kw:["guard"],
    text:"<b>Guard.</b> A hill that decided to help." },
  { id:"venom-dryad",   name:"Venom Dryad",     suit:"thorn", kind:"creature", cost:4, atk:3, hp:4, motif:"🍃", kw:["venom","drain"],
    text:"<b>Venom, Drain.</b> Sweet sap, bitter end." },
  { id:"elder-treant",  name:"Elder Treant",    suit:"thorn", kind:"creature", cost:5, atk:4, hp:8, motif:"🌳", kw:["guard","rally"],
    text:"<b>Guard, Rally.</b> The court grew around him." },
  { id:"thorn-snare",   name:"Thorn Snare",     suit:"thorn", kind:"spell", cost:1, motif:"🪤", effect:"weaken-lane", amount:2,
    text:"An enemy creature loses <b>2 attack</b> and takes <b>1 damage</b>." },
  // ---- Star ★ : wild suit, aegis, spectacle ----
  { id:"star-moth",     name:"Star Moth",       suit:"star", kind:"creature", cost:2, atk:2, hp:2, motif:"🦋", kw:["aegis","rush"],
    text:"<b>Aegis, Rush.</b> Wakes in any lane." },
  { id:"comet-rider",   name:"Comet Rider",     suit:"star", kind:"creature", cost:4, atk:4, hp:3, motif:"☄️", kw:["rush","blast"], blast:1,
    text:"<b>Rush, Blast 1.</b> She lands like punctuation." },
  { id:"void-oracle",   name:"Void Oracle",     suit:"star", kind:"creature", cost:4, atk:3, hp:5, motif:"🔮", kw:["draw","aegis"],
    text:"<b>Insight, Aegis.</b> She has read this duel before." },
  { id:"ashen-dragon",  name:"Ashen Dragon",    suit:"star", kind:"creature", cost:7, atk:7, hp:7, motif:"🐉", kw:["blast"], blast:3,
    text:"<b>Blast 3.</b> The court's first and final argument." },
  { id:"starfall",      name:"Starfall",        suit:"star", kind:"spell", cost:4, motif:"✨", effect:"damage-all-enemy", amount:2,
    text:"Deal <b>2 damage</b> to every enemy creature." },
  { id:"court-blessing",name:"Court Blessing",  suit:"star", kind:"spell", cost:2, motif:"👑", effect:"buff-lane", amount:2,
    text:"Your creature in a lane gains <b>+2/+2</b> and <b>Aegis</b>." },
];
export const CARD_BY_ID = Object.fromEntries(CARD_POOL.map(c => [c.id, c]));
// A 30-card court deck: pairs of the early game, single legends and spells.
export function buildDeckIds() {
  const pairs = ["cinder-fox","ash-squire","tide-sprite","thorn-sprout","ember-archer",
    "reef-warden","briar-wolf","star-moth"];
  const singles = ["forge-knight","mist-serpent","moss-golem","magma-brute","wavecaller","venom-dryad","comet-rider","void-oracle",
    "phoenix-herald","elder-treant","abyss-leviathan","ashen-dragon",
    "ember-bolt","tide-mend","thorn-snare","starfall","court-blessing"];
  return [...pairs, ...pairs, ...singles];
}
export function suitMatchesLane(suit, laneIndex) {
  return suit === "star" || SUITS[suit].lane === laneIndex;
}
