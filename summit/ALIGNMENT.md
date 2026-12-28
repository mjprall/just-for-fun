# Summit — Rules ↔ Playable Alignment

This folder contains both the written rules (`RULES.md`) and the playable implementation (`play.js` / `play.html`).

## Quick check

```bash
node summit/check-alignment.js
```

The script verifies that key behaviors described in the rules are present in the playable code (scoring, setup, turn flow, ending conditions).

## Known intentional or open differences

| Topic | Rules | Playable | Notes |
|-------|-------|----------|-------|
| Starting face-up cards | Player chooses any 2 | Randomly selected | Fine for AI; humans may want a chooser |
| Replacing a face-up card | New card may stay face-up | Always becomes face-down | See `faceUp.delete(idx)` in `replace()` |
| Flipping cards | Only final face-down card ends the round | Any face-down card can be flipped | Extra UI convenience |
| Deck empty | Round ends, others get final turn | `finalTurnsLeft = players.length` | Possible off-by-one |

Update this table when you change either the rules or the playable version.

## When you change rules or code

1. Update `RULES.md` or `play.js`.
2. Run `node summit/check-alignment.js`.
3. Adjust the other side (or this document) so they stay aligned.
