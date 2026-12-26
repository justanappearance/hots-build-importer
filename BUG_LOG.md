# Bug log

## Patterns
- **Sheet hero name ≠ file hero name.** The file uses internal IDs. Every new hero or rename
  needs a check against a real TalentBuilds.txt, not a guess.

## 2026-12-25: Cho's build went into Gall's line; Lunara and Kael'thas were skipped
- What happened: during the manual import on Mike's account, Gall's first slot got Cho's
  build, and Lunara and Kael'thas got no builds.
- Cause: guessed internal names. Cho was mapped to Gall (they're separate heroes), Lunara is
  "Dryad", and Kael'thas is "Kaelthas", not "KaelThas".
- Fix: the map in `importer.js` uses names checked against a real file; tests cover Cho/Gall
  and Lunara. Mike's own file had Gall's line repaired by hand the same day.
- Prevention: the Patterns entry above; tests for the mapping.
