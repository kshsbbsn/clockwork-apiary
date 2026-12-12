// Boot and game flow: owns the run state, routes clicks and keys to the
// combat engine and room logic, and sets up the deterministic scenes the
// screenshots are taken from (?shot=cover|map|reward|boss&seed=N).

import { makeRng, seedFromText } from './rng.js';
import { CARDS, RELICS, POTIONS, REWARD_POOL, makeCard, starterDeck, cardPrice } from './cards.js';
import { generateMap, findNode } from './mapgen.js';
import {
  startCombat, spawnEnemy, playCard, usePotion, endPlayerTurn, enemyAct,
  finishEnemyTurn, healPlayer, log,
} from './combat.js';
import { renderApp } from './render.js';
import { playSound, setMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = params.has('seed') ? seedFromText(params.get('seed')) : (Math.random() * 1e9) >>> 0;

let currentSeed = seed;

function newRun(difficulty = 'keeper', freshSeed = false) {
  if (freshSeed) currentSeed = (Math.random() * 1e9) >>> 0;
  const rng = makeRng(currentSeed);
  const maxHp = difficulty === 'gentle' ? 88 : difficulty === 'swarm' ? 72 : 80;
  return {
    seed: currentSeed,
    rng,
    difficulty,
    screen: 'title',
    hp: maxHp,
    maxHp,
    pollen: 60,
    deck: starterDeck(),
    relics: [],
    potions: ['honeyTonic', null, null],
    map: generateMap(rng),
    floor: -1,
    currentNodeId: null,
    visited: [],
    combat: null,
    reward: null,
    shop: null,
    event: null,
    treasureRelicId: null,
    modal: null,
    muted: false,
    log: [],
    floaters: [],
    stats: { rooms: 0, slain: 0, cardsPlayed: 0 },
  };
}

let run = newRun();
const app = document.getElementById('app');

function draw() {
  app.innerHTML = renderApp(run);
}

function clearFloatersSoon() {
  if (run.floaters.length === 0) return;
  setTimeout(() => {
    run.floaters = [];
    draw();
  }, 1100);
}

function randomRelic() {
  const pool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return pool.length ? run.rng.pick(pool) : null;
}

function gainRelic(relicId) {
  if (!relicId || run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === 'extraComb') {
    run.maxHp += 12;
    healPlayer(run, 12, true);
  }
  playSound('relic');
}

function gainPotion() {
  const slot = run.potions.indexOf(null);
  if (slot === -1) return null;
  const potionId = run.rng.pick(Object.keys(POTIONS));
  run.potions[slot] = potionId;
  return potionId;
}

function cardChoices(count) {
  const weighted = [];
  for (const id of REWARD_POOL) {
    const rarity = CARDS[id].rarity;
    const copies = rarity === 'rare' ? 1 : rarity === 'uncommon' ? 3 : 6;
    for (let i = 0; i < copies; i++) weighted.push(id);
  }
  const chosen = new Set();
  while (chosen.size < count) chosen.add(run.rng.pick(weighted));
  return [...chosen];
}

function enterRoom(node) {
  run.currentNodeId = node.id;
  run.floor = node.floor;
  run.visited.push(node.id);
  run.stats.rooms += 1;
  run.log = [];
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    run.screen = 'combat';
    startCombat(run, node.type);
    playSound('card');
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'shop') {
    run.shop = {
      cards: cardChoices(4).map((cardId) => ({ cardId, sold: false })),
      relicId: randomRelic(),
      relicSold: false,
      potionId: run.rng.pick(Object.keys(POTIONS)),
      potionSold: false,
      removed: false,
      removing: false,
    };
    run.screen = 'shop';
  } else if (node.type === 'treasure') {
    run.treasureRelicId = randomRelic() || 'honeyHeart';
    run.screen = 'treasure';
  } else {
    run.event = makeEvent();
    run.screen = 'event';
  }
  draw();
}

const EVENTS = [
  {
    id: 'fountain',
    title: 'The Singing Fountain',
    text: 'A fountain hums in three-part harmony. Its water smells of rain and, faintly, of cake. Your bees lean toward it, hopeful.',
    choices: [
      { label: 'Drink deeply', hint: 'Heal 14 HP' },
      { label: 'Fill your pockets', hint: 'Gain 70 Pollen, lose 6 HP to the fountain\'s opinion' },
      { label: 'Hum along', hint: 'Upgrade a random card' },
    ],
  },
  {
    id: 'moth',
    title: 'The Cartographer Moth',
    text: 'An elderly moth unrolls a map of the garden drawn on a petal. "Shortcuts, keeper. Also, one of these paths is a drawing of soup."',
    choices: [
      { label: 'Buy the map', hint: 'Pay 50 Pollen, gain a relic' },
      { label: 'Trade a story', hint: 'Gain a random card' },
      { label: 'Politely decline', hint: 'Heal 6 HP and move on' },
    ],
  },
  {
    id: 'shrine',
    title: 'Shrine of the First Bee',
    text: 'A wax shrine, older than the garden. The inscription reads: GIVE, AND THE HIVE GIVES BACK. Probably. The last word is chewed.',
    choices: [
      { label: 'Offer 8 HP', hint: 'Gain a relic' },
      { label: 'Offer a card', hint: 'Remove a random card, gain 90 Pollen' },
      { label: 'Bow and leave', hint: 'Nothing happens' },
    ],
  },
  {
    id: 'picnic',
    title: 'An Abandoned Picnic',
    text: 'Someone left in a hurry: sandwiches, a thermos, and a note saying BACK IN FIVE MINUTES dated three summers ago.',
    choices: [
      { label: 'Eat a sandwich', hint: 'Heal 10 HP, maybe more' },
      { label: 'Search the basket', hint: 'Gain a nectar vial and 40 Pollen' },
      { label: 'Take the thermos', hint: 'Gain 2 Strength in your next combat… as a card' },
    ],
  },
];

function makeEvent() {
  const base = run.rng.pick(EVENTS);
  return { ...base, resolved: null };
}

function resolveEvent(choiceIndex) {
  const event = run.event;
  let text = '';
  if (event.id === 'fountain') {
    if (choiceIndex === 0) { healPlayer(run, 14, true); text = 'The water tastes like the first day of spring. You heal 14 HP.'; }
    if (choiceIndex === 1) { run.pollen += 70; run.hp = Math.max(1, run.hp - 6); text = 'The fountain accepts your pockets and fines you 6 HP. Net: +70 Pollen.'; }
    if (choiceIndex === 2) {
      const candidates = run.deck.filter((card) => !card.upgraded);
      if (candidates.length) run.rng.pick(candidates).upgraded = true;
      text = 'Your harmony is surprisingly good. A card in your deck glows and improves.';
    }
  } else if (event.id === 'moth') {
    if (choiceIndex === 0) {
      if (run.pollen >= 50) { run.pollen -= 50; gainRelic(randomRelic()); text = 'The map is mostly soup, but the relic tucked inside it is real.'; }
      else text = 'You cannot afford the map. The moth shrugs with all six legs.';
    }
    if (choiceIndex === 1) {
      const cardId = run.rng.pick(REWARD_POOL);
      run.deck.push(makeCard(cardId));
      text = `The moth weeps at your story and presses ${CARDS[cardId].name} into your hands.`;
    }
    if (choiceIndex === 2) { healPlayer(run, 6, true); text = 'The moth bows. The rest does you good: +6 HP.'; }
  } else if (event.id === 'shrine') {
    if (choiceIndex === 0) { run.hp = Math.max(1, run.hp - 8); gainRelic(randomRelic()); text = 'The wax warms. Something ancient approves, and leaves a relic.'; }
    if (choiceIndex === 1) {
      const index = run.rng.int(0, run.deck.length - 1);
      const [removed] = run.deck.splice(index, 1);
      run.pollen += 90;
      text = `The shrine accepts ${CARDS[removed.id].name} and returns 90 Pollen in change.`;
    }
    if (choiceIndex === 2) text = 'You bow. The shrine, politely, does nothing.';
  } else if (event.id === 'picnic') {
    if (choiceIndex === 0) {
      const extra = run.rng.chance(0.4) ? 8 : 0;
      healPlayer(run, 10 + extra, true);
      text = extra ? 'An exceptional sandwich. You heal 18 HP.' : 'A good sandwich. You heal 10 HP.';
    }
    if (choiceIndex === 1) { gainPotion(); run.pollen += 40; text = 'A vial and 40 Pollen, still fresh after three summers. Garden magic.'; }
    if (choiceIndex === 2) { run.deck.push(makeCard('queensOrder')); text = 'Inside the thermos: a card. Queen\'s Order joins your deck.'; }
  }
  event.resolved = text;
  playSound('coin');
  draw();
}

function combatWon() {
  if (!run.combat) return;
  const nodeType = run.combat.nodeType;
  if (nodeType === 'boss') {
    run.screen = 'victory';
    playSound('victory');
    draw();
    return;
  }
  let pollen = nodeType === 'elite' ? run.rng.int(65, 90) : run.rng.int(28, 48);
  if (run.relics.includes('pollenPurse')) pollen = Math.round(pollen * 1.3);
  run.pollen += pollen;
  if (run.relics.includes('honeyHeart')) healPlayer(run, 4, true);
  let relicId = null;
  if (nodeType === 'elite') {
    relicId = randomRelic();
    gainRelic(relicId);
    if (run.relics.includes('vialBelt')) gainPotion();
  }
  let potionId = null;
  if (run.rng.chance(0.35)) potionId = gainPotion();
  run.reward = { pollen, cards: cardChoices(3), relicId, potionId };
  run.combat = null;
  run.screen = 'reward';
  playSound('coin');
  draw();
}

function afterCombatCheck() {
  if (!run.combat || run.combat.ending) return false;
  if (run.combat.phase === 'won' || run.combat.phase === 'lost') run.combat.ending = true;
  if (run.combat.phase === 'won') {
    setTimeout(combatWon, 650);
    return true;
  }
  if (run.combat.phase === 'lost') {
    setTimeout(() => {
      run.screen = 'defeat';
      playSound('defeat');
      draw();
    }, 650);
    return true;
  }
  return false;
}

function doEndTurn() {
  if (!run.combat || run.combat.phase !== 'player') return;
  playSound('turn');
  const actors = endPlayerTurn(run);
  draw();
  let delay = 420;
  for (const uid of actors) {
    setTimeout(() => {
      if (!run.combat) return;
      const before = run.hp;
      enemyAct(run, uid);
      if (run.hp < before) playSound('hurt');
      draw();
      clearFloatersSoon();
      afterCombatCheck();
    }, delay);
    delay += 520;
  }
  setTimeout(() => {
    if (!run.combat || run.combat.phase !== 'enemy') return;
    finishEnemyTurn(run);
    draw();
    clearFloatersSoon();
    afterCombatCheck();
  }, delay + 120);
}

function shopPrice(base) {
  return Math.round(base * (run.relics.includes('goldenKey') ? 0.75 : 1));
}

const actions = {
  difficulty(arg) {
    run = newRun(arg, true);
    playSound('click');
    draw();
  },
  start() {
    run.screen = 'map';
    playSound('relic');
    draw();
  },
  restart() {
    const difficulty = run.difficulty;
    run = newRun(difficulty, true);
    run.screen = 'map';
    draw();
  },
  node(arg) {
    const node = findNode(run.map, Number(arg));
    if (node) enterRoom(node);
  },
  card(arg) {
    if (!run.combat) return;
    const result = playCard(run, Number(arg), null);
    if (result === 'ok') playSound('card');
    if (result === 'no-energy') log(run, 'Not enough Energy for that card.');
    draw();
    clearFloatersSoon();
    afterCombatCheck();
  },
  target(arg) {
    if (!run.combat || run.combat.selectedUid === null) return;
    const result = playCard(run, run.combat.selectedUid, Number(arg));
    if (result === 'ok') playSound('hit');
    draw();
    clearFloatersSoon();
    afterCombatCheck();
  },
  potion(arg) {
    if (usePotion(run, Number(arg)) === 'ok') playSound('heal');
    draw();
    clearFloatersSoon();
    afterCombatCheck();
  },
  'end-turn': doEndTurn,
  'reward-card'(arg) {
    run.deck.push(makeCard(arg));
    run.reward = null;
    run.screen = 'map';
    playSound('card');
    draw();
  },
  'reward-skip'() {
    run.reward = null;
    run.screen = 'map';
    draw();
  },
  'rest-heal'() {
    healPlayer(run, Math.floor(run.maxHp * 0.3), true);
    playSound('heal');
    run.screen = 'map';
    draw();
  },
  'rest-upgrade'(arg) {
    const card = run.deck.find((c) => c.uid === Number(arg));
    if (card) card.upgraded = true;
    playSound('relic');
    run.screen = 'map';
    draw();
  },
  'shop-card'(arg) {
    const item = run.shop.cards[Number(arg)];
    const price = shopPrice(cardPrice(item.cardId));
    if (!item.sold && run.pollen >= price) {
      run.pollen -= price;
      item.sold = true;
      run.deck.push(makeCard(item.cardId));
      playSound('coin');
    }
    draw();
  },
  'shop-relic'() {
    const price = shopPrice(160);
    if (!run.shop.relicSold && run.pollen >= price) {
      run.pollen -= price;
      run.shop.relicSold = true;
      gainRelic(run.shop.relicId);
    }
    draw();
  },
  'shop-potion'() {
    const price = shopPrice(50);
    if (!run.shop.potionSold && run.pollen >= price && run.potions.includes(null)) {
      run.pollen -= price;
      run.shop.potionSold = true;
      run.potions[run.potions.indexOf(null)] = run.shop.potionId;
      playSound('coin');
    }
    draw();
  },
  'shop-remove'() {
    run.shop.removing = !run.shop.removing;
    draw();
  },
  'shop-remove-card'(arg) {
    const price = shopPrice(75);
    if (run.pollen < price) return;
    const index = run.deck.findIndex((c) => c.uid === Number(arg));
    if (index === -1) return;
    run.pollen -= price;
    run.deck.splice(index, 1);
    run.shop.removed = true;
    run.shop.removing = false;
    playSound('coin');
    draw();
  },
  'event-choice'(arg) {
    resolveEvent(Number(arg));
  },
  'treasure-take'() {
    gainRelic(run.treasureRelicId);
    run.pollen += 35;
    run.screen = 'map';
    draw();
  },
  'leave-room'() {
    run.screen = 'map';
    draw();
  },
  deck() {
    run.modal = 'deck';
    draw();
  },
  pile(arg) {
    run.modal = arg;
    draw();
  },
  help() {
    run.modal = 'help';
    draw();
  },
  'close-modal'() {
    run.modal = null;
    draw();
  },
  mute() {
    run.muted = !run.muted;
    setMuted(run.muted);
    draw();
  },
};

app.addEventListener('click', (event) => {
  const stop = event.target.closest('[data-stop]');
  const target = event.target.closest('[data-action]');
  if (!target) return;
  if (stop && target.classList.contains('modal-backdrop')) return;
  const action = actions[target.dataset.action];
  if (action) action(target.dataset.arg);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (run.modal) { run.modal = null; draw(); return; }
    if (run.combat && run.combat.selectedUid !== null) {
      run.combat.selectedUid = null;
      draw();
    }
    return;
  }
  if (run.screen !== 'combat' || !run.combat || run.modal) return;
  if (event.key.toLowerCase() === 'e' || event.key === 'Enter') {
    doEndTurn();
    return;
  }
  const index = Number(event.key) - 1;
  if (index >= 0 && index < run.combat.hand.length) {
    actions.card(String(run.combat.hand[index].uid));
  }
});

// --- Deterministic scenes for screenshots: real game states, set up
// through the same functions a player reaches, frozen at a good moment.
function shotSetup(kind) {
  run = newRun('keeper');
  run.relics = ['brassSmoker', 'swiftWings', 'honeyHeart'];
  run.potions = ['honeyTonic', 'venomFlask', null];
  run.pollen = 187;
  if (kind === 'map') {
    run.screen = 'map';
    const path = [run.map[0][1], null, null, null];
    run.currentNodeId = path[0].id;
    run.visited = [path[0].id];
    for (let floor = 1; floor <= 3; floor++) {
      const current = findNode(run.map, run.currentNodeId);
      const next = findNode(run.map, current.next[0]);
      run.visited.push(next.id);
      run.currentNodeId = next.id;
    }
    run.floor = 3;
    run.hp = 58;
    run.deck.push(makeCard('swarmCall'), makeCard('queensOrder', true), makeCard('venomVial'));
    return;
  }
  if (kind === 'reward') {
    run.floor = 4;
    run.hp = 49;
    run.deck.push(makeCard('doubleSting'), makeCard('smokePuff'));
    run.reward = {
      pollen: 44,
      cards: ['grandSwarm', 'hiveMind', 'royalJelly'],
      relicId: 'amberEye',
      potionId: null,
    };
    run.relics.push('amberEye');
    run.screen = 'reward';
    return;
  }
  // Combat scenes: cover is a mid-run fight, boss is the finale.
  run.floor = kind === 'boss' ? 8 : 3;
  run.hp = kind === 'boss' ? 63 : 57;
  run.deck.push(
    makeCard('swarmCall'), makeCard('queensOrder', true), makeCard('venomVial'),
    makeCard('guardBees'), makeCard('frenzy'), makeCard('honeyShield'),
  );
  run.screen = 'combat';
  startCombat(run, kind === 'boss' ? 'boss' : 'battle');
  if (kind !== 'boss') {
    // The showcase fight: a hornet about to strike, a moth about to weaken.
    const hornet = spawnEnemy(run, 'hornet');
    hornet.intent = { kind: 'attack', value: 7 };
    const moth = spawnEnemy(run, 'frostMoth');
    moth.intent = { kind: 'weak', value: 2 };
    run.combat.enemies = [hornet, moth];
  } else {
    const queen = run.combat.enemies[0];
    queen.intent = { kind: 'multi', value: 5, hits: 3 };
    const helper = spawnEnemy(run, 'spiderling');
    helper.intent = { kind: 'venom', value: 3 };
    run.combat.enemies = [queen, helper];
  }
  const c = run.combat;
  c.turn = kind === 'boss' ? 4 : 3;
  c.energy = 3;
  c.playerBlock = kind === 'boss' ? 11 : 8;
  c.playerStrength = 2;
  c.hand = kind === 'boss'
    ? [makeCard('grandSwarm'), makeCard('waxArmor', true), makeCard('frenzy'), makeCard('royalJelly'), makeCard('sting', true)]
    : [makeCard('swarmCall'), makeCard('queensOrder', true), makeCard('venomVial'), makeCard('honeyShield'), makeCard('doubleSting')];
  c.drawPile = run.deck.slice(0, 7);
  c.discard = run.deck.slice(7, 11);
  if (c.enemies[0]) {
    c.enemies[0].hp = Math.round(c.enemies[0].maxHp * 0.68);
    c.enemies[0].vuln = 2;
  }
  if (c.enemies[1]) c.enemies[1].venom = 3;
  run.log = kind === 'boss'
    ? ['Queen of Thorns calls a Spiderling to her side!', 'Grand Swarm is ready. The hive holds its breath.']
    : ['Hornet Ruffian blocks the path!', 'Your bees circle, waiting for the word.'];
}

const shot = params.get('shot');
if (shot) shotSetup(shot);
draw();
