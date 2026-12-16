# The Night Market Lanterns

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Bozet404/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Bozet404/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game set in a glowing night market, built for the
[make.fun best spot the difference game bounty](https://make.fun/c/best-spot-the-difference-game-20261216-0400).

## How to play

Open `game/index.html` in a desktop browser — no build step, no network,
no external assets. Two near-identical hand-drawn SVG pictures sit side by
side; click either panel where they differ.

- **4 scenes, 7 differences each**: Lantern Stall, Noodle Cart, River Dock,
  and Festival Stage, growing trickier as the market gets busier.
- **Found rings** mark each difference on both panels, with a remaining
  counter, found counter, and progress dots always in view.
- **Timer and streak scoring**: fast finds and unbroken streaks earn more;
  a wrong click adds +5 seconds and breaks the streak.
- **3 hints per scene** pulse a ring around an unfound difference.
- **Restart, scene select, and a sound toggle** (synthesised WebAudio
  chimes, no audio files).
- **Keyboard play**: Tab to a picture, arrow keys move the lantern cursor,
  Enter checks it, `H` hints, `R` restarts, `1`–`4` switch scenes.
- Responsive layout for phone and desktop.

## Layout

- `game/index.html` — page shell and HUD
- `game/styles.css` — night-market theme and panel styling
- `game/scenes.js` — the four SVG scenes and their difference coordinates
- `game/audio.js` — WebAudio sound kit
- `game/game.js` — state, clicking, hints, scoring, keyboard play
- `main.ts` — hands `game/` and `screenshots/` in with a dossier
- `screenshots/` — real renders of the game in a browser

## License

MIT — see `LICENSE`.
