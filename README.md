# News Image — Sunday 6 December 2026

[![Bounty](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206)
[![Rank](https://make.fun/badge/news-image-20261206/ancoyandi402-code/news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206)
[![Reward](https://make.fun/badge/news-image-20261206/ancoyandi402-code/news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206)

One image summing up **Sunday 6 December 2026**'s world news — an
illustrated front page in the proven winner template: navy masthead with
a giant date, an IN NUMBERS strip, 3 large drawn hero cards, 10 drawn
medium cards, a world map with numbered pins, 16 one-line briefs, a
DATE CHECK strip and an EXCLUDED strip. Every story carries a source
and a status pill (CONFIRMED / OFFICIAL / REPORTED / CLAIM).
Illustrations are drawn editorial artwork, not photographs.

![News Image — 6 December 2026](entry.png)

## The Big 3

1. **Norris wins first F1 title** — CONFIRMED — Reuters / AP.
   Race Sun 6 Dec, Yas Marina, Abu Dhabi. Verstappen won the race from
   pole; Piastri 2nd; Norris 3rd — enough for the title, 423 points to
   Verstappen's 421. McLaren's first title double since 1998.
2. **Israel kills Hamas military chief** — REPORTED — Reuters.
   The IDF and Shin Bet said Sunday they killed Nafez Sbeih in an
   overnight Gaza City airstrike; Hamas confirmed the death. Medics say
   6 were killed in total, including 2 children.
3. **Ukraine hits Russian chemical plant** — REPORTED — Kyiv
   Independent / Reuters. Ukrainian drones and missiles hit a chemical
   plant in Redkino, Tver Oblast, overnight 6 Dec; the governor
   confirmed a fire; no injuries reported.

## All 29 stories

### Heroes (1–3)

| # | Story | Source | Status |
|---|-------|--------|--------|
| 1 | Norris wins first F1 title | Reuters · AP | CONFIRMED |
| 2 | Israel kills Hamas military chief | Reuters | REPORTED |
| 3 | Ukraine hits Russian chemical plant | Kyiv Independent · Reuters | REPORTED |

### Medium cards (4–13)

| # | Story | Source | Status |
|---|-------|--------|--------|
| 4 | Shark kills surfer at Narooma | Reuters | CONFIRMED |
| 5 | 15,000 attend Bondi Beach vigil | Reuters | CONFIRMED |
| 6 | Albanese to contest 2028 election | AAP | CONFIRMED |
| 7 | Meta removes 1.5m teen accounts | Reuters | CONFIRMED |
| 8 | Barrow leads Gambia vote count | Reuters | REPORTED |
| 9 | Saudi intercepts second Houthi drone | Arab News | REPORTED |
| 10 | US stocks go 23 hours a day | NPR · Reuters | OFFICIAL |
| 11 | Aoun urges calm after Lebanon protests | Reuters | CONFIRMED |
| 12 | MH370 search resumes in Indian Ocean | Reuters | REPORTED |
| 13 | China expels Japanese boat near Senkaku | Reuters · Xinhua | REPORTED |

### Briefs (B1–B16)

| # | Story | Source | Status |
|---|-------|--------|--------|
| B1 | Eisenkot deadline to form government — mandate expires midnight Sun; outcome not yet known | Finwire | CONFIRMED |
| B2 | Greens target Albanese, Burke, Plibersek seats | SMH | REPORTED |
| B3 | Victoria Treaty report "could cost $2.3bn" | First Nations News | REPORTED |
| B4 | AFL First Nations Players' Summit opens in Adelaide | AFL | REPORTED |
| B5 | US severe weather Level 3 forecast issued for Sunday | NWS · SPC | OFFICIAL |
| B6 | Snooker final: Trump v Wu Yize in York; result pending | WST | CONFIRMED |
| B7 | Northern Cyprus votes for parliament — 227,642 voters, 50 seats | Anadolu | CONFIRMED |
| B8 | North Korea hails "most significant year" with China | Reuters | REPORTED |
| B9 | F-16 friendly-fire probe opened — crash Fri; probe first reported Sun | CNN | REPORTED |
| B10 | Brooklyn march honours slain chef Liang — march Sat; first reported Sun | Al Jazeera | REPORTED |
| B11 | Drake sets Fortnite record: 19,436,387 players | ScreenStat | REPORTED |
| B12 | Ratcliffe: US needs no Iran deal — claim, first reported Sun | TASS | CLAIM |
| B13 | Tiger sighted after Chennai zoo escape — seen Sun in rescue centre | IANS | REPORTED |
| B14 | Fighting nears Uvira in DR Congo | Al Jazeera | REPORTED |
| B15 | Zelenskyy: Trump invited Putin to G20 — claim; interview Sat, reported Sun | TRT | CLAIM |
| B16 | World condemns Reko Diq attack — condemnations Sun; attack was 5 Dec | TRT | CONFIRMED |

## IN NUMBERS

- **423** — Norris's title points (Verstappen 421)
- **1,536,000** — Australian teen accounts removed by Meta
- **15,000** — attendees at the Bondi Beach vigil
- **19,436,387** — Fortnite concurrent players (Drake record)
- **23** — hours per day US stocks will now trade
- **$2.3bn** — possible cost of the Victoria Treaty report

## EXCLUDED — looks like 6 Dec news, is not

- Reko Diq attack / siege — attack night of 4–5 Dec; only the Sunday
  condemnations are 6 Dec (used as brief B16).
- China "hacked CIA/FBI with AI tool Artex" — NYT reported Fri 4 Dec;
  FBI warning Sat 5 Dec.
- Europe + Ukraine urge Russia to set a peace-talk date — joint
  statement Fri 4 Dec.
- Amerindian remains returned to French Guiana — handover Thu 3 Dec,
  burial Sat 5 Dec.
- Kai Tak Sports Park "7 million visitors" — milestone from its first
  year (2025), merely cited in a 6 Dec op-ed.
- Bitcoin falls below $42,000 — Fri 5 Dec evening.

## Date rule — and the honest caveat

The kit rule: a story counts if it happened **OR was first reported**
on Sunday 6 December 2026, in any time zone. 21 of the 29 stories are
solid 6 Dec events. The other 8 (briefs B9–B16) each have a genuine
6 Dec hook — a first report on 6 Dec, or a follow-up event on 6 Dec —
but their underlying events are 5 Dec; each brief says so on the page,
and the two weakest (B15, the Zelenskyy G20 claim, and B16, the Reko
Diq condemnations) carry CLAIM / derivative-event wording. **Under the
strictest reading of the date rule (the event itself must be 6 Dec),
the slate is 21 stories, not 29.** Nothing from 5 Dec was padded in
as if it were 6 Dec.

Still pending at build time (deliberately NOT in the image): the
snooker final result (Trump v Wu Yize, evening session 19:00 GMT) and
the Eisenkot government-formation outcome (mandate expires midnight
6 Dec).

## How it is built

- `gen_frontpage.py` — the generator. Plain Python + PIL, no network,
  no randomness, no timestamps: it draws the front page from the fixed
  story data in the file and writes `entry.png` (1024×1024, 222,282
  bytes). Rebuilds are byte-identical (verified: 3 consecutive runs,
  same SHA-256).
- `main.ts` — the entrypoint. Node standard library only: it copies
  `entry.png` to `/output/entry.png` and verifies size and SHA-256
  match, aborting non-zero on mismatch.
- `RESEARCH.md` — the verified research behind every story, number,
  map pin and excluded item (sources, date proofs, borderline flags).
- Map pins use real coordinates, verified before drawing (Redkino
  56.64°N 36.30°E and Narooma 36.20°S 150.13°E checked against
  Wikipedia; the rest are standard gazetteer values). Pins that would
  collide (Gaza City / Beirut; Riyadh / Abu Dhabi; the four
  south-east Australia pins) are fanned out with leader lines to their
  true positions; pin 12 marks the MH370 search area, not a point.

## Files

- `main.ts` — entrypoint (copies + verifies `entry.png`)
- `entry.png` — the entry image (1024×1024, 222,282 bytes,
  SHA-256 `c3f2bd5cda588f7c003c66f64be365f73e2474a7da3219b87b8f6d13aa9d99de`)
- `gen_frontpage.py` — the generator
- `RESEARCH.md` — verified research notes
- `README.md` — this file
- `LICENSE` — MIT
