# MORPH — one letter at a time

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/liuyue449-spec/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/liuyue449-spec/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word-chain game for the [make.fun word-game bounty](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) ($100).

## The game

Start from a word. Every move, change **exactly one letter** — swap one, add one, or drop one — to make a new real word. No repeats. How long a chain can you grow in 90 seconds?

```
CAT → COT → COAT → BOAT → GOAT → GLOAT → FLOAT → FLAT → FLATS → SLATS → SLATE
```

Most word games ask for *any* word. MORPH asks for the *next* word — one letter away from the last. Every guess is a small puzzle: which single letter turns this word into that one?

## Rules

- **One letter per move**: swap one letter (`CAT → COT`), add one (`COT → COAT`), or drop one (`COAT → COT`).
- **Real words only**: a guess counts only if it is in the game's 7,296-word list of common English words (3–7 letters).
- **No repeats**: each word can appear once in your chain.
- **90 seconds** on the clock. Longer words and rare letters (J, Q, X, Z) score more; morphs in a row pay 10% extra each.
- **Hints** cost 15 points (H key or the Hint button). The guess box previews your typed word: green letters already match, amber letters change.

## Controls

Type letters, **Enter** to morph, **H** for a hint, **New game** to restart. Mouse works too: click MORPH, Hint, or New game. Best score is kept in your browser.

## Play it

No install, no network — plain static files:

```sh
node serve.ts
# open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `index.html`.

## Layout

```
main.ts            the hand-in: copies game/ + screenshots/ to /output, writes dossier.json
game/
  index.html       page shell (DOM UI, readable in screenshots)
  style.css        warm paper board on a deep green table
  src/
    main.js        boot, screens, the 90-second clock
    rules.js       the one-letter rule, scoring, hints
    words.js       the 7,296-word list (data, not code)
    render.js      tiles, chain, clock, overlays
    input.js       keyboard + buttons
    shots.js       the three screenshot scenes (?shot=start|play|end)
    config.js      tuning numbers and colours
    random.js      seeded random
vendor/
  makefun-game.ts  the dossier library, unchanged from the kit
screenshots/      1-start.jpg (cover), 2-play.jpg, 3-end.jpg
```

Screenshots are staged with `?shot=start|play|end&seed=1` (see `shots.json`): the title screen with the rules, a round in progress, and the end of a round.

## License

MIT — see [LICENSE](LICENSE).
