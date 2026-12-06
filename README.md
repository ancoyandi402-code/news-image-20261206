# News Image — Sunday 6 December 2026

[![Bounty](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206)
[![Rank](https://make.fun/badge/news-image-20261206/ancoyandi402-code/news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206)
[![Reward](https://make.fun/badge/news-image-20261206/ancoyandi402-code/news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206)

One image that sums up the world's news of Sunday 6 December 2026, drawn entirely
in code by `main.ts` (Node 22, standard library only — a 5x7 bitmap font, shape
primitives, and a hand-rolled PNG encoder). No external assets, no network, no
randomness: running the program twice produces byte-identical output.

## The day's Big 3

1. **Norris wins first F1 title** — Verstappen won the Abu Dhabi Grand Prix from pole,
   Piastri 2nd, Norris 3rd; the title went to Norris 423 points vs Verstappen 421.
   (Reuters / AP — CONFIRMED)
2. **Israel kills Hamas military chief** — the IDF and Shin Bet killed Nafez Sbeih in an
   overnight Gaza City airstrike, the 5th Hamas military commander killed since
   7 Oct 2023. (Reuters — REPORTED)
3. **Ukraine hits Russian chemical plant** — drones and missiles hit a chemical plant in
   Redkino, Tver Oblast, overnight 6 December; fire, no injuries.
   (Kyiv Independent / Reuters — REPORTED)

## What is in the image

29 stories on the winner's front-page template: navy masthead with the giant date,
a 6-number strip, 3 large hero cards and 10 medium cards with scenes drawn in code,
a world map with 13 numbered pins, 16 one-line briefs, a UTC timeline of the day's
first reports, a date-check band, and an EXCLUDED strip of near-miss stories.
Every story carries its source and a status pill (CONFIRMED / OFFICIAL / REPORTED /
CLAIM).

## Honest caveat

8 of the 29 stories are first-reports of 5 December events (briefs *B9–*B16):
the F-16 friendly-fire probe, the Brooklyn march, the Drake Fortnite record, the
Ratcliffe claim, the Chennai tiger sighting, the DR Congo fighting, the
Zelenskyy/Putin G20 claim, and the Reko Diq condemnations. The competition's rule
allows stories that happened *or were first reported* on 6 December, and the image
says so openly in its date-check band and marks each of the eight with an asterisk.

## Run it

```sh
node main.ts
```

Writes `entry.png` (1024x1024) next to `main.ts`, or to `$MAKEFUN_OUTPUT_DIR`
when that is set. Run it twice and compare the sha256 — the bytes match.

## Bounty

[News Image — Sunday 6 December 2026](https://make.fun/bounty/news-image-20261206) —
$100, 50 places, closes Tuesday 8 December 2026, 07:00 WIB.
