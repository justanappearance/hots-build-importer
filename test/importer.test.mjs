// Run: node --test test/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildsFromSheet, encodeBuild, mergeBuilds, CHECK_CODES } from "../importer.js";

const sheet = readFileSync(new URL("./fixtures/sheet.csv", import.meta.url), "utf8");
const file = readFileSync(new URL("./fixtures/TalentBuilds.txt", import.meta.url), "utf8");
const builds = buildsFromSheet(sheet);

test("encodes chat-link digits as one bitmask byte per tier", () => {
  assert.equal(encodeBuild("1321133"), "01040201010404");
  assert.equal(encodeBuild("2222325"), "02020202040210");
});

test("reads every build in the sheet", () => {
  const total = [...builds.values()].reduce((n, b) => n + b.length, 0);
  assert.equal(total, 142);
});

test("maps sheet names to internal names and keeps Cho and Gall apart", () => {
  assert.ok(builds.has("DemonHunter") && !builds.has("Valla"));
  assert.ok(builds.has("Dryad") && !builds.has("Lunara"));
  assert.deepEqual(builds.get("Gall").map(b => b.digits), ["1322132"]);
  assert.deepEqual(builds.get("Cho").map(b => b.digits), ["1221321"]);
});

test("fills listed heroes, keeps check codes and CRLF", () => {
  const { text, filled, added, needSecondRun } = mergeBuilds(file, builds);
  assert.ok(text.includes("\r\n"));
  assert.match(text, /^DemonHunter=Build1\|01040201010404\|02010201040408\|04020402020408\|C0DEC0DEC0DE01$/m);
  assert.match(text, /^Gall=Build1\|01040202010402\|""\|""\|C0DEC0DEC0DE01$/m);
  assert.ok(filled.includes("Varian"));
  assert.ok(added.includes("Ana")); // not listed in this older file
  // New heroes get their real check code, so no second run is needed.
  assert.match(text, /^Ana=Build1\|01040101040401\|04020401040408\|""\|5550BAD54C623B\r\nAnduin=/m);
  assert.match(text, /^Crusader=Build1\|01010102010202\|""\|""\|3D102ED8AA4BA6$/m);
  assert.deepEqual(needSecondRun, []);
  assert.match(text, /\r\nRandom=Build1\|""\|""\|""\|00000000000000\r\n$/); // still last
  assert.ok(!/^(Lunara|Johanna|Valla)=/m.test(text)); // new lines use internal names
});

test("keepOwn only fills empty slots", () => {
  const { text } = mergeBuilds(file, builds, { keepOwn: true });
  // Varian had one saved build; the three sheet builds fill the two empty slots.
  assert.match(text, /^Varian=Build1\|00020202020408\|04040202020408\|04020202020408\|C0DEC0DEC0DE01$/m);
});

test("a hero with no known check code gets a placeholder and is flagged", () => {
  const sheetWithNewHero = 'x,"New Guy","[T1111111,Newguy]"\n';
  const { text, needSecondRun } = mergeBuilds(file, buildsFromSheet(sheetWithNewHero));
  assert.match(text, /^Newguy=Build1\|01010101010101\|""\|""\|00000000000000$/m);
  assert.deepEqual(needSecondRun, ["Newguy"]);
});

test("every hero in the sheet has a check code", () => {
  assert.deepEqual([...builds.keys()].filter(h => !CHECK_CODES[h]), []);
});
