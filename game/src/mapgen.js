// The branching hive-garden map: nine floors of rooms, from the garden
// gate at the bottom to the Queen of Thorns at the top. Every room links
// to one or two rooms on the next floor, and every room can be reached.

export const NODE_INFO = {
  battle: { icon: '⚔', label: 'Battle' },
  elite: { icon: '☠', label: 'Elite — relic reward' },
  rest: { icon: '☕', label: 'Rest — heal or upgrade' },
  shop: { icon: '⚖', label: 'Shop — spend Pollen' },
  event: { icon: '?', label: 'A strange event' },
  treasure: { icon: '✦', label: 'Treasure — a relic' },
  boss: { icon: '♛', label: 'The Queen of Thorns' },
};

const FLOORS = 9;

function roomType(rng, floor, index, count) {
  if (floor === 0) return 'battle';
  if (floor === 4 && index === Math.floor(count / 2)) return 'treasure';
  if (floor === 7) return index % 2 === 0 ? 'rest' : 'shop';
  const roll = rng.next();
  if (floor >= 2 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'event';
  if (roll < 0.42) return 'rest';
  if (roll < 0.54) return 'shop';
  return 'battle';
}

export function generateMap(rng) {
  const rows = [];
  let id = 0;
  for (let floor = 0; floor < FLOORS; floor++) {
    if (floor === FLOORS - 1) {
      rows.push([{ id: id++, floor, type: 'boss', x: 0.5, next: [] }]);
      continue;
    }
    const count = floor === 0 ? 3 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: id++,
        floor,
        type: roomType(rng, floor, i, count),
        x: count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + rng.next() * 0.04 - 0.02,
        next: [],
      });
    }
    rows.push(row);
  }
  // Link each room upward to the nearest rooms on the next floor.
  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const row = rows[floor];
    const above = rows[floor + 1];
    for (const node of row) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // No orphan rooms: anything unreachable gets a link from its neighbour.
    for (const target of above) {
      if (!row.some((node) => node.next.includes(target.id))) {
        const nearest = row.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
    for (const node of row) node.next = [...new Set(node.next)];
  }
  return rows;
}

export function findNode(rows, nodeId) {
  for (const row of rows) {
    const found = row.find((node) => node.id === nodeId);
    if (found) return found;
  }
  return null;
}

export function reachableIds(rows, currentId) {
  if (currentId === null || currentId === undefined) return rows[0].map((node) => node.id);
  const current = findNode(rows, currentId);
  return current ? current.next.slice() : [];
}
