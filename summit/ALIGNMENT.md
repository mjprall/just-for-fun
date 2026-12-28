# Summit — Rules ↔ Playable Alignment

This folder contains both the written rules (`RULES.md`) and the playable implementation (`play.js` / `play.html`).

## Quick check

```bash
node summit/check-alignment.js
```

## Definitions

- **Replace** — Draw a card, then swap it with one card in your mountain. The replaced card goes to the discard.
  - Replacing a **face-up** card → the new card stays **face-up**.
  - Replacing a **face-down** card → the new card starts **face-down**.
- **Flip** — Reveal a face-down card **without** replacing it (just turn it face-up). Flipping your last face-down card ends the round.

## Known differences

| Topic | Rules | Playable | Notes |
|-------|-------|----------|-------|
| Starting face-up cards | Player chooses any 2 | Randomly selected | Fine for AI; optional human chooser later |
| Flipping | Rules emphasize final card as ending action | Any face-down card can be flipped (reveal only) | Matches “flip = reveal without replacing”; last flip still ends the round |
| Deck empty | Round ends, others get final turn | `finalTurnsLeft = players.length` | Possible off-by-one |

## When you change rules or code

1. Update `RULES.md` or `play.js`.
2. Run `node summit/check-alignment.js`.
3. Adjust the other side (or this document) so they stay aligned.
