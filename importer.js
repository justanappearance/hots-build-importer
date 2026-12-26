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
 * The check code's algorithm is unknown. Heroes the file already lists keep their
 * code. Heroes it doesn't list get a line with a placeholder code: on its next start
 * the game replaces the code with a real one but empties that line's builds (seen on
 * a real account), so those heroes need a second import after opening the game once.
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
    return `${hero}=Build1|${slots.join("|")}|${PLACEHOLDER_CODE}`;
  });
  // Keep the game's own "Random" line last, as the game writes it.
  const randomAt = lines.findIndex(l => l.startsWith("Random="));
  lines.splice(randomAt === -1 ? lines.length : randomAt, 0, ...newLines);
  return { text: lines.join(newline), filled, added };
}
