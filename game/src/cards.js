// Every card, relic and nectar vial in The Clockwork Apiary.
// A card definition is data; combat.js interprets the effect fields:
// dmg/hits, block, draw, energy, strength, vuln, weak, venom, heal,
// thorns, regen, drawBonus, energyBonus, retainBlock, exhaust.
// `up` overrides fields when the card is upgraded at a rest room.

export const CARDS = {
  sting: {
    name: 'Sting', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy',
    icon: 'sting', dmg: 7, text: 'Deal 7 damage.', up: { dmg: 10, text: 'Deal 10 damage.' },
  },
  waxWall: {
    name: 'Wax Wall', cost: 1, type: 'skill', rarity: 'starter', target: 'self',
    icon: 'wall', block: 6, text: 'Gain 6 Block.', up: { block: 9, text: 'Gain 9 Block.' },
  },
  forage: {
    name: 'Forage', cost: 0, type: 'skill', rarity: 'starter', target: 'self',
    icon: 'flower', draw: 1, text: 'Draw 1 card.', up: { draw: 2, text: 'Draw 2 cards.' },
  },
  doubleSting: {
    name: 'Double Sting', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    icon: 'sting', dmg: 4, hits: 2, text: 'Deal 4 damage twice.',
    up: { dmg: 5, text: 'Deal 5 damage twice.' },
  },
  sharpStinger: {
    name: 'Sharp Stinger', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    icon: 'sting', dmg: 9, text: 'Deal 9 damage.', up: { dmg: 13, text: 'Deal 13 damage.' },
  },
  pollenDart: {
    name: 'Pollen Dart', cost: 0, type: 'attack', rarity: 'common', target: 'enemy',
    icon: 'dart', dmg: 3, draw: 1, text: 'Deal 3 damage. Draw 1 card.',
    up: { dmg: 5, text: 'Deal 5 damage. Draw 1 card.' },
  },
  swarmCall: {
    name: 'Swarm Call', cost: 2, type: 'attack', rarity: 'common', target: 'all',
    icon: 'swarm', dmg: 5, text: 'Deal 5 damage to ALL enemies.',
    up: { dmg: 8, text: 'Deal 8 damage to ALL enemies.' },
  },
  honeyShield: {
    name: 'Honey Shield', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    icon: 'shield', block: 8, text: 'Gain 8 Block.', up: { block: 11, text: 'Gain 11 Block.' },
  },
  braceComb: {
    name: 'Brace the Comb', cost: 2, type: 'skill', rarity: 'common', target: 'self',
    icon: 'wall', block: 13, text: 'Gain 13 Block.', up: { block: 18, text: 'Gain 18 Block.' },
  },
  smokePuff: {
    name: 'Smoke Puff', cost: 1, type: 'skill', rarity: 'common', target: 'all',
    icon: 'smoke', weak: 2, text: 'ALL enemies gain 2 Weak.',
    up: { weak: 3, text: 'ALL enemies gain 3 Weak.' },
  },
  nectarSip: {
    name: 'Nectar Sip', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    icon: 'drop', heal: 4, block: 4, text: 'Heal 4 HP. Gain 4 Block.',
    up: { heal: 7, block: 6, text: 'Heal 7 HP. Gain 6 Block.' },
  },
  grubToss: {
    name: 'Grub Toss', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    icon: 'grub', dmg: 5, vuln: 1, text: 'Deal 5 damage. Apply 1 Vulnerable.',
    up: { dmg: 7, vuln: 2, text: 'Deal 7 damage. Apply 2 Vulnerable.' },
  },
  waxCoat: {
    name: 'Wax Coat', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    icon: 'coat', block: 6, draw: 1, text: 'Gain 6 Block. Draw 1 card.',
    up: { block: 9, text: 'Gain 9 Block. Draw 1 card.' },
  },
  queensOrder: {
    name: "Queen's Order", cost: 2, type: 'power', rarity: 'uncommon', target: 'self',
    icon: 'crown', strength: 2, text: 'Gain 2 Strength for this combat.',
    up: { strength: 3, text: 'Gain 3 Strength for this combat.' },
  },
  venomVial: {
    name: 'Venom Vial', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy',
    icon: 'vial', venom: 4, text: 'Apply 4 Venom. Venom ticks down each turn.',
    up: { venom: 6, text: 'Apply 6 Venom. Venom ticks down each turn.' },
  },
  royalJelly: {
    name: 'Royal Jelly', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self',
    icon: 'jelly', heal: 8, draw: 1, text: 'Heal 8 HP. Draw 1 card.',
    up: { heal: 12, draw: 2, text: 'Heal 12 HP. Draw 2 cards.' },
  },
  guardBees: {
    name: 'Guard Bees', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self',
    icon: 'swarm', block: 10, strength: 1, text: 'Gain 10 Block and 1 Strength.',
    up: { block: 14, text: 'Gain 14 Block and 1 Strength.' },
  },
  frenzy: {
    name: 'Frenzy', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    icon: 'sting', dmg: 3, hits: 3, text: 'Deal 3 damage 3 times.',
    up: { dmg: 4, text: 'Deal 4 damage 3 times.' },
  },
  thickComb: {
    name: 'Thick Comb', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self',
    icon: 'wall', block: 17, exhaust: true, text: 'Gain 17 Block. Exhaust.',
    up: { block: 23, text: 'Gain 23 Block. Exhaust.' },
  },
  insight: {
    name: 'Insight', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self',
    icon: 'eye', draw: 2, exhaust: true, text: 'Draw 2 cards. Exhaust.',
    up: { draw: 3, text: 'Draw 3 cards. Exhaust.' },
  },
  thornHoney: {
    name: 'Thorn Honey', cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    icon: 'thorn', thorns: 3, text: 'Attackers take 3 damage back.',
    up: { thorns: 5, text: 'Attackers take 5 damage back.' },
  },
  rally: {
    name: 'Rally the Hive', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self',
    icon: 'horn', energy: 1, draw: 1, exhaust: true, text: 'Gain 1 Energy. Draw 1 card. Exhaust.',
    up: { energy: 2, text: 'Gain 2 Energy. Draw 1 card. Exhaust.' },
  },
  weakPoint: {
    name: 'Weak Point', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    icon: 'dart', dmg: 4, vuln: 3, text: 'Deal 4 damage. Apply 3 Vulnerable.',
    up: { dmg: 6, vuln: 4, text: 'Deal 6 damage. Apply 4 Vulnerable.' },
  },
  waxArmor: {
    name: 'Wax Armor', cost: 2, type: 'power', rarity: 'uncommon', target: 'self',
    icon: 'coat', retainBlock: true, block: 6, text: 'Gain 6 Block. Your Block no longer resets.',
    up: { cost: 1, block: 8, text: 'Gain 8 Block. Your Block no longer resets.' },
  },
  hiveMind: {
    name: 'Hive Mind', cost: 3, type: 'power', rarity: 'rare', target: 'self',
    icon: 'eye', drawBonus: 1, energyBonus: 1, text: 'Each turn: draw 1 extra card, gain 1 extra Energy.',
    up: { cost: 2, text: 'Each turn: draw 1 extra card, gain 1 extra Energy.' },
  },
  meteorHoney: {
    name: 'Meteor Honey', cost: 3, type: 'attack', rarity: 'rare', target: 'all',
    icon: 'meteor', dmg: 15, text: 'Deal 15 damage to ALL enemies.',
    up: { dmg: 20, text: 'Deal 20 damage to ALL enemies.' },
  },
  eternalQueen: {
    name: 'Eternal Queen', cost: 3, type: 'power', rarity: 'rare', target: 'self',
    icon: 'crown', strength: 3, regen: 2, text: 'Gain 3 Strength. Heal 2 HP each turn.',
    up: { strength: 4, regen: 3, text: 'Gain 4 Strength. Heal 3 HP each turn.' },
  },
  grandSwarm: {
    name: 'Grand Swarm', cost: 3, type: 'attack', rarity: 'rare', target: 'all',
    icon: 'swarm', dmg: 6, hits: 2, text: 'Deal 6 damage to ALL enemies twice.',
    up: { dmg: 8, text: 'Deal 8 damage to ALL enemies twice.' },
  },
  amberMoment: {
    name: 'Amber Moment', cost: 2, type: 'skill', rarity: 'rare', target: 'self',
    icon: 'amber', draw: 3, energy: 2, exhaust: true, text: 'Draw 3 cards. Gain 2 Energy. Exhaust.',
    up: { draw: 4, text: 'Draw 4 cards. Gain 2 Energy. Exhaust.' },
  },
  phoenixPollen: {
    name: 'Phoenix Pollen', cost: 2, type: 'skill', rarity: 'rare', target: 'self',
    icon: 'flower', heal: 12, strength: 1, exhaust: true, text: 'Heal 12 HP. Gain 1 Strength. Exhaust.',
    up: { heal: 16, strength: 2, text: 'Heal 16 HP. Gain 2 Strength. Exhaust.' },
  },
};

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

let nextUid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: nextUid++, id, upgraded };
}

export function cardDef(card) {
  const base = CARDS[card.id];
  return card.upgraded && base.up ? { ...base, ...base.up } : base;
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCard('sting'));
  for (let i = 0; i < 4; i++) deck.push(makeCard('waxWall'));
  deck.push(makeCard('forage'));
  return deck;
}

export const RELICS = {
  brassSmoker: { name: 'Brass Smoker', icon: 'smoke', text: 'Start each combat with 7 Block.' },
  queenCrown: { name: 'Tiny Crown', icon: 'crown', text: 'Start each combat with 1 Strength.' },
  extraComb: { name: 'Extra Comb', icon: 'wall', text: '+12 Max HP, and heal 12.' },
  pollenPurse: { name: 'Pollen Purse', icon: 'pouch', text: 'Gain 30% more Pollen from battles.' },
  swiftWings: { name: 'Swift Wings', icon: 'wing', text: 'Draw 2 extra cards on turn 1.' },
  honeyHeart: { name: 'Honey Heart', icon: 'drop', text: 'Heal 4 HP after each battle.' },
  thornBrooch: { name: 'Thorn Brooch', icon: 'thorn', text: 'Attackers take 2 damage back.' },
  sundial: { name: 'Pocket Sundial', icon: 'sun', text: 'Gain 1 extra Energy on turn 1.' },
  amberEye: { name: 'Amber Eye', icon: 'amber', text: 'Your first attack each combat deals +6 damage.' },
  goldenKey: { name: 'Golden Key', icon: 'key', text: 'Shop prices are 25% lower.' },
  vialBelt: { name: 'Vial Belt', icon: 'vial', text: 'Gain a nectar vial after every elite battle.' },
  moonLantern: { name: 'Moon Lantern', icon: 'moon', text: 'Heal 2 HP at the start of each combat.' },
};

export const POTIONS = {
  honeyTonic: { name: 'Honey Tonic', icon: 'drop', text: 'Heal 14 HP.' },
  strengthSerum: { name: 'Strength Serum', icon: 'crown', text: 'Gain 2 Strength this combat.' },
  blockBrew: { name: 'Block Brew', icon: 'shield', text: 'Gain 14 Block.' },
  venomFlask: { name: 'Venom Flask', icon: 'vial', text: 'Apply 7 Venom to ALL enemies.' },
};

export function cardPrice(cardId) {
  const rarity = CARDS[cardId].rarity;
  return rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55;
}
