# Summit — Rules ↔ Playable Alignment

This folder contains the written rules (`RULES.md`), the interactive tutorial (`tutorial.js`), and the playable implementation (`play.js` / `play.html`).

## Quick check

```bash
node summit/check-alignment.js
```

## Current rules (must match all three)

- **Bottom run** — consecutive ranks, any suits, **in order left to right** (ascending or descending). Trump is wild (can fill a gap or stand in for a rank). Order still matters with wilds.
- **Three-of-a-kind** — bottom row scores 0.
- **Middle pair** — scores 0.
- **Trump** — every trump in the mountain scores 0.
- **No knock** — turn is draw + replace, then pass. Round ends on last face-down replaced or empty deck.
- **First player** — cannot take the opening discard (trump card) on the first turn.
- **Starting face-ups** — each player chooses any 2 cards to turn face-up.
- **Final turns** — when the round ends, every other player gets one draw + replace.

## When you change rules or code

1. Update `RULES.md`, `play.js`, and `tutorial.js`.
2. Run `node summit/check-alignment.js`.
3. Fix any failures so all three stay aligned.
