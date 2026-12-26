// Pure logic, no DOM: read the FanHOTS sheet and merge its builds into a
// Heroes of the Storm TalentBuilds.txt. Kept separate from the page so it can be
// tested in Node (see test/importer.test.mjs).

export const SHEET_URL =
  "https://docs.google.com/spreadsheets/d/1kiHfe0obByIt5qBvLNeVwrKr2SLl_laTCDqbfJwI9X8/edit?gid=371114545";
// gviz CSV sends Access-Control-Allow-Origin, so a static page can fetch it live
// and always get the sheet's latest builds.
export const SHEET_CSV_URL =
  "https://docs.google.com/spreadsheets/d/1kiHfe0obByIt5qBvLNeVwrKr2SLl_laTCDqbfJwI9X8/gviz/tq?tqx=out:csv&gid=371114545";

// The sheet uses chat-link hero names; TalentBuilds.txt uses the game's internal
// names. Only the ones that differ are listed. Checked against a real file that
// lists 89 heroes; "Crusader" (Johanna) is the one not seen in a real file yet.
const INTERNAL_NAME = {
  Blaze: "Firebat", Brightwing: "FaerieDragon", Cassia: "Amazon",
  Dva: "DVa", ETC: "L90ETC", Gazlowe: "Tinker", Johanna: "Crusader",
  Kharazim: "Monk", LiMing: "Wizard", LtMorales: "Medic", Lunara: "Dryad",
  Mei: "MeiOW", Nazeebo: "WitchDoctor", Qhira: "NexusHunter",
  Sonya: "Barbarian", TheButcher: "Butcher", Valla: "DemonHunter",
  Xul: "Necromancer",
};

const SLOTS_PER_HERO = 3; // the game keeps three saved builds per hero
const PLACEHOLDER_CODE = "00000000000000"; // same as the game's own empty Random line

// Each hero line ends in a check code. It's the same for every player (another player's
// file matched 85 of 90 codes; the rest were heroes reworked since), and it doesn't
// change with the builds, so it seems to follow the hero's talent tree. Taken from a
// file the game wrote in Dec 2026; Crusader and Cho come from a Mar 2026 file. A code
// goes stale when Blizzard reworks a hero; the game then empties that line once and a
// second import fixes it.
export const CHECK_CODES = {
  Abathur: "ED22A0C7F0575B", Alarak: "F985B31D7FAB08", Alexstrasza: "C4218A71921173",
  Amazon: "9060F0E64787D1", Ana: "5550BAD54C623B", Anduin: "E77A91608DC45A",
  Anubarak: "B81CD68F6E2368", Artanis: "3BB4C09A5C9BC7", Arthas: "05FD2BF5C4C8C2",
  Auriel: "A04BEEE3A385CF", Azmodan: "A094E2C969360C", Barbarian: "FB7F0C970D4ACF",
  Butcher: "3CD13FD6C668F0", Chen: "831D42AD71FA48", Cho: "FE188EF13759A6",
  Chromie: "5DB6BEAC15AD92", Crusader: "3D102ED8AA4BA6", DVa: "B056CD4F470A77",
  Deathwing: "52A50F3DC087E6", Deckard: "D7FBF3345949E5", Dehaka: "06C0E298235A7F",
  DemonHunter: "FA928E199C01F5", Diablo: "3941B97EA2E595", Dryad: "816A87C97D69D9",
  FaerieDragon: "F64470EAB69ECD", Falstad: "94CDF638B8A38D", Fenix: "EF8E692F946CD7",
  Firebat: "3B5384AE5EAB7D", Gall: "F232B21302004B", Garrosh: "EB47C966E95D78",
  Genji: "FB8261B915F803", Greymane: "75D5054268166F", Guldan: "56E31DB2259923",
  Hanzo: "1FD40C129CC38A", Hogger: "B277D000A12093", Illidan: "381B814CED9831",
  Imperius: "22B0D7408A6507", Jaina: "2E70D0062730D1", Junkrat: "EF123CCC79D7B6",
  Kaelthas: "86D5ADE0AD03FB", KelThuzad: "C8890FAF580844", Kerrigan: "4313884F2D9DA7",
  L90ETC: "6C3CE237A08013", Leoric: "EA433C82F7FAE1", LiLi: "C9BC9E3413AF26",
  LostVikings: "E8ED96ED1EB6DC", Lucio: "F6500D17E7C2ED", Maiev: "2B7EAA4539C3F7",
  MalGanis: "0C267BDFF879D6", Malfurion: "7781E303AB0A91", Malthael: "8FA21E3D7FD6EB",
  Medic: "A24CDEAAE39884", Medivh: "0DBEFB89992388", MeiOW: "7AE74832BACE98",
  Mephisto: "B7E55A546498DA", Monk: "8792B53BC067B7", Muradin: "BEE3ACBDE96D25",
  Murky: "16425DC9FD4767", Necromancer: "B4166E5BDF2286", NexusHunter: "B6987184816E2F",
  Nova: "B6DCD69BB65CB3", Orphea: "E34F3E36ED9CED", Probius: "66B18B01F8404F",
  Ragnaros: "5FF5F209412408", Raynor: "008B32EF2A4753", Rehgar: "BB3B03750091EB",
  Rexxar: "BA923C83C84BDF", Samuro: "217255C2AACF88", SgtHammer: "92F99B7B94806D",
  Stitches: "38C553327AA23D", Stukov: "62F5F07690FE8E", Sylvanas: "D22C297F581C10",
  Tassadar: "30575D7BBA845D", Thrall: "C056A7B4D06C49", Tinker: "F786564B3D0FB2",
  Tracer: "535AAB74DDF33C", Tychus: "12997027DE48F1", Tyrael: "AD3EE6621BE59C",
  Tyrande: "4ED01FF0B2CA61", Uther: "1D6D8C321DCAB9", Valeera: "A65F0404129175",
  Varian: "AA275A0AF3C560", Whitemane: "43E85D1E92E92B", WitchDoctor: "463F6BF63C89A6",
  Wizard: "2EF65E909A6D57", Xalatath: "332583FDFD4BC1", Yrel: "C0CA56FA10CAB5",
  Zagara: "FCCE7E80F03E90", Zarya: "4B7644B01C0D73", Zeratul: "88C16EE24C8E67",
  Zuljin: "BE6661C5340EF7",
};

/** Minimal CSV parser (quoted fields, escaped quotes); enough for a Sheets export. */
export function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

/** Map of internal hero name -> [{ label, digits }], in sheet order. */
export function buildsFromSheet(csvText) {
  const builds = new Map();
  for (const row of parseCsv(csvText)) {
    row.forEach((cell, i) => {
      const m = cell.trim().match(/^\[T(\d{7}),([A-Za-z]+)\]$/);
      if (!m) return;
      const hero = INTERNAL_NAME[m[2]] ?? m[2];
      if (!builds.has(hero)) builds.set(hero, []);
      builds.get(hero).push({ label: row[i - 1] ?? "", digits: m[1] });
    });
  }
  return builds;
}

/**
 * Chat-link digits ("1321133": talent position per tier, levels 1..20) to the
 * file's slot format: one hex byte per tier, a bitmask (talent 1 = 01, 2 = 02,
 * 3 = 04, 4 = 08, 5 = 10).
 */
export function encodeBuild(digits) {
  return [...digits]
    .map(d => (1 << (Number(d) - 1)).toString(16).toUpperCase().padStart(2, "0"))
    .join("");
}

/**
 * Merge sheet builds into the file text. Line format:
 *   Hero=Build1|slot1|slot2|slot3|CHECKCODE     (empty slot is "")
 * Heroes the file already lists keep their own code. Heroes it doesn't list get a new
 * line with the code from CHECK_CODES. A hero not in that table gets a placeholder:
 * the game gives it a real code on its next start but empties its builds, so those
 * (returned as needSecondRun) are filled by importing again.
 */
export function mergeBuilds(fileText, builds, { keepOwn = false } = {}) {
  const newline = fileText.includes("\r\n") ? "\r\n" : "\n";
  const filled = [], seen = new Set();
  const lines = fileText.split(/\r?\n/).map(line => {
    const m = line.match(/^([^=]+)=(.*)$/);
    if (!m) return line;
    const hero = m[1], parts = m[2].split("|");
    seen.add(hero);
    const picks = builds.get(hero);
    if (!picks || parts.length !== 5) return line;
    const sheetSlots = picks.slice(0, SLOTS_PER_HERO).map(p => encodeBuild(p.digits));
    if (keepOwn) {
      // Fill only empty slots, skipping builds the player already has saved.
      for (const slot of sheetSlots) {
        if (parts.slice(1, 4).includes(slot)) continue;
        const empty = parts.findIndex((p, i) => i >= 1 && i <= 3 && p === '""');
        if (empty !== -1) parts[empty] = slot;
      }
    } else {
      for (let i = 0; i < SLOTS_PER_HERO; i++) parts[1 + i] = sheetSlots[i] ?? '""';
    }
    filled.push(hero);
    return `${hero}=${parts.join("|")}`;
  });
  const added = [...builds.keys()].filter(h => !seen.has(h)).sort();
  const newLines = added.map(hero => {
    const slots = builds.get(hero).slice(0, SLOTS_PER_HERO).map(p => encodeBuild(p.digits));
    while (slots.length < SLOTS_PER_HERO) slots.push('""');
    return `${hero}=Build1|${slots.join("|")}|${CHECK_CODES[hero] ?? PLACEHOLDER_CODE}`;
  });
  // Keep the game's own "Random" line last, as the game writes it.
  const randomAt = lines.findIndex(l => l.startsWith("Random="));
  lines.splice(randomAt === -1 ? lines.length : randomAt, 0, ...newLines);
  const needSecondRun = added.filter(h => !CHECK_CODES[h]);
  return { text: lines.join(newline), filled, added, needSecondRun };
}
