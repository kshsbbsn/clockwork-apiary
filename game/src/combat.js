// The combat engine: turns, energy, block, statuses and enemy intents.
// It mutates the run object boot.js owns and appends human-readable lines
// to run.log plus floating numbers to run.floaters for the renderer.

import { cardDef, POTIONS } from './cards.js';
import { SPECIES, encounterFor } from './creatures.js';

let enemyUid = 1;

export function log(run, text) {
  run.log.push(text);
  if (run.log.length > 40) run.log.shift();
}

export function floater(run, target, text, kind) {
  run.floaters.push({ id: Math.random().toString(36).slice(2), target, text, kind });
}

function makeEnemy(rng, speciesId, difficulty) {
  const species = SPECIES[speciesId];
  const scale = difficulty === 'gentle' ? 0.85 : difficulty === 'swarm' ? 1.2 : 1;
  const hp = Math.round(rng.int(species.hp[0], species.hp[1]) * scale);
  const enemy = {
    uid: enemyUid++,
    speciesId,
    name: species.name,
    hp,
    maxHp: hp,
    block: 0,
    strength: 0,
    vuln: 0,
    weak: 0,
    venom: 0,
    moveIndex: rng.int(0, species.moves.length - 1),
    intent: null,
    elite: Boolean(species.elite),
    boss: Boolean(species.boss),
    summoned: false,
  };
  enemy.intent = species.moves[enemy.moveIndex];
  return enemy;
}

export function spawnEnemy(run, speciesId) {
  return makeEnemy(run.rng, speciesId, run.difficulty);
}

export function startCombat(run, nodeType) {
  const speciesIds = encounterFor(run.rng, run.floor, nodeType);
  const enemies = speciesIds.map((id) => makeEnemy(run.rng, id, run.difficulty));
  run.combat = {
    nodeType,
    enemies,
    drawPile: run.rng.shuffle(run.deck),
    hand: [],
    discard: [],
    exhaust: [],
    energy: 3,
    maxEnergy: 3,
    turn: 0,
    playerBlock: 0,
    playerStrength: 0,
    playerVuln: 0,
    playerWeak: 0,
    playerVenom: 0,
    thorns: 0,
    regen: 0,
    drawBonus: 0,
    energyBonus: 0,
    retainBlock: false,
    firstAttackUsed: false,
    selectedUid: null,
    phase: 'player',
    cardsPlayed: 0,
  };
  const c = run.combat;
  if (run.relics.includes('brassSmoker')) c.playerBlock += 7;
  if (run.relics.includes('queenCrown')) c.playerStrength += 1;
  if (run.relics.includes('thornBrooch')) c.thorns += 2;
  if (run.relics.includes('moonLantern')) healPlayer(run, 2, true);
  log(run, `${enemies.map((e) => e.name).join(' and ')} ${enemies.length > 1 ? 'block' : 'blocks'} the path!`);
  beginPlayerTurn(run, true);
}

export function healPlayer(run, amount, quiet = false) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  const healed = run.hp - before;
  if (healed > 0 && !quiet) {
    floater(run, 'player', `+${healed}`, 'heal');
    log(run, `You heal ${healed} HP.`);
  }
  return healed;
}

function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      log(run, 'Discard pile shuffled into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn += 1;
  c.phase = 'player';
  c.selectedUid = null;
  if (!first && !c.retainBlock) c.playerBlock = 0;
  // Venom ticks on enemies, then counts down.
  for (const enemy of c.enemies) {
    if (enemy.venom > 0 && enemy.hp > 0) {
      enemy.hp -= enemy.venom;
      floater(run, enemy.uid, `☠ ${enemy.venom}`, 'venom');
      log(run, `${enemy.name} takes ${enemy.venom} Venom damage.`);
      enemy.venom -= 1;
    }
  }
  if (c.playerVenom > 0) {
    run.hp -= c.playerVenom;
    floater(run, 'player', `☠ ${c.playerVenom}`, 'venom');
    log(run, `Venom stings you for ${c.playerVenom}.`);
    c.playerVenom -= 1;
  }
  if (c.regen > 0) healPlayer(run, c.regen, true);
  c.energy = c.maxEnergy + c.energyBonus;
  if (first && run.relics.includes('sundial')) c.energy += 1;
  let draw = 5 + c.drawBonus;
  if (first && run.relics.includes('swiftWings')) draw += 2;
  drawCards(run, draw);
  checkCombatEnd(run);
}

function damageEnemy(run, enemy, raw, sourceName) {
  const c = run.combat;
  let amount = raw;
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  floater(run, enemy.uid, dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'damage' : 'block');
  log(run, `${sourceName} hits ${enemy.name} for ${dealt}${blocked ? ` (${blocked} blocked)` : ''}.`);
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    run.stats.slain += 1;
    log(run, `${enemy.name} is defeated!`);
  }
  return dealt;
}

function damagePlayer(run, raw, sourceName) {
  const c = run.combat;
  let amount = raw;
  if (c.playerVuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(c.playerBlock, amount);
  c.playerBlock -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  floater(run, 'player', dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'hurt' : 'block');
  log(run, `${sourceName} hits you for ${dealt}${blocked ? ` (${blocked} blocked)` : ''}.`);
  return dealt;
}

export function aliveEnemies(run) {
  return run.combat.enemies.filter((e) => e.hp > 0);
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c) return null;
  if (run.hp <= 0) {
    run.hp = 0;
    c.phase = 'lost';
    return 'lost';
  }
  if (aliveEnemies(run).length === 0) {
    c.phase = 'won';
    return 'won';
  }
  return null;
}

export function canPlay(run, card) {
  const c = run.combat;
  return c && c.phase === 'player' && cardDef(card).cost <= c.energy;
}

// Plays a card. Returns 'ok', 'needs-target', or an error string.
export function playCard(run, cardUid, targetUid) {
  const c = run.combat;
  const index = c.hand.findIndex((card) => card.uid === cardUid);
  if (index === -1) return 'not-in-hand';
  const card = c.hand[index];
  const def = cardDef(card);
  if (c.phase !== 'player') return 'not-your-turn';
  if (def.cost > c.energy) return 'no-energy';
  const alive = aliveEnemies(run);
  let target = null;
  if (def.target === 'enemy') {
    target = alive.find((e) => e.uid === targetUid) || (alive.length === 1 ? alive[0] : null);
    if (!target) {
      c.selectedUid = cardUid;
      return 'needs-target';
    }
  }
  c.energy -= def.cost;
  c.hand.splice(index, 1);
  c.selectedUid = null;
  c.cardsPlayed += 1;
  run.stats.cardsPlayed += 1;
  const targets = def.target === 'all' ? alive : target ? [target] : [];
  if (def.dmg) {
    let bonus = c.playerStrength;
    if (!c.firstAttackUsed && run.relics.includes('amberEye')) bonus += 6;
    c.firstAttackUsed = true;
    const perHit = Math.max(0, def.dmg + bonus - (c.playerWeak > 0 ? Math.ceil((def.dmg + bonus) / 4) : 0));
    for (let hit = 0; hit < (def.hits || 1); hit++) {
      for (const enemy of targets) {
        if (enemy.hp > 0) damageEnemy(run, enemy, perHit, def.name);
      }
    }
  }
  for (const enemy of targets) {
    if (enemy.hp <= 0) continue;
    if (def.vuln) { enemy.vuln += def.vuln; floater(run, enemy.uid, `◎ ${def.vuln}`, 'debuff'); }
    if (def.weak) { enemy.weak += def.weak; floater(run, enemy.uid, `↓ ${def.weak}`, 'debuff'); }
    if (def.venom) { enemy.venom += def.venom; floater(run, enemy.uid, `☠ ${def.venom}`, 'venom'); }
  }
  if (def.block) {
    c.playerBlock += def.block;
    floater(run, 'player', `🛡 ${def.block}`, 'block');
    log(run, `${def.name}: gain ${def.block} Block.`);
  }
  if (def.strength) { c.playerStrength += def.strength; log(run, `${def.name}: +${def.strength} Strength.`); }
  if (def.thorns) { c.thorns += def.thorns; log(run, `${def.name}: thorns ${c.thorns}.`); }
  if (def.regen) { c.regen += def.regen; log(run, `${def.name}: heal ${c.regen} each turn.`); }
  if (def.drawBonus) { c.drawBonus += def.drawBonus; log(run, `${def.name}: draw +${def.drawBonus} each turn.`); }
  if (def.energyBonus) { c.energyBonus += def.energyBonus; log(run, `${def.name}: energy +${def.energyBonus} each turn.`); }
  if (def.retainBlock) { c.retainBlock = true; log(run, `${def.name}: Block no longer resets.`); }
  if (def.heal) healPlayer(run, def.heal);
  if (def.energy) { c.energy += def.energy; log(run, `${def.name}: +${def.energy} Energy.`); }
  if (def.draw) drawCards(run, def.draw);
  if (def.exhaust || def.type === 'power') c.exhaust.push(card);
  else c.discard.push(card);
  checkCombatEnd(run);
  return 'ok';
}

export function usePotion(run, slot) {
  const c = run.combat;
  const potionId = run.potions[slot];
  if (!potionId || !c || c.phase !== 'player') return 'cannot';
  run.potions[slot] = null;
  const name = POTIONS[potionId].name;
  if (potionId === 'honeyTonic') healPlayer(run, 14);
  if (potionId === 'strengthSerum') { c.playerStrength += 2; log(run, `${name}: +2 Strength.`); }
  if (potionId === 'blockBrew') { c.playerBlock += 14; floater(run, 'player', '🛡 14', 'block'); }
  if (potionId === 'venomFlask') {
    for (const enemy of aliveEnemies(run)) enemy.venom += 7;
    log(run, `${name}: 7 Venom to all enemies.`);
  }
  checkCombatEnd(run);
  return 'ok';
}

// Ends the player turn and returns the list of enemy uids that will act,
// so boot.js can animate them one at a time.
export function endPlayerTurn(run) {
  const c = run.combat;
  c.discard.push(...c.hand);
  c.hand = [];
  c.selectedUid = null;
  c.phase = 'enemy';
  for (const enemy of c.enemies) {
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
  }
  log(run, '— Enemy turn —');
  return aliveEnemies(run).map((e) => e.uid);
}

export function enemyAct(run, enemyUidValue) {
  const c = run.combat;
  const enemy = c.enemies.find((e) => e.uid === enemyUidValue);
  if (!enemy || enemy.hp <= 0 || run.hp <= 0) return;
  enemy.block = 0;
  const move = enemy.intent;
  const weakCut = enemy.weak > 0 ? 0.75 : 1;
  const strike = (value) => Math.max(0, Math.floor((value + enemy.strength) * weakCut));
  switch (move.kind) {
    case 'attack': {
      const dealt = damagePlayer(run, strike(move.value), enemy.name);
      if (dealt >= 0 && c.thorns > 0 && enemy.hp > 0) damageEnemy(run, enemy, c.thorns, 'Thorns');
      break;
    }
    case 'multi': {
      for (let i = 0; i < move.hits && run.hp > 0; i++) {
        damagePlayer(run, strike(move.value), enemy.name);
        if (c.thorns > 0 && enemy.hp > 0) damageEnemy(run, enemy, c.thorns, 'Thorns');
        if (enemy.hp <= 0) break;
      }
      break;
    }
    case 'block':
      enemy.block += move.value;
      floater(run, enemy.uid, `🛡 ${move.value}`, 'block');
      log(run, `${enemy.name} gains ${move.value} Block.`);
      break;
    case 'buff':
      enemy.strength += move.value;
      floater(run, enemy.uid, `↑ +${move.value}`, 'buff');
      log(run, `${enemy.name} grows stronger (+${move.value} Strength).`);
      break;
    case 'weak':
      c.playerWeak += move.value;
      floater(run, 'player', `↓ Weak ${move.value}`, 'debuff');
      log(run, `${enemy.name} weakens you.`);
      break;
    case 'vuln':
      c.playerVuln += move.value;
      floater(run, 'player', `◎ Vuln ${move.value}`, 'debuff');
      log(run, `${enemy.name} makes you Vulnerable.`);
      break;
    case 'venom':
      c.playerVenom += move.value;
      floater(run, 'player', `☠ ${move.value}`, 'venom');
      log(run, `${enemy.name} poisons you (${move.value} Venom).`);
      break;
    case 'healAlly': {
      const ally = aliveEnemies(run).filter((e) => e.uid !== enemy.uid)
        .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] || enemy;
      ally.hp = Math.min(ally.maxHp, ally.hp + move.value);
      floater(run, ally.uid, `+${move.value}`, 'heal');
      log(run, `${enemy.name} heals ${ally.name} for ${move.value}.`);
      break;
    }
    case 'summon': {
      if (!enemy.summoned && aliveEnemies(run).length < 3) {
        enemy.summoned = true;
        const helper = makeEnemy(run.rng, 'spiderling', run.difficulty);
        c.enemies.push(helper);
        log(run, `${enemy.name} calls a Spiderling to her side!`);
      } else {
        damagePlayer(run, strike(10), enemy.name);
      }
      break;
    }
    default:
      break;
  }
  const species = SPECIES[enemy.speciesId];
  enemy.moveIndex = (enemy.moveIndex + 1) % species.moves.length;
  enemy.intent = species.moves[enemy.moveIndex];
  checkCombatEnd(run);
}

export function finishEnemyTurn(run) {
  const c = run.combat;
  if (c.playerWeak > 0) c.playerWeak -= 1;
  if (c.playerVuln > 0) c.playerVuln -= 1;
  if (checkCombatEnd(run)) return;
  beginPlayerTurn(run);
}
