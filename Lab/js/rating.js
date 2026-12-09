// rating.js — the career rating (PRD §2.1). Segment 5.
//
// Pairwise-decomposed Elo, the standard adaptation of a two-player system to an
// N-player free-for-all: score each pair independently, then divide by (N−1) so
// an eight-player game swings about as much as a three-player one. Beating
// someone rated above you is worth more, by construction rather than by a bonus
// rule — that falls straight out of (S − E) per pair.
//
// Deliberately NOT TrueSkill or Glicko: both are better models, both need
// priors or a variance term to explain, and neither is worth it for a party
// game whose stake is bragging rights. This fits in a paragraph a player will
// actually read.
//
// No DOM, no network, no imports. The only side effect is one localStorage key,
// and every touch of it is wrapped — Safari in private mode throws on setItem,
// and a profile must never be able to break the boot.
//
// BUNDLE NOTE: concatenated into one IIFE with every other module, so all
// internals are prefixed `rt` (see Tools/build-standalone.mjs).

export const RATING = Object.freeze({
  START: 1000,
  FLOOR: 100,          // you can slump, but the number stays a number
  MAX_DELTA: 64,       // also the clamp applied to anything arriving over the wire
  SCALE: 400,          // the classic Elo constant: 400 pts ≈ 10:1 odds
  K_NEW: 40,           // first 10 games — a provisional rating should move fast
  K_MID: 24,           // to 30 games
  K_SET: 16,           // settled
  PROVISIONAL_GAMES: 10,
  SETTLED_GAMES: 30,
  // The Lurendreier rename (2026-12-07) deliberately did NOT move this key: a
  // storage key is an identifier, not a label, and moving it buys nothing.
  KEY: "ordforeren.profile.v1",
  /* Every key this game has ever stored a profile under, NEWEST FIRST.
     Read-only and one-way: ratingLoad adopts the first one that exists,
     ratingSave never writes them, ratingReset clears all of them so "slett
     profilen" still means delete.

     This is an ARRAY because the game has now been renamed twice, and the second
     rename nearly ate everyone's rating. Cocky Monk → Snifferoo added a single
     LEGACY_KEY, which was correct at the time. Snifferoo → Ordføreren was done
     with a bulk find-and-replace that rewrote KEY and left LEGACY_KEY pointing at
     cockymonk, orphaning every profile earned in between — silently, because a
     missing profile is indistinguishable from a new player. A list cannot fail
     that way: the next rename prepends one line.

     Newest first matters. A player who has both a snifferoo and a cockymonk
     profile should get the snifferoo one; iterating oldest-first would hand them
     a stale rating and quietly discard the newer history. */
  LEGACY_KEYS: ["snifferoo.profile.v1", "cockymonk.profile.v1"],
  VERSION: 1,
  HISTORY_MAX: 60,
  // Ry (2026-12-09): the number players see. A rating you have only shown in a
  // few games is a guess, so Ry subtracts twice its uncertainty, which shrinks as
  // you keep playing. One lucky win cannot top the list; doing well again and
  // again can. RD0 is the uncertainty of a brand-new player, RD_MIN its floor.
  RD0: 175,
  RD_MIN: 35,
  FORM_N: 10,          // the form line: the last ten games, any kind
  ROSTER_MAX: 24,      // names kept for "players on this phone"
  ROSTER_HISTORY: 30,
});

// Tiers are flavour, not mechanics — the number is the truth. Named for the
// standing you build, not for the lying you did to get it.
// because that is what the game is about (Gullnesen, PRD §5.3).
const rtTIERS = [
  { min: 1600, nb: "Mesterløgner", en: "Master liar" },
  { min: 1400, nb: "Storløgner", en: "Grand fibber" },
  { min: 1200, nb: "Rutinert", en: "Seasoned" },
  { min: 1000, nb: "Habil", en: "Capable" },
  { min: 800, nb: "Ærlig sjel", en: "Honest soul" },
  { min: 0, nb: "Ny ved bordet", en: "New at the table" },
];
export const ratingTier = (r, lang = "nb") =>
  (rtTIERS.find((x) => r >= x.min) ?? rtTIERS[rtTIERS.length - 1])[lang];

export function ratingK(games) {
  if (games < RATING.PROVISIONAL_GAMES) return RATING.K_NEW;
  if (games < RATING.SETTLED_GAMES) return RATING.K_MID;
  return RATING.K_SET;
}

// Expected score for A against B. 0.5 at equal rating, → 1 as A pulls ahead.
export const ratingExpected = (ra, rb) => 1 / (1 + 10 ** ((rb - ra) / RATING.SCALE));

export const ratingNewPid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/**
 * Rating changes for one finished game.
 * @param players [{pid, rating, games, score, isBot}] — final scores.
 * @returns {pid: delta} for RATED players only, or {} if the game doesn't count.
 *
 * Two games deliberately count for nothing:
 *   · fewer than two rated humans — you cannot farm a rating off bots;
 *   · any game that never reached a winner — a friend whose battery dies
 *     should not be punished for it, and neither should the room.
 */
export function ratingDeltas(players) {
  const rated = players.filter((p) => p && !p.isBot && p.pid);
  if (rated.length < 2) return {};

  const out = {};
  for (const a of rated) {
    let sum = 0;
    for (const b of rated) {
      if (a === b) continue;
      const actual = a.score > b.score ? 1 : a.score === b.score ? 0.5 : 0;
      sum += actual - ratingExpected(a.rating ?? RATING.START, b.rating ?? RATING.START);
    }
    const raw = ratingK(a.games ?? 0) * (sum / (rated.length - 1));
    out[a.pid] = rtClampDelta(Math.round(raw));
  }
  return out;
}

const rtClampDelta = (d) => Math.max(-RATING.MAX_DELTA, Math.min(RATING.MAX_DELTA, d));

// Applied to a delta arriving from the host. The host computed it, but a host
// is just another player's browser — so the clamp is re-applied on receipt.
// This is the honest bar Specs/ONLINE-PLAY.md sets: make it not-embarrassingly-
// easy, don't pretend a party game has server-grade anti-cheat.
export function ratingApply(profile, delta, { backing = 0, won = false, entry = null } = {}) {
  const d = rtClampDelta(Math.round(Number(delta) || 0));
  const rating = Math.max(RATING.FLOOR, (profile.rating ?? RATING.START) + d);
  const b = Math.max(0, Math.round(Number(backing) || 0));
  const row = entry ? { ...entry, d, r: rating } : { d, r: rating, n: b };
  return {
    ...profile,
    rating,
    games: (profile.games ?? 0) + 1,
    wins: (profile.wins ?? 0) + (won ? 1 : 0),
    played: (profile.played ?? profile.games ?? 0) + 1,
    won: (profile.won ?? profile.wins ?? 0) + (won ? 1 : 0),
    backing: (profile.backing ?? 0) + b,
    seen: (profile.seen ?? 0) + (entry?.s ?? 0),
    rounds: (profile.rounds ?? 0) + (entry?.n ?? 0),
    best: Math.max(profile.best ?? RATING.START, rating),
    history: [...(profile.history ?? []), row].slice(-RATING.HISTORY_MAX),
  };
}

// Career nose count has a ceiling per game: every other player can vote for you
// at most once per round. Anything above that didn't happen.
export const ratingBackingCap = (playerCount, rounds) =>
  Math.max(0, (playerCount - 1) * Math.max(0, rounds));

// -- Ry, places and the track record ------------------------------------------

/** How unsure a rating still is after this many rated games. */
export const ratingRD = (games) => Math.max(RATING.RD_MIN, RATING.RD0 / Math.sqrt(1 + Math.max(0, games ?? 0) / 4));

/** Ry: the rating minus twice its uncertainty. Steady good games raise it; a fluke barely does. */
export const ratingRy = (p) =>
  Math.max(RATING.FLOOR, Math.round((p?.rating ?? RATING.START) - 2 * ratingRD(p?.games ?? 0)));

/** 1-based places from final scores; a tie shares the better place (two firsts, then third). */
export function ratingPlaces(scores) {
  return scores.map((s) => 1 + scores.filter((o) => o > s).length);
}

/** A place as a share of the table beaten: first 100, last 0, alone 100. */
export const ratingPct = (place, players) =>
  players <= 1 ? 100 : Math.round(100 * (players - place) / (players - 1));

const rtInt = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
const rtDay = (now) => new Date(now).toISOString().slice(0, 10);

/**
 * One game for the track record, compact enough to keep sixty of.
 * mode: "net" (online, rated) · "bot" (own screen against bots) · "bord" (one phone).
 */
export function ratingEntry({ place, players, points = 0, fooled = 0, seen = 0, rounds = 0, mode = "bot", delta = null, rating = null, won = false, now = Date.now() } = {}) {
  const k = rtInt(players, 1, 8);
  const e = { t: rtDay(now), k, p: rtInt(place, 1, k), pts: rtInt(points, 0, 999), f: rtInt(fooled, 0, 999), s: rtInt(seen, 0, 99), n: rtInt(rounds, 0, 99), m: ["net", "bot", "bord"].includes(mode) ? mode : "bot", w: !!won };
  if (delta !== null) e.d = rtInt(delta, -RATING.MAX_DELTA, RATING.MAX_DELTA);
  if (rating !== null) e.r = rtInt(rating, RATING.FLOOR, 9999);
  return e;
}

/** Add a game that does not move the rating (bots, or a room with one human). */
export function ratingRecord(profile, entry) {
  return {
    ...profile,
    played: (profile.played ?? profile.games ?? 0) + 1,
    won: (profile.won ?? profile.wins ?? 0) + (entry.w ? 1 : 0),
    backing: (profile.backing ?? 0) + (entry.f ?? 0),
    seen: (profile.seen ?? 0) + (entry.s ?? 0),
    rounds: (profile.rounds ?? 0) + (entry.n ?? 0),
    history: [...(profile.history ?? []), entry].slice(-RATING.HISTORY_MAX),
  };
}

/**
 * Everything the track record shows, from a profile (yours, or a roster entry).
 * Old history rows ({d, r, n} from before 2026-12-09) count for Ry and best, not for form.
 */
export function ratingStats(p) {
  const h = (p?.history ?? []).filter((e) => e && typeof e === "object");
  const games = h.filter((e) => Number.isInteger(e.k) && Number.isInteger(e.p));
  const played = p?.played ?? p?.games ?? 0;
  const won = p?.won ?? p?.wins ?? 0;
  const form = games.slice(-RATING.FORM_N).map((e) => ratingPct(e.p, e.k));
  const podium = games.filter((e) => e.k >= 3 && e.p <= 3 && e.p < e.k);
  let streak = 0, run = 0;
  for (const e of games) { run = e.w ? run + 1 : 0; streak = Math.max(streak, run); }
  const rounds = p?.rounds ?? 0;
  return {
    ry: ratingRy(p), rd: Math.round(ratingRD(p?.games ?? 0)), rating: p?.rating ?? RATING.START,
    rated: p?.games ?? 0, played, won,
    winPct: played ? Math.round(100 * won / played) : 0,
    podiumPct: games.filter((e) => e.k >= 3).length ? Math.round(100 * podium.length / games.filter((e) => e.k >= 3).length) : null,
    form, formAvg: form.length ? Math.round(form.reduce((a, b) => a + b, 0) / form.length) : null,
    streak, fooled: p?.backing ?? 0,
    seenPct: rounds ? Math.round(100 * (p?.seen ?? 0) / rounds) : null,
    best: p?.best ?? RATING.START,
    recent: games.slice(-5).reverse(),
  };
}

// The shape of a look (avatar.js validates the ranges where it is drawn).
const rtAvShape = (v) => (typeof v === "string" && v.length <= 16 && /^s\d+h\d+c\d+b\d+g\d+$/.test(v) ? v : null);

/** What other players may see of you when you sit down with them online. Numbers only, and your look. */
export function ratingCard(p, av = null) {
  const s = ratingStats(p);
  return { av: rtAvShape(av), ry: s.ry, rated: s.rated, played: s.played, won: s.won, form: s.form, fooled: s.fooled, seenPct: s.seenPct, podiumPct: s.podiumPct };
}

/** A card that arrived from another browser: clamp everything, drop the rest. */
export function ratingCardClean(c) {
  if (!c || typeof c !== "object") return null;
  const pct = (v) => (v === null || v === undefined ? null : rtInt(v, 0, 100));
  const played = rtInt(c.played, 0, 99999);
  return {
    av: rtAvShape(c.av),
    ry: rtInt(c.ry, RATING.FLOOR, 4000), rated: rtInt(c.rated, 0, 99999), played,
    won: Math.min(played, rtInt(c.won, 0, 99999)),
    form: Array.isArray(c.form) ? c.form.slice(-RATING.FORM_N).map((v) => rtInt(v, 0, 100)) : [],
    fooled: rtInt(c.fooled, 0, 999999), seenPct: pct(c.seenPct), podiumPct: pct(c.podiumPct),
  };
}

/* ---- players on this phone (one-phone games) ----
   Kept inside the one profile key, erasable with it, never sent anywhere. Rated
   among the people at that game only, the same pairwise maths as online. */
export const ratingRosterKey = (name) => String(name ?? "").trim().toLocaleLowerCase("nb").slice(0, 24);

/**
 * results: [{name, score, fooled, seen, won}] for the humans at a one-phone game.
 * Returns the profile with its roster updated (oldest names fall off past ROSTER_MAX).
 */
export function ratingRosterSettle(profile, results, { rounds = 0, now = Date.now() } = {}) {
  const roster = { ...(profile.roster ?? {}) };
  const people = results.filter((r) => ratingRosterKey(r.name));
  const keys = people.map((r) => ratingRosterKey(r.name));
  if (new Set(keys).size !== keys.length) return profile;           // two players typed the same name: do not guess
  const places = ratingPlaces(people.map((r) => r.score));
  const deltas = ratingDeltas(people.map((r, i) => {
    const e = roster[keys[i]];
    return { pid: keys[i], rating: e?.rating ?? RATING.START, games: e?.games ?? 0, score: r.score };
  }));
  people.forEach((r, i) => {
    const k = keys[i]; const e = roster[k] ?? { name: r.name, rating: RATING.START, games: 0, played: 0, won: 0, best: RATING.START, history: [] };
    const d = deltas[k];
    const rating = d === undefined ? e.rating : Math.max(RATING.FLOOR, e.rating + d);
    const entry = ratingEntry({ place: places[i], players: people.length, points: r.score, fooled: r.fooled, seen: r.seen, rounds: r.rounds ?? rounds, mode: "bord", delta: d ?? null, rating, won: !!r.won, now });
    const next = ratingRecord({ ...e, name: r.name, rating, games: e.games + (d === undefined ? 0 : 1), best: Math.max(e.best ?? RATING.START, rating) }, entry);
    next.history = next.history.slice(-RATING.ROSTER_HISTORY);
    next.at = now;
    roster[k] = next;
  });
  const names = Object.keys(roster).sort((a, b) => (roster[b].at ?? 0) - (roster[a].at ?? 0)).slice(0, RATING.ROSTER_MAX);
  return { ...profile, roster: Object.fromEntries(names.map((k) => [k, roster[k]])) };
}

// -- storage ------------------------------------------------------------------
// Every read and write is total: a corrupt or unavailable store yields a fresh
// profile rather than an exception, because nothing here is worth a broken boot.

export function ratingFresh(name = "") {
  return {
    v: RATING.VERSION,
    pid: ratingNewPid(),
    name,
    rating: RATING.START,
    games: 0,
    wins: 0,
    backing: 0,
    best: RATING.START,
    history: [],
    played: 0,           // every game, rated or not (the track record)
    won: 0,
    seen: 0,             // rounds where you found the truth
    rounds: 0,
    av: null,            // your look (avatar.js spec), or null for your seat's default
    roster: {},          // players on this phone (ratingRosterSettle)
    // Not a rating field, and it rides here on purpose: mute is the one setting
    // players expect to survive a reload, and CLAUDE.md promises the web build
    // keeps exactly ONE versioned localStorage key. A second key for a boolean
    // would make that line false. audio.js stays storage-free; ui.js does the
    // reading and writing at the two points that already touch this file.
    muted: false,
  };
}

export function ratingLoad() {
  let raw = null;
  try { raw = globalThis.localStorage?.getItem(RATING.KEY) ?? null; } catch { /* blocked */ }
  // Adopt a pre-rename profile if we have no current one. Only ever in this
  // direction, and only when the new key is genuinely absent — a player who has
  // since reset their profile must not have the old one resurrected on top.
  if (!raw) {
    for (const k of RATING.LEGACY_KEYS) {
      try { raw = globalThis.localStorage?.getItem(k) ?? null; } catch { /* blocked */ }
      if (raw) break;                      // newest surviving profile wins
    }
  }
  if (!raw) return ratingFresh();
  try {
    const p = JSON.parse(raw);
    if (!p || typeof p !== "object" || !p.pid) return ratingFresh();
    // Version switch, not a silent merge: a future v2 gets a real migration
    // here, and anything unrecognised is reseeded rather than half-read.
    if (p.v !== RATING.VERSION) return ratingFresh(typeof p.name === "string" ? p.name : "");
    const out = { ...ratingFresh(p.name), ...p, v: RATING.VERSION };
    /* FIELD RENAME, SAME VERSION. The career counter was `nose` until the game
       stopped being about noses; it is `backing` now, and the number means the
       same thing — how many people have ever voted for something you wrote.
       Without this line every existing player silently drops to zero on the next
       load, since the spread above copies `nose` and leaves `backing` at its
       fresh default. Not a VERSION bump, because nothing needs reseeding: one
       key moved and the value is carried across unchanged. The old key is left
       on the object deliberately — harmless, and it makes a mis-migration
       recoverable rather than lost. */
    if (out.backing === 0 && typeof p.nose === "number") out.backing = p.nose;
    return out;
  } catch { return ratingFresh(); }
}

export function ratingSave(profile) {
  try {
    globalThis.localStorage?.setItem(RATING.KEY, JSON.stringify({ ...profile, v: RATING.VERSION }));
    return true;
  } catch { return false; }   // private mode, quota, disabled storage — all survivable
}

export function ratingReset(name = "") {
  try { globalThis.localStorage?.removeItem(RATING.KEY); } catch { /* nothing to undo */ }
  // Clear EVERY legacy key too, or "slett profilen" leaves a copy behind that
  // ratingLoad would happily adopt on the next visit. The profile screen
  // promises the data is gone; it has to actually be gone — and with two
  // renames behind us, missing one of them is now a live possibility.
  for (const k of RATING.LEGACY_KEYS) {
    try { globalThis.localStorage?.removeItem(k); } catch { /* nothing to undo */ }
  }
  const fresh = ratingFresh(name);
  ratingSave(fresh);
  return fresh;
}
