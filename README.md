# clockwork-apiary

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kshsbbsn/clockwork-apiary/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kshsbbsn/clockwork-apiary/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**The Clockwork Apiary** — a roguelike deckbuilder in a moonlit
hive-garden. You are the keeper, and the garden's troublemakers — hornet
ruffians, frost moths, a snail knight, a honey bear cub — have seized the
nine floors between the garden gate and the Queen of Thorns.

Climb a branching map of rooms: battles, elites with relic rewards, rest
corners where you heal or upgrade a card, the Mole's market stall, strange
events, and a forgotten treasure cache. In combat you draw five cards a
turn and spend Energy to play them, while every enemy telegraphs its next
move in an intent bubble — attack, block, buff, venom — so each turn is a
puzzle of Block, Vulnerable, Weak and Venom. Win battles to draft one of
three cards from a pool of 30, collect 12 relics and nectar vials, keep
your deck lean, and face the Queen, who calls spiderlings to her side.
Three difficulties (Gentle, Keeper, Swarm), seeded runs, permanent death,
and a final score. Mouse and keyboard: click cards and rooms, keys 1–9
play cards, E ends the turn, Esc cancels.

All art is drawn in code as inline SVG; every sound is synthesised with
WebAudio. No libraries, no network requests — plain static files.

Source layout, one job per file: `game/src/cards.js` holds the 30 cards,
12 relics and vials as data; `creatures.js` the enemies, their move
patterns and encounter tables; `mapgen.js` grows the branching room map;
`combat.js` is the turn engine (energy, block, statuses, intents);
`render.js` draws every screen; `art.js` is the SVG keeper, creatures and
icons; `audio.js` the synthesised sounds; `rng.js` seeded randomness;
`boot.js` owns the run state, room flow and input.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand the entry in (copies `game/` and `screenshots/` to `out/` and writes
the judge's `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
