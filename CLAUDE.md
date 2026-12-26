# HotS Build Importer

Last trimmed: 2026-12-25

## What it does
A static web page that imports every build from the FanHOTS Hero Builds Google Sheet into a
player's Heroes of the Storm `TalentBuilds.txt`, so the builds show up as saved presets in game.
Runs entirely in the browser: the player drops in their file and downloads the merged one.

## Architecture
- The page fetches the sheet live as CSV (`gviz/tq?tqx=out:csv` sends CORS headers), parses the
  `[T1234567,Hero]` chat links, converts them, and merges them into the dropped file.
- No server, no build step. Intended to be hosted on GitHub Pages.

## File map
- `index.html`: the page: three steps in one card (close game, copy folder path, drop file),
  result with a Download button, collapsed FAQ. UI only. Keep it minimal (Mike, 2026-12-25:
  "only show what's necessary"); no options.
- `importer.js`: all logic, no DOM: CSV parsing, sheet name → internal name map, build encoding,
  merge. Imported by the page and by the tests.
- `test/importer.test.mjs`: Node tests. Run `node --test test/importer.test.mjs` (passing a
  folder to `--test` fails on Windows).
- `test/fixtures/`: a sheet CSV snapshot and a real TalentBuilds.txt with its check codes faked.

## TalentBuilds.txt format (observed, not documented by Blizzard)
- One line per hero: `Hero=Build1|slot1|slot2|slot3|CHECKCODE`, CRLF line endings. Empty slot is `""`.
- A slot is 7 hex bytes, one per tier (levels 1,4,7,10,13,16,20), each a bitmask:
  talent 1 = 01, 2 = 02, 3 = 04, 4 = 08, 5 = 10.
- CHECKCODE: algorithm unknown, but it's per hero, the same for every player, and doesn't
  change with builds (it follows the talent tree). `CHECK_CODES` in importer.js lists them; new
  lines use it. A wrong or placeholder code makes the game rewrite the line with the right code
  and empty builds. After a hero rework, refresh the table from a file the game just wrote.
- The first field (`Build1`/`Build2`/`Build3`) is which saved build is selected.
- Hero names are internal IDs (Valla = DemonHunter, Lunara = Dryad, Cho and Gall are separate).
  The map is in `importer.js`.

## Gotchas
- The game rewrites the file while running and on some events, so the player must close it first.
- The comment that suggested this (`[T1470362,Hero]` written into the file) was wrong about the
  format; the file uses the hex slots above.

## How Mike works on it
- Live at https://justanappearance.com/hots-build-importer/ (GitHub Pages, repo
  justanappearance/hots-build-importer; the github.io address redirects to the custom domain).
  Mike approved publishing it on 2026-12-25; ask again before big content changes.
