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

## 2026-12-25: Add missing heroes with a placeholder code; player runs the import twice
- Decision: heroes the file doesn't list get a line with code 00000000000000 and their builds.
  The page tells the player to start the game once, close it, and import again.
- Why: on Mike's account, 26 lines added this way came back from the game with real codes and
  empty builds; the second import then filled them (Kael'thas, filled this way, showed his
  build in game). Mike, 2026-12-25: the
  earlier "unplayed heroes get skipped" explanation was wrong; the real misses were wrong
  internal names (Lunara = Dryad, Kaelthas).
- Rejected: skipping missing heroes (an earlier version of this tool), which left them empty for
  no reason. Johanna ("Crusader") is still being confirmed.

## 2026-12-25: The page is about FanHOTS's sheet only
- Mike, 2026-12-25: FanHOTS is about the only person still keeping full talent builds, so the
  page says it imports FanHOTS builds specifically rather than being a generic build importer.

## 2026-12-25: Default replaces all three slots; an option keeps the player's own builds
- Why: most players want the sheet's builds; the option protects people who saved their own.
