// rating.test.mjs — Ry, the track record and players on this phone (rating.js), segment 5.
// The Elo maths itself is pinned in online.test.mjs; this file pins what players see.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  RATING, ratingFresh, ratingApply, ratingRD, ratingRy, ratingPlaces, ratingPct, ratingEntry, ratingRecord,
  ratingStats, ratingCard, ratingCardClean, ratingRosterSettle, ratingRosterKey, ratingTier,
} from "./rating.js";

const NOW = Date.UTC(2026, 11, 9, 12);

test("Ry rewards doing well again and again, not one lucky game", () => {
  const fresh = ratingFresh("a");
  assert.equal(ratingRy(fresh), RATING.START - 2 * RATING.RD0, "a new player starts cautious");
  // the same rating, earned over more games, is worth more
  assert.ok(ratingRy({ rating: 1300, games: 40 }) > ratingRy({ rating: 1300, games: 3 }));
  // one big win is not enough to pass someone who has been good for a long time
  assert.ok(ratingRy({ rating: 1064, games: 1 }) < ratingRy({ rating: 1150, games: 60 }));
  assert.equal(ratingRD(10_000), RATING.RD_MIN, "uncertainty has a floor");
  assert.ok(ratingRD(0) > ratingRD(1) && ratingRD(1) > ratingRD(10));
  assert.equal(ratingRy({ rating: 100, games: 0 }), RATING.FLOOR, "never below the floor");
});

test("tiers follow Ry and keep the corrected name", () => {
  assert.equal(ratingTier(1600, "nb"), "Mesterløgner");
  assert.equal(ratingTier(ratingRy(ratingFresh()), "en"), "New at the table");
});

test("places share ties the sporting way, and a place reads as the share of the table beaten", () => {
  assert.deepEqual(ratingPlaces([9, 14, 14, 3]), [3, 1, 1, 4]);
  assert.equal(ratingPct(1, 5), 100); assert.equal(ratingPct(5, 5), 0); assert.equal(ratingPct(3, 5), 50);
  assert.equal(ratingPct(1, 1), 100);
});

test("an entry is clamped and compact", () => {
  const e = ratingEntry({ place: 9, players: 4, points: -3, fooled: 5000, seen: 2, rounds: 6, mode: "hack", delta: 900, rating: 5, won: 1, now: NOW });
  assert.deepEqual(e, { t: "2026-12-09", k: 4, p: 4, pts: 0, f: 999, s: 2, n: 6, m: "bot", w: true, d: RATING.MAX_DELTA, r: RATING.FLOOR });
});

test("games against bots go on the record without moving the rating", () => {
  let p = ratingFresh("a");
  p = ratingRecord(p, ratingEntry({ place: 1, players: 4, points: 15, fooled: 4, seen: 3, rounds: 5, won: true, now: NOW }));
  assert.equal(p.rating, RATING.START); assert.equal(p.games, 0, "rated games unchanged");
  assert.equal(p.played, 1); assert.equal(p.won, 1); assert.equal(p.backing, 4); assert.equal(p.seen, 3); assert.equal(p.rounds, 5);
});

test("a rated game keeps its facts next to the delta", () => {
  let p = ratingFresh("a");
  p = ratingApply(p, 12, { backing: 3, won: true, entry: ratingEntry({ place: 1, players: 5, points: 15, fooled: 3, seen: 4, rounds: 6, mode: "net", won: true, now: NOW }) });
  const last = p.history.at(-1);
  assert.equal(last.d, 12); assert.equal(last.r, RATING.START + 12); assert.equal(last.p, 1); assert.equal(last.k, 5);
  assert.equal(p.games, 1); assert.equal(p.played, 1); assert.equal(p.seen, 4);
});

test("the track record: form, win rate, top three, streak, found the truth", () => {
  let p = ratingFresh("a");
  const games = [[1, 4], [1, 4], [3, 4], [2, 5], [1, 3], [4, 4]];
  for (const [place, k] of games) p = ratingRecord(p, ratingEntry({ place, players: k, seen: 2, rounds: 4, won: place === 1, now: NOW }));
  const s = ratingStats(p);
  assert.deepEqual(s.form, [100, 100, 33, 75, 100, 0]);
  assert.equal(s.played, 6); assert.equal(s.won, 3); assert.equal(s.winPct, 50);
  assert.equal(s.streak, 2);
  assert.equal(s.seenPct, 50);
  assert.equal(s.podiumPct, 83, "five of six games finished in the top three");
  assert.equal(s.recent.length, 5); assert.equal(s.recent[0].p, 4, "newest first");
});

test("form keeps only the last ten games; old history rows count for nothing they cannot say", () => {
  let p = { ...ratingFresh("a"), games: 3, history: [{ d: 5, r: 1005, n: 1 }, { d: -3, r: 1002, n: 0 }] };
  for (let i = 0; i < 14; i++) p = ratingRecord(p, ratingEntry({ place: 1 + (i % 3), players: 3, now: NOW }));
  const s = ratingStats(p);
  assert.equal(s.form.length, RATING.FORM_N);
  assert.ok(p.history.length <= RATING.HISTORY_MAX);
});

test("the card others see is numbers and a look; whatever arrives is clamped", () => {
  const p = ratingRecord(ratingFresh("a"), ratingEntry({ place: 1, players: 3, won: true, now: NOW }));
  const c = ratingCard(p, "s1h2c3b0g0");
  assert.deepEqual(Object.keys(c).sort(), ["av", "fooled", "form", "played", "podiumPct", "rated", "ry", "seenPct", "won"]);
  assert.equal(JSON.stringify(c).includes("history"), false, "no game-by-game history leaves the phone");
  const dirty = ratingCardClean({ ry: 1e9, played: 3, won: 50, form: Array(40).fill(250), fooled: -4, seenPct: "x", podiumPct: 101, av: "<b>", extra: "drop me" });
  assert.equal(dirty.ry, 4000); assert.equal(dirty.won, 3, "cannot win more than you played");
  assert.equal(dirty.form.length, RATING.FORM_N); assert.ok(dirty.form.every((v) => v === 100));
  assert.equal(dirty.fooled, 0); assert.equal(dirty.seenPct, 0); assert.equal(dirty.podiumPct, 100);
  assert.equal(dirty.av, null); assert.equal("extra" in dirty, false);
  assert.equal(ratingCardClean(null), null); assert.equal(ratingCardClean("x"), null);
});

test("players on this phone are rated among themselves and kept by name", () => {
  let p = ratingFresh("Åse");
  const night = [
    { name: "Åse", score: 15, fooled: 4, seen: 3, won: true, rounds: 5 },
    { name: "Bo", score: 9, fooled: 2, seen: 1, rounds: 5 },
    { name: " bo ", score: 1, fooled: 0, seen: 0, rounds: 5 },
  ];
  assert.equal(ratingRosterSettle(p, night, { now: NOW }), p, "two players with the same name: nothing is guessed");
  night[2].name = "Cam";
  p = ratingRosterSettle(p, night, { now: NOW });
  const r = p.roster;
  assert.deepEqual(Object.keys(r).sort(), ["bo", "cam", "åse"]);
  assert.ok(r["åse"].rating > RATING.START && r.cam.rating < RATING.START);
  assert.equal(r["åse"].played, 1); assert.equal(r["åse"].won, 1); assert.equal(r["åse"].history.at(-1).m, "bord");
  assert.equal(ratingRosterKey("  ÅSE "), "åse");
  assert.equal(p.rating, RATING.START, "your own career is not staked on a one-phone game");
});

test("the roster keeps the most recent names only", () => {
  let p = ratingFresh("x");
  for (let i = 0; i < RATING.ROSTER_MAX + 6; i++) {
    p = ratingRosterSettle(p, [{ name: `A${i}`, score: 2 }, { name: `B${i}`, score: 1 }], { now: NOW + i });
  }
  assert.equal(Object.keys(p.roster).length, RATING.ROSTER_MAX);
  assert.ok(`b${RATING.ROSTER_MAX + 5}` in p.roster, "the newest names stay");
});
