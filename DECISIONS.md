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

## 2026-12-25: Always replace all three slots; no "keep my builds" option
- Decision: the import always replaces each hero's three slots with FanHOTS's builds.
- Why: Mike, 2026-12-25: the option "just shouldn't exist on this website"; the job is
  "import all of FanHOTS's builds", and every extra control makes it harder. The FAQ says own
  builds get replaced and how to keep a copy.
- Rejected: a checkbox to fill only empty slots (first version).

## 2026-12-25: Apple-style page: one card, three steps, everything else in collapsed questions
- Why: Mike, 2026-12-25, sending it to his brother: "dumb it way down and only show what's
  necessary", "visually simple yet intuitive", inspired by Apple. Steps: close the game, open
  the folder (a Copy button gives `shell:Personal\Heroes of the Storm\Accounts`), drop the file.
  The backup step moved into the FAQ. Collapsed <details> keep the explanations for search
  engines without showing them.
- Why shell:Personal: it is Windows' real Documents folder, so it works when OneDrive has moved
  Documents (Mike's PC: it resolves to OneDrive\Documents\Heroes of the Storm\Accounts).
  %USERPROFILE%\Documents would be wrong there.
