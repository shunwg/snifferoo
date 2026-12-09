// fixtures.js — canned "posed" states for every numbered screen (Screens/SCREENS.md).
// Powers Lab/gallery.html and Tools/snap-screens.mjs via index.html?fixture=NN.
// Segment 2 (Skjermer) owns this file; gate: `node --test Lab/js/fixtures.test.mjs`.
//
// Imports ONLY DOM-free modules (state.js, engine.js) so Node can test it, and
// declares zero top-level side effects so it is inert inside the standalone
// bundle when no ?fixture param is present. Because that bundle concatenates all
// modules into ONE scope, every top-level name here is prefixed fx* (plus the
// two exports FIXTURES / getFixture) to stay collision-free.

import { freshUi, AVA, MINI_DECK, MINI_FAKES } from "./state.js";
import { buildOptions } from "./engine.js";

// The fixture cast (same four names as the playtest-panel personas).
const fxNames = ["Åse", "Markus", "Ingrid", "Jonas"];
const fxCard = MINI_DECK.nb[0]; // { prompt: "dvergmål", truth: "Gammelt og poetisk ord for ekko." }

// Mirrors the G literal in ui.js startGame() — keep the two in sync (see the
// cross-comment there). winnersIdx/shared are set by finishRound in live play,
// so only the WINNER fixture adds them.
function fxMakeG(overrides = {}) {
  return {
    players: fxNames.map((name, i) => ({
      name,
      color: AVA[i],
      score: [6, 8, 5, 3][i],
      backing: [2, 4, 1, 5][i],
      dropped: false,
      pid: `fx:${i}`,          // fixtures are posed, never networked
      kind: "human",
    })),
    // Åse and Jonas made their own look; Markus and Ingrid kept their seat's.
    avatars: ["s1h6c7b0g1", null, null, "s5h9c0b1g0"],
    target: 15,
    theme: "salongen",
    round: 2,
    gm: 0,
    phase: "bluffing",
    card: fxCard, bluffs: {}, decoys: ["", ""], gmDecoyDone: true,
    options: null, doubles: [], votes: {}, deltas: null, gmStole: false,
    revealIdx: 0,
    timedOut: { bluff: [], vote: [] },
    deadline: null,            // null keeps every posed screen static for snap-screens
    pendingSeats: [],          // posed: nobody waiting in the doorway
    lateJoin: null,            // no joiner banner on a posed screen
    timers: fxTimers(),
    inOmkamp: false, omkampParticipants: [], preOmkampScores: null,
    goalCelebrated: false, celebrated: false, awaitingNext: false, ratingDone: false,
    lm33: false, lm66: false,   // DESIGN §3 thirds — once per GAME, not per round
    ...overrides,
  };
}

// Inlined rather than imported from clock.js: fixtures.js deliberately imports
// only DOM-free, side-effect-free modules, and clock.js owns a live interval.
const fxTimers = (on = false) => ({ on, bluffMs: 60000, decoyMs: 45000, voteMs: 45000, revealMs: 25000 });

/* A FROZEN clock, so a running countdown can still be a still life.
   Every posed screen had `deadline: null` because a live deadline is derived
   from Date.now() — the rendered seconds would differ between two runs of
   snap-screens and the committed PNG would flicker forever. So the countdown,
   which is now one of the loudest things on a play screen, was the one
   component nobody could review. Exactly the rot fixture 06's comment warns
   about.

   ui.js pins Date.now() to FX_NOW while a fixture is booting, so `at` minus
   "now" is exact arithmetic and the PNG is reproducible. Fixture-only: nothing
   touches the clock in real play. */
export const FX_NOW = 1774400000000;
const fxDeadline = (phase, totalMs, leftMs) =>
  ({ at: FX_NOW + leftMs, phase, round: 1, totalMs });

// A full vote pool the way openVote() builds it: three bluffs + one GM decoy +
// the truth, shuffled by the engine with a FIXED rng so letters (and therefore
// the gallery + PNGs) are deterministic. Returns options with .letter attached.
function fxPool(gm) {
  const bluffs = {};
  fxNames.map((_, i) => i).filter((i) => i !== gm)
    .forEach((i, k) => { bluffs[i] = MINI_FAKES.nb[k]; });
  const built = buildOptions({
    truth: fxCard.truth,
    bluffs,
    decoys: [MINI_FAKES.nb[4]],
    gm,
    rng: () => 0.5,
  });
  return {
    options: built.options.map((o) => ({ ...o, letter: o.id.toUpperCase() })),
    doubles: built.doubles,
    bluffs,
  };
}
const fxOptIdBy = (options, pred) => options.find(pred).id;
const fxTruthId = (options) => fxOptIdBy(options, (o) => o.kind === "truth");
const fxBluffIdOf = (options, author) =>
  fxOptIdBy(options, (o) => o.kind === "bluff" && o.authors.includes(author));

// One entry per numbered screen. `make()` returns { u: <partial over freshUi()>,
// g: <game state or null> }. Numbers are the permanent registry contract.
export const FIXTURES = [
  { id: "01", screen: "HOME", name: "Hjem",
    make: () => ({ u: {}, g: null }) },

  { id: "02", screen: "LANG", name: "Språkvalg",
    make: () => ({ u: {}, g: null }) },

  { id: "03", screen: "MODE", name: "Spillmodus",
    make: () => ({ u: {}, g: null }) },

  { id: "04", screen: "PLAYERS", name: "Spillere",
    make: () => ({ u: { mode: "hotseat", names: fxNames.slice(0, 3) }, g: null }) },

  { id: "05", screen: "PARTYSETUP", name: "Party-oppsett",
    make: () => ({ u: { mode: "party", uname: "Åse", botCount: 3 }, g: null }) },

  { id: "06", screen: "SETUP", name: "Spilloppsett",
    // Party rather than hotseat, so the registry actually shows the phase-timer
    // controls (PRD §5.2a) — they only exist in the modes that use them, and a
    // screen nobody can review is a screen that rots.
    make: () => ({ u: { mode: "party", names: fxNames.slice() }, g: null }) },

  { id: "07", screen: "GM_INTRO", name: "Ny spillmester",
    make: () => ({ u: { mode: "hotseat" }, g: fxMakeG() }) },

  { id: "08", screen: "GM_DASH", name: "Spillmester-pulten",
    // Mixed chip states: two lies in, Jonas still composing; one decoy drafted.
    make: () => ({
      u: { mode: "hotseat" },
      g: fxMakeG({
        bluffs: { 1: MINI_FAKES.nb[0], 2: MINI_FAKES.nb[1] },
        decoys: [MINI_FAKES.nb[4], ""],
      }),
    }) },

  { id: "09", screen: "BLUFF", name: "Dikt en løgn",
    // The one screen posed WITH a running deadline, because writing a lie
    // against the clock is the moment the countdown exists for. Party mode so
    // timers are on at all, and 8 s left: inside the 15 s closing window and
    // past the 10 s warn threshold, so the bar shows depleted + warn + the
    // thicker profile in a single still.
    make: () => ({
      u: { mode: "party", cur: 1 },
      g: fxMakeG({ timers: fxTimers(true), deadline: fxDeadline("bluff", 60000, 8000) }),
    }) },

  { id: "10", screen: "WAIT", name: "Venterommet",
    // Party view: Markus is GM; Åse + Jonas delivered, Ingrid still thinking.
    make: () => ({
      u: { mode: "party" },
      g: fxMakeG({ gm: 1, bluffs: { 0: MINI_FAKES.nb[0], 3: MINI_FAKES.nb[2] } }),
    }) },

  { id: "11", screen: "VOTE", name: "Avstemning",
    make: () => {
      const pool = fxPool(1);
      return {
        u: { mode: "party" },
        g: fxMakeG({ gm: 1, bluffs: pool.bluffs, options: pool.options, doubles: pool.doubles }),
      };
    } },

  { id: "12", screen: "VOTEWAIT", name: "Stemmene tikker inn",
    // 2 of 3 votes in: Åse found the truth, Ingrid fell for Åse's lie.
    make: () => {
      const pool = fxPool(1);
      return {
        u: { mode: "party" },
        g: fxMakeG({
          gm: 1, bluffs: pool.bluffs, options: pool.options, doubles: pool.doubles,
          votes: { 0: fxTruthId(pool.options), 2: fxBluffIdOf(pool.options, 0) },
        }),
      };
    } },

  { id: "13", screen: "REVEAL", name: "Avsløringen",
    // Mid-ceremony (two lies unmasked, truth still hidden): noses visibly grown.
    make: () => {
      const pool = fxPool(0);
      return {
        u: { mode: "hotseat" },
        g: fxMakeG({
          // revealIdx moved U → G: the whole room watches the same beat, so it
          // has to travel with the game state (PRD §10 synced spectacle).
          phase: "reveal", revealIdx: 2,
          bluffs: pool.bluffs, options: pool.options, doubles: pool.doubles,
          votes: {
            1: fxTruthId(pool.options),
            2: fxBluffIdOf(pool.options, 3),
            3: fxBluffIdOf(pool.options, 1),
          },
        }),
      };
    } },

  { id: "14", screen: "BOARD", name: "Brettet",
    // Posed composite: delta badges visible AND "Neste runde" armed in one frame
    // (live play shows them sequentially — the pose packs more reference info).
    make: () => ({
      u: { mode: "hotseat" },
      g: fxMakeG({ deltas: [0, 3, 2, 0], awaitingNext: true }),
    }) },

  { id: "15", screen: "OMKAMP", name: "Omkamp",
    make: () => {
      const g = fxMakeG({
        inOmkamp: true, omkampParticipants: [1, 2], preOmkampScores: [9, 16, 16, 3],
      });
      [9, 16, 16, 3].forEach((s, i) => { g.players[i].score = s; });
      return { u: { mode: "hotseat" }, g };
    } },

  { id: "16", screen: "WINNER", name: "Vinner",
    // celebrated:true keeps the frame silent + static (no fanfare, no confetti):
    // 18 gallery iframes must not each construct an AudioContext.
    make: () => {
      const g = fxMakeG({ celebrated: true });
      g.winnersIdx = [1]; g.shared = false;
      [9, 16, 12, 3].forEach((s, i) => { g.players[i].score = s; });
      return { u: { mode: "hotseat" }, g };
    } },

  { id: "17", screen: "RULES", name: "Slik spiller du",
    make: () => ({ u: { rulesReturn: "HOME" }, g: null }) },

  { id: "18", screen: "ABOUT", name: "Om",
    make: () => ({ u: { rulesReturn: "HOME" }, g: null }) },

  // 19+ are the numbers added by the v1.1 work (PRD §2.1). PROFILE renders from
  // the live career profile in ui.js rather than from `u`, because a career
  // outlives any single game — under snap-screens that is always a fresh 1000.
  // Posed with a career (fxProfile, never saved), so the track record, the form line
  // and the roster are reviewable rather than a fresh 1000 with nothing under it.
  { id: "19", screen: "PROFILE", name: "Profilen din",
    make: () => ({ u: { rulesReturn: "HOME", fxProfile: fxCareer() }, g: null }) },

  // The lobby screens read NET.peers, which fixtures.js cannot import (net.js
  // owns a live Peer). Tools/snap-screens.mjs therefore poses them via the
  // fixture roster below, which ui.js prefers over NET when present — a posed
  // screen must never need a network to be reviewable.
  { id: "20", screen: "HOST_LOBBY", name: "Vertens lobby",
    make: () => ({ u: { mode: "party", botCount: 1, fxRoster: fxLobby(3), fxRoom: "GKM47P" }, g: null }) },

  { id: "21", screen: "JOIN", name: "Bli med",
    make: () => ({ u: { joinCode: "GKM47P", uname: "Ingrid" }, g: null }) },

  { id: "22", screen: "LOBBY_WAIT", name: "Venter på verten",
    make: () => ({ u: { mode: "party", fxRoster: fxLobby(4), fxRoom: "GKM47P" }, g: null }) },

  { id: "23", screen: "CONNLOST", name: "Mistet kontakten",
    // Mid-countdown rather than at 0: the state a player actually sees.
    make: () => ({ u: { fxRoom: "GKM47P", lostAt: 0, fxLostLeft: 18 }, g: null }) },

  // Appended as 24 rather than slotted in front of 20 where it belongs in the
  // flow: screen numbers are permanent handles ("endre 07"), so renumbering to
  // keep them in running order would silently invalidate every existing
  // reference in TEAM.md, SCREENS.md, commit messages and people's memory.
  // Posed with a name already typed, because the empty state is just two
  // disabled buttons and reviewing that tells you nothing.
  { id: "24", screen: "FRIENDS", name: "Spill med venner",
    make: () => ({ u: { uname: "Ingrid", joinCode: "" }, g: null }) },

  // Renders from AUTH_CONFIG.PROVIDERS, so both buttons are posed here even
  // though the gate itself stays inert until AUTH-SETUP.md is done. Reviewing a
  // screen nobody can currently reach is exactly what the gallery is for.
  { id: "25", screen: "SIGNIN", name: "Logg inn",
    make: () => ({ u: {}, g: null }) },

  // 26: your own look, reached from the profile. Posed mid-edit (a new hairstyle not
  // saved yet), so the Save button is live, on the "Lur" expression.
  { id: "26", screen: "AVATAR", name: "Utseendet ditt",
    make: () => ({ u: { rulesReturn: "HOME", fxProfile: fxCareer(), avDraft: { s: 1, h: 9, c: 7, b: 0, g: 1 }, avFace: "lur" }, g: null }) },
];

// A career with something on it: 31 games, most of them rated, a roster from one-phone
// nights. Dates are fixed so the posed screen never changes from run to run.
function fxCareer() {
  const rows = [[2, 5, 11, "net", 9], [1, 4, 15, "net", 14], [3, 4, 9, "bot"], [1, 6, 16, "net", 11], [4, 5, 7, "net", -12],
    [2, 4, 12, "bord"], [1, 5, 15, "net", 10], [2, 3, 13, "net", 4], [1, 4, 16, "bot"], [2, 5, 14, "net", 6]];
  const history = rows.map(([p, k, pts, m, d], i) => ({
    t: `2026-11-${String(10 + i * 2).padStart(2, "0")}`, k, p, pts, f: 2 + (i % 4), s: 3 + (i % 3), n: 6, m, w: p === 1,
    ...(d === undefined ? {} : { d, r: 1100 + i * 9 }),
  }));
  return {
    name: "Åse", av: "s1h6c7b0g1", rating: 1186, games: 23, wins: 7, played: 31, won: 9, backing: 41,
    seen: 52, rounds: 88, best: 1214, history,
    roster: {
      jonas: { name: "Jonas", av: "s5h9c0b1g0", rating: 1072, games: 6, played: 6, won: 2, backing: 9, seen: 14, rounds: 30, best: 1080, history: [], at: 3 },
      ingrid: { name: "Ingrid", av: null, rating: 1018, games: 6, played: 6, won: 1, backing: 5, seen: 11, rounds: 30, best: 1031, history: [], at: 2 },
      markus: { name: "Markus", av: null, rating: 930, games: 5, played: 5, won: 0, backing: 3, seen: 6, rounds: 25, best: 1000, history: [], at: 1 },
    },
  };
}

// A posed lobby roster. Åse hosts; the last seat is deliberately disconnected so
// the "borte" state is reviewable rather than theoretical.
function fxLobby(n) {
  return fxNames.slice(0, n).map((name, i) => ({
    pid: `fx:${i}`, name, rating: [1240, 1005, 980, 1512][i] ?? 1000,
    games: [42, 8, 3, 77][i] ?? 0, nose: 0, connected: i !== n - 1,
    av: ["s1h6c7b0g1", null, null, "s5h9c0b1g0"][i] ?? null,
    card: { ry: [1150, 812, 650, 1430][i] ?? 650, rated: [42, 8, 3, 77][i] ?? 0, played: [48, 9, 3, 80][i] ?? 0,
      won: [14, 2, 0, 31][i] ?? 0, form: [[80, 100, 50, 75, 100], [25, 50], [0], [100, 100, 67, 100, 75]][i] ?? [], fooled: [61, 7, 1, 120][i] ?? 0,
      seenPct: [58, 40, null, 66][i] ?? null, podiumPct: [71, 44, null, 88][i] ?? null },
  }));
}

// Resolve a fixture id ("07") to boot-ready state, or null for unknown/absent ids.
export function getFixture(id) {
  const def = FIXTURES.find((f) => f.id === id);
  if (!def) return null;
  const made = def.make();
  return { u: Object.assign(freshUi(), { screen: def.screen }, made.u), g: made.g };
}
