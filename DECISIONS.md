# Decisions

## 2026-12-25: Static browser page, not a downloadable script
- Decision: one HTML page plus `importer.js`, hosted on GitHub Pages. The player drops their file
  in and downloads the merged one.
- Why: anyone can use it with no install, on Windows or Mac, and it's indexable by search
  engines (Mike wants people searching "import HotS builds automatically" to find it). The
  file never leaves the player's computer.
- Rejected: a Python script (needs Python, nobody searches for it); a Claude artifact (can't
  be made public by Claude or indexed); a page that writes the file directly (browsers can't
  write to Documents).

## 2026-12-25: Fetch the sheet live instead of bundling builds
- Decision: fetch the FanHOTS sheet as CSV on each import.
- Why: the sheet keeps being updated; bundled builds would go stale. The gviz CSV endpoint
  allows cross-origin requests (checked with an Origin header and in headless Edge).
- Rejected: a copy of the builds in the repo, which goes stale and copies FanHOTS's data.

## 2026-12-25: Ship a table of per-hero check codes, so one import fills every hero
- Decision: `CHECK_CODES` in importer.js holds each hero's check code. Heroes missing from a
  player's file get a new line with that code; existing lines keep their own.
- Why: the code is the same for every player and doesn't change with the builds. A public
  TalentBuilds.txt (github.com/kkovalev/hots, Mar 2026) matched Mike's (Dec 2026) on 85 of 90
  heroes; the 4 differing (Arthas, Abathur, Chen, Mal'Ganis) were reworked in between, so the
  code follows the talent tree. Mike's codes are used; Crusader (Johanna) and Cho come from the
  older file.
- Rejected: placeholder code + "run it twice" (the version before, from 26 heroes on Mike's
  account coming back with real codes and empty builds): worked but asked every user for a
  second run. Kept only as the fallback for a hero with no known code. Skipping missing heroes
  (first version): wrong; Mike, 2026-12-25, pointed out the real misses were wrong internal names
  (Lunara = Dryad, Kaelthas), not unplayed heroes.
- When a hero is reworked: its code goes stale, the game clears that line once; update the
  table from a fresh file the game wrote.

## 2026-12-25: The page is about FanHOTS's sheet only
- Mike, 2026-12-25: FanHOTS is about the only person still keeping full talent builds, so the
  page says it imports FanHOTS builds specifically rather than being a generic build importer.

## 2026-12-25: Default replaces all three slots; an option keeps the player's own builds
- Why: most players want the sheet's builds; the option protects people who saved their own.
