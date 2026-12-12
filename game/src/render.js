// Rendering: every screen of the game as HTML the boot code drops into
// the page. Buttons carry data-action attributes; boot.js owns all state
// changes, this file only describes what the player sees.

import { CARDS, RELICS, POTIONS, cardDef, cardPrice } from './cards.js';
import { SPECIES, intentLabel } from './creatures.js';
import { NODE_INFO, reachableIds, findNode } from './mapgen.js';
import { keeperArt, creatureArt, iconArt } from './art.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

export function cardHtml(card, options = {}) {
  const def = cardDef(card);
  const classes = ['card', `rarity-${def.rarity}`, `type-${def.type}`];
  if (options.playable) classes.push('playable');
  if (options.selected) classes.push('selected');
  if (options.disabled) classes.push('disabled');
  if (options.small) classes.push('small');
  const attrs = options.action
    ? `data-action="${options.action}" data-arg="${options.arg ?? card.uid}" tabindex="0" role="button"`
    : '';
  const keyHint = options.keyHint ? `<span class="key-hint">${options.keyHint}</span>` : '';
  return `<div class="${classes.join(' ')}" ${attrs} title="${esc(def.name)}">
    <div class="card-cost">${def.cost}</div>
    ${keyHint}
    <div class="card-name">${esc(def.name)}${card.upgraded ? '<span class="upgraded">+</span>' : ''}</div>
    <div class="card-art">${iconArt(def.icon)}</div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <div class="card-text">${esc(def.text)}</div>
  </div>`;
}

function relicRow(run) {
  if (run.relics.length === 0) return '<span class="muted">No relics yet</span>';
  return run.relics.map((id) => {
    const relic = RELICS[id];
    return `<span class="relic" title="${esc(relic.name)} — ${esc(relic.text)}">${iconArt(relic.icon)}</span>`;
  }).join('');
}

function potionRow(run, inCombat) {
  return run.potions.map((id, i) => {
    if (!id) return '<span class="potion empty" title="Empty vial slot">·</span>';
    const potion = POTIONS[id];
    const action = inCombat ? `data-action="potion" data-arg="${i}" role="button" tabindex="0"` : '';
    return `<span class="potion" ${action} title="${esc(potion.name)} — ${esc(potion.text)}${inCombat ? ' (click to drink)' : ''}">${iconArt(potion.icon)}</span>`;
  }).join('');
}

export function topBar(run) {
  const floorLabel = run.floor >= 8 ? '♛ Boss floor' : `Floor ${Math.max(0, run.floor) + 1} / 9`;
  return `<header class="topbar">
    <div class="brand">🐝 The Clockwork Apiary</div>
    <div class="stat hp-stat" title="Health">❤ ${run.hp} / ${run.maxHp}
      <span class="hp-bar"><span style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></span></span>
    </div>
    <div class="stat" title="Pollen, the garden's currency">✿ ${run.pollen} Pollen</div>
    <div class="stat" title="Rooms climbed">${floorLabel}</div>
    <div class="stat relics" title="Relics">${relicRow(run)}</div>
    <div class="stat potions" title="Nectar vials">${potionRow(run, run.screen === 'combat')}</div>
    <button class="mini-btn" data-action="deck">Deck (${run.deck.length})</button>
    <button class="mini-btn" data-action="help">? Help</button>
    <button class="mini-btn" data-action="mute">${run.muted ? 'Sound: Off' : 'Sound: On'}</button>
  </header>`;
}

function statusChips(pairs) {
  return pairs.filter(([, value]) => value)
    .map(([label, value]) => `<span class="chip">${label} ${value}</span>`).join('');
}

function floatersFor(run, target) {
  return run.floaters.filter((f) => String(f.target) === String(target))
    .map((f, i) => `<span class="floater ${f.kind}" style="left:${38 + i * 16}%">${esc(f.text)}</span>`).join('');
}

function enemyHtml(run, enemy) {
  const c = run.combat;
  const species = SPECIES[enemy.speciesId];
  const intent = intentLabel(enemy.intent, enemy.strength);
  const targetable = c.selectedUid !== null && enemy.hp > 0;
  const dead = enemy.hp <= 0;
  return `<div class="enemy ${enemy.boss ? 'boss' : ''} ${enemy.elite ? 'elite' : ''} ${dead ? 'dead' : ''} ${targetable ? 'targetable' : ''}"
      ${targetable ? `data-action="target" data-arg="${enemy.uid}" role="button" tabindex="0"` : ''}>
    ${dead ? '' : `<div class="intent" title="${esc(intent.title)}">${intent.icon} ${esc(intent.text)}</div>`}
    <div class="enemy-art">${creatureArt(species)}</div>
    ${floatersFor(run, enemy.uid)}
    <div class="enemy-name">${enemy.elite ? '★ ' : ''}${esc(enemy.name)}</div>
    <div class="enemy-hp"><span style="width:${(enemy.hp / enemy.maxHp) * 100}%"></span>
      <b>${enemy.hp} / ${enemy.maxHp}</b></div>
    <div class="chips">${statusChips([
      ['🛡', enemy.block], ['↑ Str', enemy.strength], ['◎ Vuln', enemy.vuln],
      ['↓ Weak', enemy.weak], ['☠ Venom', enemy.venom],
    ])}</div>
  </div>`;
}

export function combatScreen(run) {
  const c = run.combat;
  const hand = c.hand.map((card, i) => cardHtml(card, {
    action: 'card',
    playable: c.phase === 'player' && cardDef(card).cost <= c.energy,
    disabled: c.phase !== 'player' || cardDef(card).cost > c.energy,
    selected: c.selectedUid === card.uid,
    keyHint: i + 1,
  })).join('');
  const hint = c.phase === 'enemy'
    ? 'The garden strikes back…'
    : c.selectedUid !== null
      ? 'Choose a target for your card (Esc to cancel).'
      : 'Click a card to play it. Keys 1–9 play cards, E ends the turn.';
  return `<section class="scene combat-scene">
    <div class="scene-bg"></div>
    <div class="combatants">
      <div class="player-side">
        <div class="player-art">${keeperArt()}</div>
        ${floatersFor(run, 'player')}
        <div class="enemy-name">You, the Keeper</div>
        <div class="enemy-hp player-hp"><span style="width:${(run.hp / run.maxHp) * 100}%"></span>
          <b>${run.hp} / ${run.maxHp}</b></div>
        <div class="chips">${statusChips([
          ['🛡', c.playerBlock], ['↑ Str', c.playerStrength], ['◎ Vuln', c.playerVuln],
          ['↓ Weak', c.playerWeak], ['☠ Venom', c.playerVenom], ['🌵 Thorns', c.thorns],
          ['✚ Regen', c.regen],
        ])}</div>
      </div>
      <div class="enemy-side">${c.enemies.map((e) => enemyHtml(run, e)).join('')}</div>
    </div>
    <div class="combat-log">${run.log.slice(-3).map((line) => `<div>${esc(line)}</div>`).join('')}</div>
    <div class="hand-row">
      <div class="pile" data-action="pile" data-arg="draw" title="Draw pile — click to peek">
        <div class="pile-card">🐝</div><span>Deck<br>${c.drawPile.length}</span></div>
      <div class="energy-orb" title="Energy: spend it on cards, refills each turn">
        <b>${c.energy}</b><span>/ ${c.maxEnergy + c.energyBonus}</span><small>ENERGY</small></div>
      <div class="hand">${hand || '<div class="empty-hand">No cards in hand</div>'}</div>
      <div class="turn-box">
        <div class="turn-label">Turn ${c.turn}</div>
        <button class="end-turn" data-action="end-turn" ${c.phase !== 'player' ? 'disabled' : ''}>End Turn ⏎</button>
      </div>
      <div class="pile" data-action="pile" data-arg="discard" title="Discard pile — click to peek">
        <div class="pile-card discard">✿</div><span>Discard<br>${c.discard.length}</span></div>
    </div>
    <div class="hint-bar">${hint}</div>
  </section>`;
}

export function mapScreen(run) {
  const rows = run.map;
  const reachable = new Set(reachableIds(rows, run.currentNodeId));
  const visited = new Set(run.visited);
  const height = 502;
  const yFor = (floor) => height - 46 - floor * ((height - 92) / 8);
  let lines = '';
  for (const row of rows) {
    for (const node of row) {
      for (const nextId of node.next) {
        const target = findNode(rows, nextId);
        const active = node.id === run.currentNodeId && reachable.has(nextId);
        const walked = visited.has(node.id) && visited.has(nextId);
        lines += `<line x1="${node.x * 1000}" y1="${yFor(node.floor)}" x2="${target.x * 1000}" y2="${yFor(target.floor)}"
          class="map-line ${active ? 'active' : ''} ${walked ? 'walked' : ''}"/>`;
      }
    }
  }
  let nodes = '';
  for (const row of rows) {
    for (const node of row) {
      const info = NODE_INFO[node.type];
      const state = node.id === run.currentNodeId ? 'current'
        : reachable.has(node.id) ? 'reachable'
        : visited.has(node.id) ? 'visited' : 'locked';
      nodes += `<button class="map-node ${node.type} ${state}" style="left:${node.x * 100}%;top:${yFor(node.floor)}px"
        ${state === 'reachable' ? `data-action="node" data-arg="${node.id}"` : 'disabled'}
        title="${esc(info.label)} — floor ${node.floor + 1}">${info.icon}</button>`;
    }
  }
  const legend = Object.entries(NODE_INFO)
    .map(([type, info]) => `<span class="legend-item"><span class="legend-dot ${type}">${info.icon}</span> ${esc(info.label)}</span>`)
    .join('');
  const prompt = run.currentNodeId === null
    ? 'Choose your first room at the garden gate.'
    : 'The hive hums. Choose the next room — every path ends at the Queen.';
  return `<section class="scene map-scene">
    <h2 class="screen-title">✦ The Hive-Garden Map ✦</h2>
    <p class="screen-sub">${prompt}</p>
    <div class="map-board" style="height:${height}px">
      <svg class="map-lines" viewBox="0 0 1000 ${height}" preserveAspectRatio="none">${lines}</svg>
      ${nodes}
      <div class="map-boss-label">♛ Queen of Thorns</div>
      <div class="map-gate-label">🌼 Garden Gate</div>
    </div>
    <div class="legend">${legend}</div>
  </section>`;
}

export function rewardScreen(run) {
  const reward = run.reward;
  const cards = reward.cards.map((cardId) => {
    const card = { uid: cardId, id: cardId, upgraded: false };
    return cardHtml(card, { action: 'reward-card', arg: cardId, playable: true });
  }).join('');
  const relic = reward.relicId
    ? `<div class="reward-relic">${iconArt(RELICS[reward.relicId].icon)}
        <div><b>${esc(RELICS[reward.relicId].name)}</b><br>${esc(RELICS[reward.relicId].text)}</div></div>`
    : '';
  const potion = reward.potionId
    ? `<div class="reward-relic">${iconArt(POTIONS[reward.potionId].icon)}
        <div><b>${esc(POTIONS[reward.potionId].name)}</b><br>${esc(POTIONS[reward.potionId].text)}</div></div>`
    : '';
  return `<section class="scene panel-scene">
    <h2 class="screen-title">✿ Victory! +${reward.pollen} Pollen</h2>
    <p class="screen-sub">The bees bring home the spoils. Add one card to your deck — or skip to keep it lean.</p>
    ${relic}${potion}
    <div class="choice-row">${cards}</div>
    <button class="big-btn ghost" data-action="reward-skip">Skip — take no card</button>
  </section>`;
}

export function restScreen(run) {
  const upgradable = run.deck.filter((card) => !card.upgraded);
  const cards = upgradable.map((card) => cardHtml(card, {
    action: 'rest-upgrade', arg: card.uid, playable: true, small: true,
  })).join('');
  return `<section class="scene panel-scene">
    <h2 class="screen-title">☕ A Quiet Corner of the Comb</h2>
    <p class="screen-sub">Warm honey tea, or an hour at the workbench. Choose one.</p>
    <button class="big-btn" data-action="rest-heal">Drink honey tea — heal ${Math.floor(run.maxHp * 0.3)} HP (now ${run.hp}/${run.maxHp})</button>
    <h3 class="panel-heading">…or upgrade a card (click it):</h3>
    <div class="deck-grid">${cards || '<p class="muted">Every card is already upgraded.</p>'}</div>
  </section>`;
}

export function shopScreen(run) {
  const shop = run.shop;
  const discount = run.relics.includes('goldenKey') ? 0.75 : 1;
  const price = (base) => Math.round(base * discount);
  const cards = shop.cards.map((item, i) => `
    <div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml({ uid: item.cardId, id: item.cardId, upgraded: false }, {})}
      <button class="big-btn small-btn" data-action="shop-card" data-arg="${i}"
        ${item.sold || run.pollen < price(cardPrice(item.cardId)) ? 'disabled' : ''}>
        ${item.sold ? 'Sold' : `✿ ${price(cardPrice(item.cardId))} Pollen`}</button>
    </div>`).join('');
  const relicItem = shop.relicId ? `
    <div class="shop-item ${shop.relicSold ? 'sold' : ''}">
      <div class="shop-relic">${iconArt(RELICS[shop.relicId].icon)}
        <b>${esc(RELICS[shop.relicId].name)}</b><p>${esc(RELICS[shop.relicId].text)}</p></div>
      <button class="big-btn small-btn" data-action="shop-relic"
        ${shop.relicSold || run.pollen < price(160) ? 'disabled' : ''}>
        ${shop.relicSold ? 'Sold' : `✿ ${price(160)} Pollen`}</button>
    </div>` : '';
  const potionItem = shop.potionId ? `
    <div class="shop-item ${shop.potionSold ? 'sold' : ''}">
      <div class="shop-relic">${iconArt(POTIONS[shop.potionId].icon)}
        <b>${esc(POTIONS[shop.potionId].name)}</b><p>${esc(POTIONS[shop.potionId].text)}</p></div>
      <button class="big-btn small-btn" data-action="shop-potion"
        ${shop.potionSold || run.pollen < price(50) ? 'disabled' : ''}>
        ${shop.potionSold ? 'Sold' : `✿ ${price(50)} Pollen`}</button>
    </div>` : '';
  return `<section class="scene panel-scene">
    <h2 class="screen-title">⚖ The Mole's Market Stall</h2>
    <p class="screen-sub">"Pollen for wonders, keeper. No refunds, no questions." You have ✿ ${run.pollen}.</p>
    <div class="choice-row">${cards}${relicItem}${potionItem}</div>
    <div class="button-row">
      <button class="big-btn ghost" data-action="shop-remove" ${shop.removed || run.pollen < price(75) ? 'disabled' : ''}>
        ${shop.removed ? 'Card removed' : `Remove a card from your deck — ✿ ${price(75)}`}</button>
      <button class="big-btn" data-action="leave-room">Leave the stall →</button>
    </div>
    ${shop.removing ? `<h3 class="panel-heading">Click a card to remove it forever:</h3>
      <div class="deck-grid">${run.deck.map((card) => cardHtml(card, {
        action: 'shop-remove-card', arg: card.uid, playable: true, small: true,
      })).join('')}</div>` : ''}
  </section>`;
}

export function eventScreen(run) {
  const event = run.event;
  if (event.resolved) {
    return `<section class="scene panel-scene">
      <h2 class="screen-title">${esc(event.title)}</h2>
      <p class="event-text">${esc(event.resolved)}</p>
      <button class="big-btn" data-action="leave-room">Onward →</button>
    </section>`;
  }
  const choices = event.choices.map((choice, i) => `
    <button class="event-choice" data-action="event-choice" data-arg="${i}">
      <b>${esc(choice.label)}</b><span>${esc(choice.hint)}</span></button>`).join('');
  return `<section class="scene panel-scene">
    <h2 class="screen-title">? ${esc(event.title)}</h2>
    <p class="event-text">${esc(event.text)}</p>
    <div class="event-choices">${choices}</div>
  </section>`;
}

export function treasureScreen(run) {
  const relic = RELICS[run.treasureRelicId];
  return `<section class="scene panel-scene">
    <h2 class="screen-title">✦ A Forgotten Cache</h2>
    <p class="screen-sub">Under a loose floorboard of the hive, wrapped in waxed cloth:</p>
    <div class="reward-relic big">${iconArt(relic.icon)}
      <div><b>${esc(relic.name)}</b><br>${esc(relic.text)}</div></div>
    <button class="big-btn" data-action="treasure-take">Take it and climb on →</button>
  </section>`;
}

export function titleScreen(run) {
  const preview = ['grandSwarm', 'queensOrder', 'meteorHoney']
    .map((id) => cardHtml({ uid: id, id, upgraded: false }, { small: true })).join('');
  return `<section class="scene title-scene">
    <div class="title-left">
      <h1>The Clockwork<br>Apiary</h1>
      <p class="tagline">A roguelike deckbuilder in a moonlit hive-garden. Build your deck,
      read every enemy's intent, climb nine floors of rooms — and face the Queen of Thorns.</p>
      <div class="difficulty-row">
        <button class="big-btn ${run.difficulty === 'gentle' ? 'chosen' : ''}" data-action="difficulty" data-arg="gentle">🌼 Gentle</button>
        <button class="big-btn ${run.difficulty === 'keeper' ? 'chosen' : ''}" data-action="difficulty" data-arg="keeper">🐝 Keeper</button>
        <button class="big-btn ${run.difficulty === 'swarm' ? 'chosen' : ''}" data-action="difficulty" data-arg="swarm">☠ Swarm</button>
      </div>
      <button class="start-btn" data-action="start">▶ Start the Climb</button>
      <p class="controls-line">Mouse: click cards & rooms · Keys 1–9: play card · E: end turn · Esc: cancel<br>
      Seed <b>${run.seed}</b> — every run is different, death is permanent, the deck is yours to shape.</p>
    </div>
    <div class="title-right">
      <div class="title-keeper">${keeperArt()}</div>
      <div class="title-cards">${preview}</div>
    </div>
  </section>`;
}

export function endScreen(run, won) {
  const s = run.stats;
  const score = Math.round(
    (s.rooms * 40 + s.slain * 25 + run.pollen + (won ? 500 : 0) + (won ? run.hp * 4 : 0))
    * (run.difficulty === 'swarm' ? 1.5 : run.difficulty === 'gentle' ? 0.7 : 1),
  );
  return `<section class="scene panel-scene end-scene">
    <h2 class="screen-title huge">${won ? '♛ The Garden Is Yours!' : '🍂 The Hive Falls Silent…'}</h2>
    <p class="event-text">${won
      ? 'The Queen of Thorns bows her crowned head. By dawn the clockwork bees are humming your name, and every flower in the garden opens at once.'
      : `On floor ${Math.max(0, run.floor) + 1} the keeper's lantern gutters out. The bees carry her home, and the garden keeps her deck for the next keeper.`}</p>
    <div class="score-grid">
      <div><b>${s.rooms}</b><span>rooms climbed</span></div>
      <div><b>${s.slain}</b><span>troublemakers beaten</span></div>
      <div><b>${run.deck.length}</b><span>cards in deck</span></div>
      <div><b>${run.relics.length}</b><span>relics found</span></div>
      <div><b>${s.cardsPlayed}</b><span>cards played</span></div>
      <div><b>${score}</b><span>final score</span></div>
    </div>
    <button class="start-btn" data-action="restart">↻ New Run, New Deck</button>
  </section>`;
}

export function modalHtml(run) {
  if (!run.modal) return '';
  if (run.modal === 'help') {
    return `<div class="modal-backdrop" data-action="close-modal"><div class="modal" data-stop="1">
      <h3>How to play</h3>
      <ul class="help-list">
        <li><b>Climb the map:</b> pick a glowing room each floor. Battles earn Pollen and a choice of 3 cards; elites and treasure grant relics; rest rooms heal or upgrade; the shop sells wonders.</li>
        <li><b>Combat:</b> you draw 5 cards and get 3 Energy each turn. Click a card to play it; attack cards ask for a target when several enemies stand.</li>
        <li><b>Intents:</b> the bubble over each enemy is exactly what it will do next — ⚔ attack, 🛡 block, ↑ buff, ☠ venom. Plan your Block around it.</li>
        <li><b>Block</b> absorbs damage and resets each turn. <b>Vulnerable</b> takes +50% damage, <b>Weak</b> deals −25%, <b>Venom</b> ticks down each turn.</li>
        <li><b>Deckbuilding:</b> a lean deck draws its best cards more often. Skipping rewards and removing weak cards is often right.</li>
        <li>Keys: <b>1–9</b> play a card, <b>E</b> end turn, <b>Esc</b> cancel/close. Drink nectar vials by clicking them up top.</li>
      </ul>
      <button class="big-btn" data-action="close-modal">Back to the garden</button>
    </div></div>`;
  }
  const pileName = run.modal === 'draw' ? 'Draw pile' : run.modal === 'discard' ? 'Discard pile' : 'Your deck';
  let cards = run.deck;
  if (run.modal === 'draw' && run.combat) cards = run.combat.drawPile;
  if (run.modal === 'discard' && run.combat) cards = run.combat.discard;
  const sorted = cards.slice().sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div class="modal-backdrop" data-action="close-modal"><div class="modal wide" data-stop="1">
    <h3>${pileName} (${cards.length} cards)</h3>
    <div class="deck-grid">${sorted.map((card) => cardHtml(card, { small: true })).join('')
      || '<p class="muted">Empty.</p>'}</div>
    <button class="big-btn" data-action="close-modal">Close</button>
  </div></div>`;
}

export function renderApp(run) {
  let screen = '';
  switch (run.screen) {
    case 'title': screen = titleScreen(run); break;
    case 'map': screen = mapScreen(run); break;
    case 'combat': screen = combatScreen(run); break;
    case 'reward': screen = rewardScreen(run); break;
    case 'rest': screen = restScreen(run); break;
    case 'shop': screen = shopScreen(run); break;
    case 'event': screen = eventScreen(run); break;
    case 'treasure': screen = treasureScreen(run); break;
    case 'victory': screen = endScreen(run, true); break;
    case 'defeat': screen = endScreen(run, false); break;
    default: screen = titleScreen(run);
  }
  const bar = run.screen === 'title' ? '' : topBar(run);
  return `${bar}<main class="stage">${screen}</main>${modalHtml(run)}`;
}
