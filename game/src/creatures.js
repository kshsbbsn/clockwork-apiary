// The garden's troublemakers. Each species has a move pattern; combat.js
// walks the pattern and shows the next move as an intent bubble, so the
// player always plans against a known threat.
// Move kinds: attack, multi, block, buff, weak, vuln, venom, healAlly, summon.

export const SPECIES = {
  hornet: {
    name: 'Hornet Ruffian', hp: [28, 34], hue: 42, kind: 'hornet',
    moves: [
      { kind: 'attack', value: 7 },
      { kind: 'multi', value: 3, hits: 2 },
      { kind: 'buff', value: 2 },
    ],
  },
  beetle: {
    name: 'Garden Beetle', hp: [36, 43], hue: 150, kind: 'beetle',
    moves: [
      { kind: 'block', value: 9 },
      { kind: 'attack', value: 9 },
      { kind: 'attack', value: 6 },
    ],
  },
  frostMoth: {
    name: 'Frost Moth', hp: [25, 31], hue: 205, kind: 'moth',
    moves: [
      { kind: 'weak', value: 2 },
      { kind: 'attack', value: 6 },
      { kind: 'attack', value: 8 },
    ],
  },
  spiderling: {
    name: 'Spiderling', hp: [22, 27], hue: 275, kind: 'spider',
    moves: [
      { kind: 'venom', value: 3 },
      { kind: 'attack', value: 5 },
      { kind: 'attack', value: 7 },
    ],
  },
  antSoldier: {
    name: 'Ant Soldier', hp: [30, 37], hue: 12, kind: 'ant',
    moves: [
      { kind: 'attack', value: 8 },
      { kind: 'buff', value: 2 },
      { kind: 'multi', value: 4, hits: 2 },
    ],
  },
  snailKnight: {
    name: 'Snail Knight', hp: [48, 57], hue: 95, kind: 'snail',
    moves: [
      { kind: 'block', value: 14 },
      { kind: 'attack', value: 11 },
      { kind: 'block', value: 8 },
      { kind: 'attack', value: 13 },
    ],
  },
  pondFrog: {
    name: 'Pond Frog', hp: [32, 39], hue: 130, kind: 'frog',
    moves: [
      { kind: 'healAlly', value: 9 },
      { kind: 'attack', value: 7 },
      { kind: 'vuln', value: 2 },
    ],
  },
  waspDuelist: {
    name: 'Wasp Duelist', hp: [64, 73], hue: 48, kind: 'hornet', elite: true,
    moves: [
      { kind: 'multi', value: 4, hits: 3 },
      { kind: 'buff', value: 3 },
      { kind: 'attack', value: 14 },
      { kind: 'multi', value: 5, hits: 2 },
    ],
  },
  bearCub: {
    name: 'Honey Bear Cub', hp: [80, 92], hue: 28, kind: 'bear', elite: true,
    moves: [
      { kind: 'attack', value: 13 },
      { kind: 'block', value: 12 },
      { kind: 'attack', value: 16 },
      { kind: 'buff', value: 2 },
    ],
  },
  thornQueen: {
    name: 'Queen of Thorns', hp: [138, 152], hue: 330, kind: 'queen', boss: true,
    moves: [
      { kind: 'attack', value: 12 },
      { kind: 'summon', value: 1 },
      { kind: 'multi', value: 5, hits: 3 },
      { kind: 'buff', value: 3 },
      { kind: 'attack', value: 19 },
      { kind: 'weak', value: 2 },
    ],
  },
};

// Encounter tables by how deep into the hive-garden the run has climbed.
export const ENCOUNTERS = {
  early: [
    ['hornet'],
    ['beetle'],
    ['frostMoth', 'spiderling'],
    ['antSoldier'],
    ['spiderling', 'spiderling'],
  ],
  mid: [
    ['hornet', 'frostMoth'],
    ['snailKnight'],
    ['pondFrog', 'antSoldier'],
    ['beetle', 'hornet'],
    ['frostMoth', 'frostMoth'],
  ],
  late: [
    ['snailKnight', 'spiderling'],
    ['antSoldier', 'antSoldier'],
    ['pondFrog', 'beetle'],
    ['hornet', 'hornet', 'frostMoth'],
  ],
  elite: [['waspDuelist'], ['bearCub'], ['waspDuelist', 'spiderling']],
  boss: [['thornQueen']],
};

export function encounterFor(rng, floor, nodeType) {
  if (nodeType === 'boss') return ENCOUNTERS.boss[0].slice();
  if (nodeType === 'elite') return rng.pick(ENCOUNTERS.elite).slice();
  const table = floor <= 2 ? ENCOUNTERS.early : floor <= 5 ? ENCOUNTERS.mid : ENCOUNTERS.late;
  return rng.pick(table).slice();
}

export function intentLabel(move, strength) {
  switch (move.kind) {
    case 'attack': return { icon: '⚔', text: String(move.value + strength), title: 'Will attack' };
    case 'multi': return { icon: '⚔', text: `${move.value + strength}×${move.hits}`, title: 'Will attack repeatedly' };
    case 'block': return { icon: '🛡', text: String(move.value), title: 'Will gain Block' };
    case 'buff': return { icon: '↑', text: `+${move.value} Str`, title: 'Will grow stronger' };
    case 'weak': return { icon: '↓', text: 'Weak', title: 'Will weaken you' };
    case 'vuln': return { icon: '◎', text: 'Vuln', title: 'Will make you Vulnerable' };
    case 'venom': return { icon: '☠', text: String(move.value), title: 'Will poison you' };
    case 'healAlly': return { icon: '✚', text: String(move.value), title: 'Will heal an ally' };
    case 'summon': return { icon: '✦', text: 'Summon', title: 'Will call for help' };
    default: return { icon: '?', text: '', title: 'Unknown' };
  }
}
