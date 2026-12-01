# Hindsight 🐔

A living chicken world where a road runs through time. **Every update is a house, every bug is a beetle, every investor note is a market stall.** Walk the road, look at everything, and the journal ticks off what you've seen. At the end stands the lighthouse: **The Final Update**.

- **Play:** open `index.html` in a browser. Arrows/WASD or tap to walk, `E`/tap to look, `J` for the journal, `Shift` to run.
- **Alive:** day and night, lit windows, clouds, butterflies and fireflies, hens that wander, peck and gossip about what's near them, bugs that settle once you've looked at them.
- **Hindsight Hall:** the framed guide and the Opus cheat sheet (`docs/`), one frame per section.

## Build a world

`index.html` is the public demo (the game's own history). Build a real world from a LAIFE checkout:

```
node tools/build-world.mjs <laife-dir> build/hindsight.html --frames docs/HOW-IT-WORKS.md --frames docs/OPUS-CHEATSHEET.md
node tests/check.mjs build/hindsight.html
```

It reads `CHANGELOG.md` (updates), `brain/dev/Bug log.md` (bugs) and `apps/life/invest-seed.json` (investor notes).

> **Privacy:** this repo is public. A world built from LAIFE is private: `build/` is git-ignored, and the real build lives in the private LAIFE repo. Never commit it here.

## Check

`node tests/check.mjs [page.html]`: 14 checks at phone (390px) and laptop width.

## Hindsight Casino 🎰

`casino/` is an 8-bit fake-money gambling simulator built for phones: 14 casino games (dice, limbo, crash, mines, plinko, keno, wheel, hilo, blackjack, roulette, slots, coin flip, dragon tower, baccarat), a fictional sportsbook with singles and parlays, a live-stream mode with a chat that reacts to every bet, a loan shark, and a property ladder from a park bench to the big white house. Houses, the fruit machine, the stadium and the cage come from `terminal/pack`; the character is a still-portrait sheet (`casino/art/chars.png`, 6 wealth tiers × 3 moods).

- **Play:** serve the folder (`python3 -m http.server 8787 --directory casino`) and open it on a phone-sized screen.
- **Life around it:** a generated backstory and stream room (`casino/life.js`), lenders who talk to each other (friends, Barnet Mutual, Lucky the bookmaker, Duke's collector Tony), a knocking ladder when you miss Tony (note, phone call, the door, the door coming in, then you're cooked and he takes half of every win), rent, sponsors from in-world companies with allocated budgets and on-stream tasks, and a monthly accountant report with the bank trajectory. One bet is one day; a month is 30.
- **Check:** `node casino/check.mjs` (21 checks at phone and laptop width).
- Nothing here is real money, real odds, real teams or real people.
