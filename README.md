[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/quinn929/lantern-row/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/quinn929/lantern-row/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# LANTERN ROW: A Duel of Embers

An original, offline tactical card duel rendered in HTML5 Canvas 2D with procedural WebAudio sound effects, built for the [make.fun](https://make.fun/bounty/best-card-game-20261218-0000) best card game competition.

## How to Play

Each duelist starts with **20 Wick** (life) and a **32-card deck** (4 suits × values 1–8, costing 1–3 Ember).

- **Ember & Turns**: Start with 3 Ember per turn (scales to 4 on Turn 4 and 5 on Turn 7) and draw back up to 5 cards.
- **Four Suits**:
  - **Sun · Strike**: Deal value damage.
  - **Moon · Ward**: Gain shield that absorbs incoming hits.
  - **Thorn · Lash**: Deal value damage (+2 bonus damage if Rival has Ward).
  - **Tide · Surge**: Deal `floor(value / 2)` splash damage, gain +1 Ember, and draw 1 card.
- **Resonance Combos**: Playing a second card of the **same suit** in one turn triggers **Resonance** (Sun +2 dmg, Moon +2 ward, Thorn +1 dmg & +1 heal, Tide draw +1 extra card).
- **Readable Rival Intent**: The Rival's planned play is telegraphed above the table each turn so you can block, race, or punish Ward.

## Controls

- **Mouse**: Click cards in your hand to play, click `END TURN` to pass to the Rival.
- **Keyboard**: `1`–`9` play card, `E` / `Enter` end turn (or start / rematch), `R` restart, `M` mute sound, `Esc` pause / rules.

## Run it

```bash
node serve.ts --port 8080
```

Then open `http://localhost:8080` in desktop Chrome.
