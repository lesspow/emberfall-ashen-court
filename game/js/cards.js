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
  pierce:"Pierce — excess damage spills through to the enemy hero.",
  regen: "Regen — mends 2 health at the start of its owner's turn.",
  echo:  "Echo — when it dies, its owner draws a card.",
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

  // ---- Court expansion: the full 49-card pool ----
  { id:"spark-imp",     name:"Spark Imp",       suit:"ember", kind:"creature", cost:1, atk:2, hp:1, motif:"👺", kw:["rush","pierce"],
    text:"<b>Rush, Pierce.</b> Small, fast, through." },
  { id:"war-drummer",   name:"War Drummer",     suit:"ember", kind:"creature", cost:2, atk:2, hp:3, motif:"🥁", kw:["rally"],
    text:"<b>Rally.</b> The court marches to her beat." },
  { id:"cinder-drake",  name:"Cinder Drake",    suit:"ember", kind:"creature", cost:3, atk:4, hp:2, motif:"🦎", kw:["pierce"],
    text:"<b>Pierce.</b> Its breath does not stop at shields." },
  { id:"inferno-giant", name:"Inferno Giant",   suit:"ember", kind:"creature", cost:6, atk:7, hp:6, motif:"🗻", kw:["blast"], blast:1,
    text:"<b>Blast 1.</b> A mountain that learned arson." },
  { id:"pyre-rite",     name:"Pyre Rite",       suit:"ember", kind:"spell", cost:1, motif:"🕯", effect:"burn-draw", amount:2,
    text:"Deal <b>2 damage</b> to the enemy hero and <b>draw a card</b>." },
  { id:"ember-brand",   name:"Ember Brand",     suit:"ember", kind:"spell", cost:1, motif:"🔱", effect:"buff-lane", amount:1,
    text:"Your creature in a lane gains <b>+1/+1</b> and <b>Aegis</b>." },
  { id:"pearl-diver",   name:"Pearl Diver",     suit:"tide", kind:"creature", cost:2, atk:2, hp:2, motif:"🤿", kw:["draw","echo"],
    text:"<b>Insight, Echo.</b> She surfaces with secrets." },
  { id:"moon-jelly",    name:"Moon Jelly",      suit:"tide", kind:"creature", cost:3, atk:1, hp:6, motif:"🪼", kw:["guard","regen"],
    text:"<b>Guard, Regen.</b> It heals in moonlight." },
  { id:"frost-naga",    name:"Frost Naga",      suit:"tide", kind:"creature", cost:4, atk:3, hp:5, motif:"❄", kw:["drain","regen"],
    text:"<b>Drain, Regen.</b> Cold hands, warm heart, stolen warmth." },
  { id:"kraken-spawn",  name:"Kraken Spawn",    suit:"tide", kind:"creature", cost:5, atk:5, hp:6, motif:"🦑", kw:["pierce"],
    text:"<b>Pierce.</b> Eight arms, no manners." },
  { id:"riptide",       name:"Riptide",         suit:"tide", kind:"spell", cost:3, motif:"🌀", effect:"draw-two", amount:2,
    text:"<b>Draw 2 cards.</b> The current provides." },
  { id:"cleansing-rain",name:"Cleansing Rain",  suit:"tide", kind:"spell", cost:2, motif:"🌧", effect:"heal-court", amount:3,
    text:"Your creatures mend <b>3</b>; your hero mends <b>2</b>." },
  { id:"deep-freeze",   name:"Deep Freeze",     suit:"tide", kind:"spell", cost:2, motif:"🧊", effect:"freeze-lane", amount:0,
    text:"<b>Freeze</b> an enemy creature: it skips its next attack." },
  { id:"spore-cap",     name:"Spore Cap",       suit:"thorn", kind:"creature", cost:1, atk:1, hp:3, motif:"🍄", kw:["echo"],
    text:"<b>Echo.</b> It dies whispering spores." },
  { id:"briar-archer",  name:"Briar Archer",    suit:"thorn", kind:"creature", cost:3, atk:3, hp:3, motif:"🎯", kw:["pierce"],
    text:"<b>Pierce.</b> Her arrows pass through the hedge — and you." },
  { id:"grave-moss",    name:"Grave Moss",      suit:"thorn", kind:"creature", cost:4, atk:2, hp:7, motif:"⚰", kw:["guard","regen"],
    text:"<b>Guard, Regen.</b> The graveyard is patient." },
  { id:"thorn-queen",   name:"Thorn Queen",     suit:"thorn", kind:"creature", cost:6, atk:5, hp:7, motif:"👸", kw:["venom","rally"],
    text:"<b>Venom, Rally.</b> The hedge has a sovereign." },
  { id:"overgrowth",    name:"Overgrowth",      suit:"thorn", kind:"spell", cost:3, motif:"🌿", effect:"buff-all", amount:1,
    text:"Your creatures gain <b>+1/+1</b>." },
  { id:"root-bind",     name:"Root Bind",       suit:"thorn", kind:"spell", cost:2, motif:"🪢", effect:"freeze-lane", amount:0,
    text:"<b>Freeze</b> an enemy creature: roots hold it fast." },
  { id:"nebula-cat",    name:"Nebula Cat",      suit:"star", kind:"creature", cost:2, atk:3, hp:2, motif:"🐈", kw:["rush","echo"],
    text:"<b>Rush, Echo.</b> Nine lives, one per star." },
  { id:"chronomancer",  name:"Chronomancer",    suit:"star", kind:"creature", cost:4, atk:2, hp:4, motif:"⏳", kw:["draw","regen"],
    text:"<b>Insight, Regen.</b> He has already mended." },
  { id:"eclipse-knight",name:"Eclipse Knight",  suit:"star", kind:"creature", cost:5, atk:5, hp:4, motif:"🌒", kw:["aegis","pierce"],
    text:"<b>Aegis, Pierce.</b> She rides the shadow's edge." },
  { id:"second-dawn",   name:"Second Dawn",     suit:"star", kind:"spell", cost:4, motif:"🌅", effect:"heal-draw", amount:6,
    text:"Mend your hero for <b>6</b> and <b>draw a card</b>." },
  { id:"supernova",     name:"Supernova",       suit:"star", kind:"spell", cost:6, motif:"💥", effect:"damage-all-enemy", amount:3,
    text:"Deal <b>3 damage</b> to every enemy creature." },
];
export const CARD_BY_ID = Object.fromEntries(CARD_POOL.map(c => [c.id, c]));
// A 36-card court deck drawn from the 49-card pool: pairs of the early
// game, single legends and spells. A rival's suit bias swaps two neutral
// singles for two more cards of their suit.
const BIAS_SWAPS = {
  ember: ["spark-imp", "cinder-drake"], tide: ["pearl-diver", "moon-jelly"],
  thorn: ["spore-cap", "briar-archer"], star: ["nebula-cat", "chronomancer"],
};
export function buildDeckIds(biasSuit = null) {
  const pairs = ["cinder-fox","ash-squire","tide-sprite","thorn-sprout","ember-archer",
    "reef-warden","briar-wolf","star-moth","spark-imp","spore-cap","pearl-diver","nebula-cat"];
  const singles = ["forge-knight","mist-serpent","moss-golem","magma-brute","wavecaller","venom-dryad","comet-rider","void-oracle",
    "phoenix-herald","elder-treant","abyss-leviathan","ashen-dragon","thorn-queen","eclipse-knight","inferno-giant","kraken-spawn",
    "ember-bolt","tide-mend","thorn-snare","starfall","court-blessing","pyre-rite","riptide","overgrowth"];
  // 8 early pairs + 4 more early singles + 16 legends/spells = 36
  let deck = [...pairs.slice(0, 8), ...pairs.slice(0, 8), ...pairs.slice(8), ...singles.slice(0, 12), ...singles.slice(16, 20)]; // 12 legends + 4 spells
  if (biasSuit && BIAS_SWAPS[biasSuit]) {
    deck = deck.slice(0, -2).concat(BIAS_SWAPS[biasSuit]);
  }
  return deck;
}
export function suitMatchesLane(suit, laneIndex) {
  return suit === "star" || SUITS[suit].lane === laneIndex;
}
