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

## 2026-12-25: Only fill heroes the file already lists
- Decision: skip heroes with no line in the file and tell the player to play them once.
- Why: each line's check code is unknown, and the game rejected lines added with a guessed
  code (tested on Mike's account: 28 lines with a zero code were discarded).
- Rejected: adding lines with a placeholder code.

## 2026-12-25: Default replaces all three slots; an option keeps the player's own builds
- Why: most players want the sheet's builds; the option protects people who saved their own.
