// ui.js — screen flow for the Lab. Lane B owns this file.
// Renders state; NEVER computes rules. Every scoring/option/win decision comes
// from engine.js (Lane A). Bot behavior comes from bots.js. Sounds from audio.js.
// Port of the frozen demo's flow + the PRD §5.4 omkamp the demo left out.

import {
  buildOptions, scoreRound, winCheck, omkampResolve, visibleOptionsFor, isValidBluff,
  bluffersExpected, votersExpected, readyToOpenVote,
} from "./engine.js";
import { TUNING, botNamesFor, botPick, bluffOffsets, voteOffsets } from "./bots.js";
import { pickFakes, safePool } from "./fakepool.js";
import { play, setMuted, isMuted, audioUnlock } from "./audio.js";
import { haptic, hapticsBindMute, hapticsCancel, wakeOn, wakeOff } from "./haptics.js";
import { THEMES, nextTheme } from "./themes.js";
import { LK_DEFAULT, LK_STYLES, lkValid, lkAttrs, lkFromAttrs, lkLabelKey, lkRoom } from "./looks.js";
import { STR, AVA, MINI_DECK, MINI_FAKES, esc, rnd, later, clearTimers, freshUi, newPid } from "./state.js";
import {
  TIMERS, defaultTimers, clockDeadline, clockArm, clockClear, clockLeft, clockSeconds,
  clockLevel, clockFraction, clockSkew, clockPulseHz,
} from "./clock.js";
import {
  RATING, ratingDeltas, ratingApply, ratingLoad, ratingSave, ratingReset,
  ratingBackingCap, ratingTier, ratingRy, ratingStats, ratingCard, ratingCardClean, ratingEntry,
  ratingRecord, ratingRosterSettle, ratingRosterKey, ratingPlaces,
} from "./rating.js";
import {
  AUTH, AUTH_CONFIG, authRequired, authConfigured, authBoot, authSignIn, authSignOut, authLoopback,
} from "./auth.js";
import {
  NET, NET_CONFIG, netLoopback, netHost, netJoin, netOpen, netReclaimDelay, netProject, netShareLink,
  netRoomFromUrl, netTally, netVotesIn, netBroadcastState, netBroadcastLobby, netJoinOpen,
  netSeatKind, netStartScore,
} from "./net.js";
import {
  preloadCelebrations, playCelebration, mountLottie, clearCelebrations, reduceMotion, LANDMARK_FOR,
} from "./lottie.js";
import { getFixture, FX_NOW } from "./fixtures.js";
import { mountUrne } from "./hairline.js";
import { TS_FACES, tsAvatar, tsSketch, tsTable } from "./table-scene.js";
import { t3Ready, t3Bust, t3Portrait, t3Table, t3Write, t3HasBoard, t3Board, t3TallyLayout, t3TallySvg } from "./table3d.js";
import {
  AV_HAIR, AV_BEARD, AV_GLASSES, AV_SKINS, AV_HAIRCOLS, AV_DYED, avPreset, avParse, avStr, avLook, avPalette,
  avSetup, avSrc, avWarm, avMatchPhoto, AV_FACES,
} from "./avatar.js";
import {
  mkIcon, mkLogo, mkShield, mkSeal, mkRoundel, mkKryss, mkGavel, mkLink, mkCrown, mkCheck, mkSeatOf,
} from "./marks.js";
// Declared up here: a fixture renders while the module is still loading (see render() below).
const T3_BASE = "media/table3d";

/* ---------- state ---------- */
let U = freshUi();       // screen flow (Lane B)
let G = null;            // game data — mutated ONLY with engine.js results
let CONTENT = { deck: null, fakes: null }; // fetched real content, if served over http
let PROFILE = null;      // this device's career (rating.js); loaded once at boot
let lastScreen = null;   // gate the entrance animation to REAL screen changes (not surgical re-renders)

const t = (k, ...a) => { const v = STR[U.lang][k]; return typeof v === "function" ? v(...a) : v; };

// Seats stay the wire format — G.bluffs, G.votes, deltas and the engine's
// Array(playerCount) returns are all seat-keyed, and every vector assumes it.
// `pid` rides along as an ATTRIBUTE of a seat, so online can say "which seat am
// I?" without re-keying the rules. No stored map: n <= 8 and a second source of
// truth would be one more thing to keep in sync.
const seatOfPid = (pid) => (G ? G.players.findIndex((p) => p.pid === pid) : -1);
// Hotseat and practice put this device in seat 0, so this returns 0 and every
// call site below behaves exactly as it did before pids existed.
const mySeat = () => { const i = seatOfPid(U.myPid); return i === -1 ? 0 : i; };
/* Online-only: am I connected but NOT holding a chair? (waiting in
   G.pendingSeats for the next round).

   This has to be its own predicate rather than `mySeat() < 0`, because mySeat()
   deliberately floors -1 to 0 for hotseat — where "no pid" means "this device is
   whoever's turn it is", and forty call sites rely on that. Online the same
   fallback would quietly hand a chairless watcher SEAT 0's screen, up to and
   including GM_DASH. The host still redacts (netProject floors seat < 0 to
   not-the-GM, so no truth is on the wire) but the watcher would be looking at
   another player's controls. Ask the raw lookup instead. */
const seatless = () => online() && !isHost() && seatOfPid(U.myPid) < 0;
const userIsGm = () => !seatless() && G.gm === mySeat();
// My pawn colour, safe for a watcher who has no pawn yet.
const myColor = () => (seatless() ? "var(--color-text-secondary)" : G.players[mySeat()].color);
const isBot = (i) => G?.players[i]?.kind === "bot";
const order = () => G.players.map((_, i) => i).filter((i) => i !== G.gm && !G.players[i].dropped);
// Both now come from engine.js so the timeout rule exists in exactly one place —
// the same predicates the reducer and the vectors use (LANES.md contract 1).
// G already carries every field they destructure.
const voteOrder = () => votersExpected(G);
const bluffOrder = () => bluffersExpected(G);
// Only the authority advances the game and fires a deadline. Local play is its
// own host, so this is true everywhere except on a joined client.
const isHost = () => NET.isHost;
const online = () => NET.kind !== "loopback";

/* Does every player have their OWN screen?
   True for practice-vs-bots and for EVERY online room. False only for one
   phone, where the device is physically handed round the table — the one mode
   with a handover screen, a "send telefonen videre" button, and a per-seat
   U.cur that walks.

   This used to be `U.mode === "party"`, which made a mode STRING the source of
   truth for a question about the transport. Four separate net paths had to
   remember to assign `U.mode = "party"` to compensate ("same screens as
   practice; the seats differ"), and the open room forgot — so its host was
   shown the pass-the-phone flow in a game where every player is on a different
   device. Deriving it from online() instead means a new online entry point
   cannot make that mistake: there is nothing left to remember. */
const ownScreen = () => U.mode === "party" || online();

/* The identity token. Monochrome took hue away from player identity, so the
   INITIAL does the work the colour used to: eight greys at 18 px are a guessing
   game, one letter is not. The value is now reinforcement, not the signal —
   which is what DESIGN.md §9 asked for all along ("never colour alone"), simply
   forced into the open by removing the colour.

   Falls back to a dot when a name is missing, rather than rendering an empty
   circle that looks like a bug. */
/* Inline drawn marks. DESIGN.md §2 allows functional emoji, but 👑 and 👃 are
   FULL COLOUR — in a monochrome app they were the loudest pixels on the board,
   and they were reporting real values (who is GM, how many votes a lie caught).
   These are the same two shapes as the CSS masks in base.css, inlined where a
   mask cannot reach (inside a text run). The rosette reports oppslutning: one
   notch per delegate who backed your version. */
const markRosette = (h = 11) =>
  `<svg viewBox="0 0 100 100" height="${h}" width="${h}" fill="currentColor" aria-hidden="true" style="vertical-align:-1px"><path d="M40 60 L26 96 L37 91 L45 99 L53 63 Z M60 60 L74 96 L63 91 L55 99 L47 63 Z"/><path d="M50 12A7.25 7.25 0 0 1 64 15.8A7.25 7.25 0 0 1 74.2 26A7.25 7.25 0 0 1 78 40A7.25 7.25 0 0 1 74.2 54A7.25 7.25 0 0 1 64 64.2A7.25 7.25 0 0 1 50 68A7.25 7.25 0 0 1 36 64.2A7.25 7.25 0 0 1 25.8 54A7.25 7.25 0 0 1 22 40A7.25 7.25 0 0 1 25.8 26A7.25 7.25 0 0 1 36 15.8A7.25 7.25 0 0 1 50 12Z M50 29.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Z"/></svg>`;
const markCrown = (h = 11) =>
  `<svg viewBox="0 0 24 18" height="${h}" width="${(h * 1.33).toFixed(0)}" fill="currentColor" aria-hidden="true" style="vertical-align:-1px"><path d="M2 15.5 0.6 4.2c-.1-.9 1-1.5 1.7-.9L7 7 10.9.9c.5-.8 1.7-.8 2.2 0L17 7l4.7-3.7c.7-.6 1.8 0 1.7.9L22 15.5a1 1 0 0 1-1 .9H3a1 1 0 0 1-1-.9Z"/></svg>`;

/* ---------- skin (opt-in Protokoll — .design/remake-01/spec.md §Switch) ----------
   A device preference, so it rides in PROFILE next to `muted` (still one
   localStorage key). Applied as <html data-skin="protokoll">; the classic skin
   is the ABSENCE of the attribute, so a classic render touches nothing new.
   Every Protokoll branch below is `skinOn() ? … : <the classic markup, verbatim>`.
   The looks (looks.js, .design/looks/spec.md) ride on Protokoll: they add
   data-look and leave data-skin="protokoll", so skinOn() stays true for them. */
const SKINS = LK_STYLES;
const skinOn = () => document.documentElement.dataset.skin === "protokoll";
const skinCur = () => lkFromAttrs(document.documentElement.dataset.skin, document.documentElement.dataset.look);
function skinSet(name, { persist = true } = {}) {
  const s = lkValid(name);
  const { skin, look } = lkAttrs(s);
  const el = document.documentElement;
  if (skin) el.dataset.skin = skin; else delete el.dataset.skin;
  if (look) el.dataset.look = look; else delete el.dataset.look;
  if (persist && PROFILE) { PROFILE = { ...PROFILE, skin: s }; profileSave(); }
}
// The room the 3D table and board sit in: a look's own light when it has one.
const t3Room = () => lkRoom(skinCur(), T3_BASE);
// GM marker vs winner marker. Classic draws the crown for both; Protokoll gives
// the chair its gavel and keeps the crown for the winner (spec §Marks).
const markGm = (h = 11) => (skinOn() ? mkGavel(h + 5, "pk-mark") : markCrown(h));
const markWin = (h = 11) => (skinOn() ? mkCrown(h + 5, "pk-mark") : markCrown(h));
const markBacking = (h = 11) => (skinOn() ? mkIcon("slip", h + 5, "pk-mark") : markRosette(h));
const tick = () => (skinOn() ? mkCheck(16, "pk-tick") : "✓");

const dot = (color, name = "", cls = "") => {
  // Protokoll: the heraldic shield (tincture + partition + initial). The seat is
  // read back from the AVA colour, so every call site keeps its signature.
  if (skinOn()) return `<span class="dot pk-tok${cls ? " " + cls : ""}">${mkShield({ seat: mkSeatOf(color), name })}</span>`;
  const ch = String(name).trim().charAt(0).toUpperCase();
  return `<span class="dot${cls ? " " + cls : ""}" style="background:${color}">${ch ? esc(ch) : ""}</span>`;
};
const app = document.getElementById("app");

// The mark. Literal hexes, not tokens: this is the brand asset, it must render
// identically on every theme and in the standalone file:// bundle, and it is the
// one drawing the whole app copies. The avatar in components.css is the SAME
// face at 34–68 px (bevelled token · flat brows · dot eyes · smirk · capsule
// Nose) — change one, change both. The hard offset shadow is drawn in-SVG rather
// than via a CSS filter so the mark carries it everywhere it appears.
/* The mark: a ROSETTE — the campaign badge you pin on when the room backs you.

   IT REPLACED A RAT, which replaced a monk. The rat was retired because "a rat"
   is a snitch in both languages, and this game rewards persuasion rather than
   detection: you win by reading the room, not by sniffing out a liar.

   TWELVE SEMICIRCULAR BULGES ON A BASE CIRCLE, generated rather than hand-drawn,
   so the pleats are exactly even — an uneven scallop reads as a wobble at large
   sizes and as dirt at small ones. Three versions were rendered at 84/40/22 px on
   both the light page and the dark card before this one was chosen: a solid
   centre reads as a cloud, a plain disc with a ring reads as a bullseye, and only
   the knocked-out centre still says "rosette" at badge size.

   THE TAILS ARE THE IDENTITY, the same job the rat's tail did. A circle alone is
   nothing; a circle with two ribbons is unmistakable. Three tail treatments were
   compared: short ones disappear under the disc at 22 px and thin ones go
   spindly, so these are wide, and they carry a swallowtail notch that survives
   down to badge size.

   THE CENTRE IS A KNOCKED-OUT HOLE, not a second shape in the background colour,
   so one drawing is correct on any plane — the same lesson the previous mark's
   masked eye taught. currentColor throughout, and no extrusion: the last mark was
   wrecked by offset copies filling the gaps between its own limbs. A rosette has
   no limbs, but the rule stands. */
const LOGO = (sz = 26) => {
  if (skinOn()) return mkLogo(Math.round(sz * 1.1), "logo");   // the kommunevåpen (marks.js)
  const tails = '<path d="M40 60 L26 96 L37 91 L45 99 L53 63 Z M60 60 L74 96 L63 91 L55 99 L47 63 Z"/>';
  const disc = '<path d="M50 12A7.25 7.25 0 0 1 64 15.8A7.25 7.25 0 0 1 74.2 26A7.25 7.25 0 0 1 78 40'
    + 'A7.25 7.25 0 0 1 74.2 54A7.25 7.25 0 0 1 64 64.2A7.25 7.25 0 0 1 50 68A7.25 7.25 0 0 1 36 64.2'
    + 'A7.25 7.25 0 0 1 25.8 54A7.25 7.25 0 0 1 22 40A7.25 7.25 0 0 1 25.8 26A7.25 7.25 0 0 1 36 15.8'
    + 'A7.25 7.25 0 0 1 50 12Z M50 29.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Z"/>';
  return '<svg class="logo" width="' + sz + '" height="' + sz + '" viewBox="0 0 100 100"'
    + ' fill="currentColor" role="img" aria-hidden="true">' + tails + disc + '</svg>';
};

// Every avatar in the app, from the 34 px author chip to the 68 px mascot. Six
// call sites used to hand-roll this markup with per-site pixel geometry, and two
// had already drifted (no mouth at all) — so the geometry now lives in exactly
// one place: components.css scales all of it off --fs. `notch` is the vote count
// the Nose is bragging about; the width formula is CSS's, not ours.
const badge = ({ color, size = 34, notch = 0, tone = "", grow = false, bob = false, name = "" }) =>
  skinOn() ? pkBadge({ color, size, notch, tone, name }) : `<span class="badge ${tone === "gold" ? "top " : ""}${bob ? "bob" : ""}" style="--fs:${size}px;--notch:${notch};--pc:${color}">
     <i class="sash ${tone === "gm" ? "gm" : ""}${grow ? " grow" : ""}"></i><i class="rose"></i>
   </span>`;

// Protokoll's avatar: the shield token at size, the chair's gavel pinned on, and
// oppslutning as a counted slip rather than a growing sash.
function pkBadge({ color, size, notch, tone, name }) {
  return `<span class="pk-badge${tone === "gm" ? " gm" : ""}${tone === "gold" ? " top" : ""}" style="--fs:${size}px">`
    + mkShield({ seat: mkSeatOf(color), name, size })
    + (tone === "gm" ? `<span class="pk-badge-gm">${mkGavel(Math.max(14, Math.round(size * .34)))}</span>` : "")
    + (notch ? `<span class="pk-badge-n">${mkIcon("slip", 13)}${notch}</span>` : "")
    + `</span>`;
}

/* The holder band (spec §Components, donated from alt-b): on a screen where one
   person must act on a passed phone, a full-width band in that player's tincture
   and partition says whose turn it is before anyone reads a word. gullLys when
   the screen is your own device and it is you. */
function holderBand(seat, line, eyebrow = "") {
  const p = G.players[seat];
  const me = ownScreen() && !seatless() && seat === mySeat();
  return `<div class="pk-band${me ? " me" : ""}" style="--tc:${p.color}" role="status">
     <span class="pk-band-tok">${mkShield({ seat: mkSeatOf(p.color), name: p.name, size: 44 })}</span>
     <span class="pk-band-txt">${eyebrow ? `<small>${eyebrow}</small>` : ""}<b>${line}</b></span></div>`;
}

// The valgurne Hairline figure (spec §Hairline), one live instance at a time:
// every render replaces the DOM, so the previous one is destroyed first.
let pkUrne = null;
function pkUrneStop() { try { pkUrne?.destroy(); } catch { /* already gone */ } pkUrne = null; }
function pkUrneMount(el, value, ground) {
  pkUrneStop();
  if (!el || !globalThis.HL) return;            // no kernel: the CSS still life stays
  try {
    pkUrne = mountUrne(el, { value: Math.max(0, Math.min(8, value)), ground,
      reducedMotion: reduceMotion(), label: (n) => t("urneSlips", n) });
  } catch { pkUrne = null; }
}

/* Opptelling (spec §Motion): a tally counts up as tabular numerals while its bar
   grows by scaleX. Only a count that CHANGED animates, from where it was, so a
   re-render on the next vote does not replay the whole table; zeros land
   together with no count. Keyed per round + option. */
const pkTallyPrev = new Map();
// "1 stemme" / "2 stemmer", or on a struck bluff "lurte 2" — zero always reads as votes.
const pkCount = (fmt, n) => (fmt === "fooled" && n > 0 ? t("fooled", n) : t("votes", n));
function pkTally(key, n, max, order, { fmt = "votes", extra = "" } = {}) {
  const prev = pkTallyPrev.get(key) ?? 0;
  pkTallyPrev.set(key, n);
  if (pkTallyPrev.size > 400) pkTallyPrev.clear();
  const m = Math.max(1, max);
  const run = n !== prev && n > 0;
  return `<div class="pk-tally${run ? " run" : ""}" style="--from:${(prev / m).toFixed(3)};--to:${(n / m).toFixed(3)};--i:${order}">
     <span class="pk-bar"><i></i></span>
     <span class="pk-num" data-fmt="${fmt}"${run ? ` data-from="${prev}" data-to="${n}"` : ""}>${pkCount(fmt, n)}</span>${extra}</div>`;
}
// The numerals. Text, not layout, so a rAF tween is cheap; Reduced Motion skips
// straight to the final value (it is already in the markup).
function pkRunCounts() {
  if (reduceMotion()) return;
  const dur = msToken("--pk-motion-opptelling-duration", 620);
  const gap = msToken("--pk-motion-opptelling-stagger", 110);
  app.querySelectorAll(".pk-num[data-to]").forEach((el) => {
    const from = Number(el.dataset.from), to = Number(el.dataset.to);
    const k = Number(el.parentElement?.style.getPropertyValue("--i")) || 0;
    const t0 = performance.now() + k * gap;
    const fmt = el.dataset.fmt;
    el.textContent = pkCount(fmt, from);
    const step = (now) => {
      if (!el.isConnected) return;
      const f = Math.min(1, Math.max(0, (now - t0) / dur));
      const e = 1 - Math.pow(1 - f, 3);
      el.textContent = pkCount(fmt, Math.round(from + (to - from) * e));
      if (f < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/* ---------- content loading (inlined bundle → http real decks → embedded mini) ---------- */
async function loadContent(lang) {
  // Standalone single-file build inlines the full decks on window.__ORD__.
  const bundle = window.__ORD__;
  if (bundle?.decks?.[lang]) {
    CONTENT.deck = bundle.decks[lang];
    CONTENT.fakes = bundle.fakes?.[lang] ?? MINI_FAKES[lang];
    return;
  }
  const suffix = lang === "nb" ? "nb" : "en";
  try {
    const [deckRes, fakesRes] = await Promise.all([
      fetch(`/Resources/deck_${suffix}.json`),
      fetch(`/Resources/fakes_${suffix}.json`),
    ]);
    if (deckRes.ok) {
      const deck = await deckRes.json();
      CONTENT.deck = deck.cards.map((c) => ({ prompt: c.prompt, truth: c.truth }));
    }
    if (fakesRes.ok) {
      const fakes = await fakesRes.json();
      CONTENT.fakes = fakes.fakes.map((f) => f.text);
    }
  } catch { /* file:// or missing files → fall back below */ }
  if (!CONTENT.deck) CONTENT.deck = MINI_DECK[lang];
  if (!CONTENT.fakes) CONTENT.fakes = MINI_FAKES[lang];
}

/* ---------- phase clock (PRD §5.2a) ----------
   Every phase change goes through resetTimers(), which kills the bot schedule
   AND the countdown together. The countdown then re-arms itself for the phase
   it just entered, if timers are on at all. */

// Every phase change goes through here, so the siren dies here too. It has to:
// the element lives on document.body (shell() replaces app.innerHTML and would
// otherwise leave it stranded), and ckPaint — the only thing that turns it off —
// stops running the moment the clock is cleared. Without this line a phase that
// ends inside the last five seconds leaves the screen wailing into the next one.
const resetTimers = () => { clearTimers(); clockClear(); sirenClear(); };
const timersOn = () => Boolean(G?.timers?.on);

// The countdown's markup. Rendered inside a normal screen render; from then on
// only ckPaint() touches it (see below).
function clockHtml(labelKey) {
  if (!timersOn() || !G.deadline) return "";
  const left = clockLeft(G.deadline);
  const level = clockLevel(left);
  return `<div class="clockwrap">
    <div class="clockhead">
      <span class="clocklabel">${t(labelKey)}</span>
      <span class="clocknum ${level}"><span id="clocknum">${clockSeconds(left)}</span><span class="clockunit"> ${t("secShort")}</span></span>
    </div>
    <div class="clockbar ${level}" id="clockbar" role="timer" aria-live="off"
         style="--p:${clockFraction(G.deadline)}"><span class="clockfill"></span></div>
    <span class="sr-live" id="clocksr" aria-live="assertive"></span>
  </div>`;
}

// THE surgical repaint. Writes one custom property, one text node and two
// classes — and NEVER calls render(), because shell() replaces app.innerHTML
// wholesale and would destroy the bluff textarea and the GM's half-typed
// decoys once a second. Same discipline as refreshGmAction()/botTickUI().
let ckSaid = null;
/* The last-five-seconds siren, ported from Ordkrig.

   GATED ON INACTION, NEVER ON THE CLOCK ALONE. This is principle 2 of the
   game-feel skill in its sharpest form: the effect claims "time is nearly up AND
   you have not acted". Fire it at someone who already submitted and it is
   telling them a lie about their own state, which is worse than not firing at
   all. The screen a player is on IS that fact — BLUFF/VOTE means they still owe
   an answer, WAIT/VOTEWAIT means they don't — so no extra bookkeeping, and a
   timed-out or late-joining spectator is excluded for free because they are
   already parked on a waiting screen.

   Surgical, like the rest of ckPaint: toggles one class on one fixed element and
   NEVER calls render(). This fires while someone is mid-sentence writing a lie
   (principle 3, defend the real-time moments) — a re-render here would eat the
   textarea, which is the whole reason ckPaint exists.

   The sound and the haptic are edge-triggered on ENTERING urgency, once. The
   pulse that follows is a state, not a beat. */
const ACTING_SCREENS = ["BLUFF", "VOTE", "GM_DASH"];
let sirenOn = false;
let sirenHz = 0;

/* The rate, written every tick while the pulse is running. One custom property
   on one fixed element — the same surgical discipline as the rest of ckPaint,
   and cheap enough to do at 1 Hz without thinking about it. CSS turns it into a
   period; no JS animation loop exists or should. */
function sirenRate(hz) {
  if (hz === sirenHz) return;
  sirenHz = hz;
  document.getElementById("siren")?.style.setProperty("--hz", hz);
}

function sirenSet(active, hz = 0) {
  if (active === sirenOn) { if (active) sirenRate(hz); return; }   // rate keeps climbing
  sirenOn = active;
  let el = document.getElementById("siren");
  if (!el && active) {
    el = document.createElement("div");
    el.id = "siren";
    // Mounted with the class already on. A CSS *animation* plays from its own
    // keyframes the first time style is computed, so the usual
    // append-then-rAF-then-add-class dance buys nothing here — that trick exists
    // for transitions, which need a previous computed value to interpolate from.
    // Dropping it removes a frame of dependency on rAF running at all.
    el.className = "siren on";
    el.setAttribute("aria-hidden", "true");       // the countdown already announces itself
    document.body.appendChild(el);
  } else if (el) {
    el.classList.toggle("on", active);
  }
  if (active) { sirenHz = -1; sirenRate(hz); play("closing"); haptic("closing"); }
  else sirenHz = 0;
}

function sirenClear() { sirenSet(false); document.getElementById("siren")?.remove(); }

let ckUrgent = false;

function ckPaint(leftMs, level) {
  // WHO gets the pulse, and it is the whole point of this line. The rate says
  // "time is nearly up"; the gate says "AND you still owe an answer". Fire it at
  // someone who already submitted and it is a claim about their state that is
  // simply false — worse than not firing at all (game-feel skill, principle 2).
  // The screen a player is on IS that fact, so a spectator, a timed-out player
  // and anyone on WAIT/VOTEWAIT are excluded for free.
  const owes = ACTING_SCREENS.includes(U.screen);
  const hz = clockPulseHz(leftMs);
  sirenSet(hz > 0 && owes, hz);

  // The second beat. Entering the closing window is one event (in sirenSet);
  // crossing into urgent is another, and a rising rate alone would slide past it
  // unmarked. Edge-triggered, so it lands once — the pulse either side of it is
  // a state, not a beat, and must never re-trigger sound or haptics per cycle.
  const nowUrgent = level === "urgent" && owes;
  if (nowUrgent && !ckUrgent) { play("urgent"); haptic("warning"); }
  ckUrgent = nowUrgent;

  const el = document.getElementById("clockbar");
  if (!el) return;
  el.style.setProperty("--p", clockFraction(G.deadline) ?? 0);
  el.classList.toggle("warn", level === "warn");
  el.classList.toggle("urgent", level === "urgent");
  const num = document.getElementById("clocknum");
  const secs = clockSeconds(leftMs);
  if (num) {
    num.textContent = secs;
    num.parentElement.classList.toggle("urgent", level === "urgent");
  }
  // A silent countdown strands VoiceOver users (DESIGN.md §9). Two announcements
  // per phase, not sixty: one warning, one at zero.
  const sr = document.getElementById("clocksr");
  if (sr && (secs === 10 || secs === 0) && ckSaid !== secs) {
    ckSaid = secs;
    sr.textContent = secs === 0 ? t("timeUp") : t("tenLeft");
  }
}

// Swap just the countdown block when a NEW deadline is armed while the screen
// stays put (all bluffs in → the GM grace takes over). A full render here would
// wipe the GM's half-typed decoys, which is exactly what we're avoiding.
function refreshClock(labelKey) {
  const wrap = document.querySelector(".clockwrap");
  const html = clockHtml(labelKey);
  if (!wrap) return;
  if (!html) { wrap.remove(); return; }
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  wrap.replaceWith(tmp.firstElementChild);
}

// Arm the clock for the phase we just entered. `onExpire` is passed ONLY when
// this device is the authority — clients get null and merely paint, which is
// what makes a double-advance impossible rather than a race.
function armClock(phase, ms, onExpire) {
  clockClear();
  ckSaid = null;
  ckUrgent = false;      // a new phase re-arms the escalation beat
  if (!timersOn()) { G.deadline = null; return; }
  G.deadline = clockDeadline(phase, ms, G.round);
  clockArm({ ...G.deadline, onTick: ckPaint, onExpire: isHost() ? onExpire : null });
}

// -- expiry handlers (host only) --

// Bluff window closed: whoever hasn't answered is skipped for THIS ROUND (D4),
// the GM's decoys settle as typed, and the vote opens. One deadline, both of
// the things the player was promised would happen at 0:00.
function onBluffDeadline() {
  if (U.screen === "REVEAL" || U.screen === "BOARD") return;
  const pending = bluffOrder().filter((i) => G.bluffs[i] === undefined);
  for (const i of pending) delete G.bluffs[i];
  G.timedOut.bluff = [...new Set([...G.timedOut.bluff, ...pending])];
  if (pending.length) play("error");
  autoOpenVote();
}

// Everyone answered early and the room is now only waiting on the GM to press
// the button. That wait gets its own, shorter grace.
function onDecoyDeadline() { autoOpenVote(); }

function autoOpenVote() {
  if (G.options) return;                       // already open — nothing to force
  resetTimers();
  G.gmDecoyDone = true;                        // whatever the GM typed stands (E8)
  play("cardShuffle"); play("voteOpen"); flashScreen();
  openVote();
  G.phase = "voting";
  U.screen = ownScreen() ? (userIsGm() ? "VOTEWAIT" : "VOTE") : "VOTE";
  armClock("voting", G.timers.voteMs, onVoteDeadline);
  render(); netPush();
  scheduleBotVotes();
}

// Vote window closed: a missing vote is simply absent, which scoreRound already
// handles — including flipping gmStole if the only truth-voter ran out of time.
function onVoteDeadline() {
  const pending = voteOrder().filter((i) => G.votes[i] === undefined);
  G.timedOut.vote = [...new Set([...G.timedOut.vote, ...pending])];
  if (pending.length) play("error");
  resetTimers();
  play("drumroll");
  later(() => { computeRound(); G.revealIdx = 0; U.screen = "REVEAL"; armRevealClock(); render(); netPush(); }, 600);
}

// The reveal paces itself if the GM stops tapping — the same courtesy a bot GM
// already extends, so this is only for a HUMAN GM. Re-armed per beat by
// doRevealStep, which arms before it renders (see the note there).
function armRevealClock() {
  const botPaced = ownScreen() && !userIsGm();
  if (botPaced || G.revealIdx >= revealSeq().length) { clockClear(); G.deadline = null; return; }
  armClock("reveal", G.timers.revealMs, doRevealStep);
}

// ORDERING RULE for every armClock caller: arm BEFORE render(). clockHtml reads
// G.deadline while building the markup, so arming afterwards paints a clock
// that isn't there yet — the countdown silently never appears.

const shuffled = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const takeFakeText = () => U.fakePool.pop() ?? "…";

/* ---------- shell ---------- */
const NO_THEME_BTN = ["HOME", "RULES", "ABOUT", "LANG", "MODE", "PLAYERS", "PARTYSETUP",
  "JOIN", "LOBBY_WAIT", "CONNLOST"];
const NO_HELP_BTN = [...NO_THEME_BTN, "SETUP"];
const CEREMONY_SCREENS = ["REVEAL", "BOARD", "WINNER"];

/* ---------- back navigation ----------
 * Deliberately NOT a history stack. 40+ sites assign U.screen directly, so
 * threading a stack through all of them is a refactor no gate would catch a miss
 * in. A parent map is plain data, read at render time, and needs zero changes to
 * those sites — the same shape U.rulesReturn already uses, generalised.
 *
 * Leaving a room is not just a screen change: the peer connection has to close,
 * or the host keeps a zombie seat and the room waits on someone who is gone.
 */
const IN_GAME = ["GM_INTRO", "GM_DASH", "BLUFF", "WAIT", "VOTE", "VOTEWAIT", "REVEAL", "BOARD", "OMKAMP"];

function backTarget() {
  const s = U.screen;
  if (s === "HOME") return null;                       // nowhere left to go
  if (s === "RULES" || s === "ABOUT" || s === "PROFILE") return { to: U.rulesReturn || "HOME" };
  if (s === "AVATAR") return { to: "PROFILE" };
  if (s === "LANG" || s === "MODE") return { to: "HOME" };
  if (s === "PARTYSETUP") return { to: U.partyFrom ?? "MODE" };
  if (s === "PLAYERS") return { to: "MODE" };
  if (s === "SETUP") return { to: online() ? "HOST_LOBBY" : (ownScreen() ? "PARTYSETUP" : "PLAYERS") };
  // Back out of a room and you land on the mode menu, not on the bots-setup
  // screen. That used to point at PARTYSETUP because party was the neighbouring
  // menu entry; now that it isn't on the menu, sending someone there would drop
  // them on a screen they never chose and cannot get to any other way.
  if (s === "JOIN") return { to: "MODE", leave: true };
  if (s === "HOST_LOBBY" || s === "LOBBY_WAIT") return { to: "MODE", leave: true };
  if (s === "CONNLOST") return { to: "HOME", leave: true };
  if (s === "WINNER") return { to: "HOME", leave: true };   // the game is over; nothing to confirm
  if (IN_GAME.includes(s)) return { to: "HOME", leave: true, confirm: true };
  return { to: "HOME" };
}

function goBack() {
  const b = backTarget();
  if (!b) return;
  if (b.confirm) { U.backConfirm = true; play("confirm"); render(); return; }
  backExit(b);
}

function backExit(b) {
  U.backConfirm = false;
  if (b.leave) {
    resetTimers();                 // a live deadline must not tick on into the menu
    hapticsCancel(); wakeOff();    // no pattern mid-flight, no lock held over the menu
    if (online()) NET.close?.();   // net.js close() restores loopback for us
    G = null;
  }
  play("back");
  U.screen = b.to;
  render();
}

// Confirm overlay for walking out mid-game. Un-numbered, like `hand()` — see the
// overlay table in Screens/SCREENS.md.
function confirmQuit() {
  const why = !online() ? t("quitBodyLocal") : isHost() ? t("quitBodyHost") : t("quitBodyOnline");
  const d = document.createElement("div");
  d.className = "handover"; d.id = "quitbox";
  d.innerHTML = `<h2>${t("quitTitle")}</h2><p class="sub" style="max-width:22rem">${why}</p>
    <button class="btn" id="qno" style="margin-top:22px;min-width:15rem">${t("quitNo")}</button>
    <button class="btn secondary" id="qyes" style="min-width:15rem">${t("quitYes")}</button>`;
  document.body.appendChild(d);
  const close = () => { d.remove(); U.backConfirm = false; };
  d.querySelector("#qno").onclick = () => { play("back"); close(); };
  d.querySelector("#qyes").onclick = () => { close(); backExit({ to: "HOME", leave: true }); };
}

/* The phone's own back gesture is the one people actually reach for, so keep one
 * spare history entry pushed and re-arm it after every pop: the gesture then
 * reaches goBack() instead of navigating off the game. At HOME we deliberately do
 * NOT re-arm, so a second press really does leave the page. pushState throws on
 * some file:// engines and the standalone bundle runs from disk — hence try/catch. */
function backArm() {
  try { globalThis.history?.pushState({ cm: 1 }, ""); } catch { /* file:// may refuse */ }
}
function backInstallHistory() {
  if (!globalThis.addEventListener) return;
  backArm();
  globalThis.addEventListener("popstate", () => {
    if (!backTarget()) return;     // at HOME: let the pop stand and the page unload
    backArm();
    if (document.getElementById("quitbox")) { document.getElementById("quitbox").remove(); U.backConfirm = false; return; }
    goBack();
  });
}

// The room event, plus a second line only on the device it happened to: being
// told "you'll sit this round out" matters to exactly one person, and reads as
// noise to everyone else.
/* Am I watching this round rather than playing it? True for a latecomer who took
   a chair after the card was drawn (in G.timedOut), for anyone who missed a
   deadline, and for a watcher with no chair at all (seat -1, G.pendingSeats).

   This exists because "benched" and "submitted" rendered IDENTICALLY: WAIT drew
   a green ✓ meaning *your lie is in* and VOTEWAIT said *du stemte* — to someone
   who had done neither and could not. That is the game-feel rule (principle 2)
   broken in the plainest way available: an effect asserting a game state that is
   not true, on the first screen a newcomer ever sees. */
function benched(seat = mySeat()) {
  if (seatless()) return true;                               // no chair yet
  if (!Number.isInteger(seat) || seat < 0) return true;
  return !!(G?.timedOut?.bluff?.includes(seat) || G?.timedOut?.vote?.includes(seat));
}

// The spectator's version of the green tick: same slot, opposite claim. Takes the
// caller's inline style rather than sitting in a wrapper div — .banner carries
// margin-bottom:11px, and wrapping it let that through where the original inline
// `margin:10px 0 0` had zeroed it, growing the word card by 11px.
const watchingBanner = (style = "") =>
  `<div class="banner" role="status"${style ? ` style="${style}"` : ""}>${t("watchingRound")}</div>`;

function lateNoteHtml() {
  const lj = G?.lateJoin;
  if (!lj?.note) return "";
  const mine = lj.seat === mySeat();
  const benched = mine && (G.timedOut?.bluff?.includes(lj.seat) || G.timedOut?.vote?.includes(lj.seat));
  return `<div class="latenote" role="status">${lj.note}${benched ? `<br><span class="small">${t("lateNextRound")}</span>` : ""}</div>`;
}

function shell(inner, { gm = false } = {}) {
  clearCelebrations();   // no celebration bleeds into the next screen
  // Entrance animation only on a real screen change — surgical re-renders (tick-ins,
  // vote tally, reveal beats) must NOT replay the whole-screen fade.
  const changed = U.screen !== lastScreen;
  const fadeClass = changed ? (CEREMONY_SCREENS.includes(U.screen) ? "fade ceremony" : "fade") : "";
  lastScreen = U.screen;
  const canBack = !!backTarget();
  app.innerHTML = `
   <div class="topbar">
     <span class="topbar-brand" style="display:flex;align-items:center;gap:8px;min-width:0">
       ${canBack ? `<button class="iconbtn backbtn" id="backbtn" aria-label="${t("back")}">${skinOn() ? mkIcon("back", 20) : "←"}</button>` : ""}
       <span class="brand">${LOGO(22)}<span>${t("title")} <span class="small">· ${t("demo")}</span></span></span>
     </span>
     <span class="topbar-actions">
       ${NO_HELP_BTN.includes(U.screen) ? "" : `<button class="iconbtn" id="helpbtn" aria-label="${t("rulesTitle")}">?</button>`}
       ${NO_THEME_BTN.includes(U.screen) || (online() && !isHost()) ? "" : `<button class="iconbtn" id="themebtn" aria-label="${t("themeBtn")}">${skinOn() ? mkIcon("board", 20) : `<span aria-hidden="true">🎨</span>`}</button>`}
       <button class="iconbtn" id="mutebtn" aria-label="${t("soundBtn")}" aria-pressed="${!isMuted()}">${skinOn() ? mkIcon(isMuted() ? "speakerOff" : "speaker", 20) : `<span aria-hidden="true">${isMuted() ? "🔇" : "🔊"}</span>`}</button>
     </span>
   </div>
   ${lateNoteHtml()}
   <div class="${fadeClass}" style="flex:1;display:flex;flex-direction:column;">${inner}</div>`;
  // Protokoll marks a chair's screen with an asur rule (skin-protokoll.css), not
  // the classic inset frame. The attribute only ever exists under the skin.
  app.style.boxShadow = gm && !skinOn() ? "inset 0 0 0 4px var(--color-accent-gm)" : "none";
  app.toggleAttribute("data-pk-gm", skinOn() && gm);
  const tb = document.getElementById("themebtn");
  if (tb) tb.onclick = () => { U.theme = nextTheme(U.theme); play("toggle"); render(); };
  const help = document.getElementById("helpbtn");
  if (help) help.onclick = () => { U.rulesReturn = U.screen; play("confirm"); U.screen = "RULES"; render(); };
  document.getElementById("mutebtn").onclick = () => {
    setMuted(!isMuted());
    // Persist, and confirm audibly on the way BACK ON — otherwise unmuting is the
    // one control in the app that gives no feedback that it worked.
    if (!isMuted()) { audioUnlock(); play("toggle"); }
    PROFILE = { ...PROFILE, muted: isMuted() };
    profileSave();
    render();
  };
  const bb = document.getElementById("backbtn");
  if (bb) bb.onclick = () => goBack();
  // Re-attach after every repaint: shell() replaces app.innerHTML wholesale, and
  // the overlay lives on document.body so it survives that — put it back only if
  // the flag says it should be up.
  if (U.backConfirm && !document.getElementById("quitbox")) confirmQuit();
}

/* ---------- render dispatch ---------- */
const SCREENS = {};
export function render() {
  pkUrneStop();
  // Screen readers pick voice and pronunciation from <html lang>; the en build must not
  // be read aloud with Norwegian phonetics (QA ISSUE-002).
  document.documentElement.lang = U.lang === "en" ? "en" : "nb";
  document.body.className = THEMES[U.theme].cssClass;
  if (skinOn()) document.body.dataset.pkScreen = U.screen;
  else delete document.body.dataset.pkScreen;
  SCREENS[U.screen]();
  if (skinOn()) pkRunCounts();
}

/* ---------- front of house ---------- */
SCREENS.HOME = () => {
  shell(`
   <div class="home-lang seg" role="group" aria-label="${t("pickLang")}">
     <button class="${U.lang === "nb" ? "on" : ""}" data-lang="nb" aria-pressed="${U.lang === "nb"}">Norsk</button>
     <button class="${U.lang === "en" ? "on" : ""}" data-lang="en" aria-pressed="${U.lang === "en"}">English</button>
   </div>
${skinOn() ? `
   <div class="urne-stage" data-urne-value="3" aria-hidden="true"></div>
   <div class="hero pk-hero">
     <h1 class="hero-title">${mkLogo(46, "pk-hero-mark")}<span>${t("title")}</span></h1>
     <p class="pk-tagline">${t("tagline")}</p>
     <p class="sub" style="margin:0">${t("homePitch")}</p>
   </div>
   <div style="flex:1"></div>` : `
   <div style="flex:1"></div>
   <div class="hero">
     <div class="home-badge bob">${LOGO(92)}</div>
     <span class="eyebrow">${t("tagline")}</span>
     <h1 class="hero-title">${t("title")}</h1>
     <p class="sub" style="margin:0">${t("homePitch")}</p>
   </div>
   <div style="flex:1.15"></div>`}
   <button class="btn" id="hnew">${t("homeNewGame")}</button>
   <button class="btn secondary" id="hrules">${t("homeHowTo")}</button>
   <button class="linkbtn" id="hprofile">${t("homeProfile")}${(PROFILE.games ?? 0) > 0 ? ` ${ratingPill()}` : ""}</button>
   <button class="linkbtn" id="habout">${t("homeAbout")}</button>
   ${skinOn() && location.protocol !== "file:" ? `<button class="linkbtn" id="hfilm">${t("introWatch")}</button>` : ""}`);
  app.querySelectorAll("[data-lang]").forEach((b) => b.onclick = () => {
    if (U.lang === b.dataset.lang) return;
    U.lang = b.dataset.lang; play("toggle"); render();
  });
  if (skinOn()) pkUrneMount(app.querySelector(".urne-stage"), 3, "eik");
  document.getElementById("hnew").onclick = () => { play("confirm"); loadContent(U.lang); U.screen = "MODE"; render(); };
  document.getElementById("hrules").onclick = () => { U.rulesReturn = "HOME"; play("confirm"); U.screen = "RULES"; render(); };
  document.getElementById("hprofile").onclick = () => { U.rulesReturn = "HOME"; play("confirm"); U.screen = "PROFILE"; render(); };
  document.getElementById("habout").onclick = () => { U.rulesReturn = "HOME"; play("confirm"); U.screen = "ABOUT"; render(); };
  const film = document.getElementById("hfilm");
  if (film) film.onclick = () => { play("confirm"); pkIntro({ manual: true }); };
};

SCREENS.RULES = () => {
  shell(`
   <h2>${t("rulesTitle")}</h2>
   <p class="sub">${t("rulesSub")}</p>
   ${[1, 2, 3, 4, 5, 6].map((n) => `
     <div class="step">
       <span class="step-n">${n}</span>
       <span class="step-b"><b>${t("rulesStep" + n + "t" + (n === 6 && tavleExpected() ? "Tavle" : ""))}</b><small>${t("rulesStep" + n + "b" + (n === 6 && tavleExpected() ? "Tavle" : ""))}</small></span>
     </div>`).join("")}
   <div class="badge-demo" aria-hidden="true">
     ${[1, 2, 3].map((n) => badge({ color: "var(--color-player-2)", notch: n, name: "M" })).join("")}
   </div>
   <p class="small" style="text-align:center;margin-top:0">${t("rulesBacking")}</p>
   <div class="card">
     <span class="eyebrow">${t("rulesScoreEyebrow")}</span>
     <div class="scorerow"><span class="pt truth">+2</span><span>${t("rulesScore1")}</span></div>
     <div class="scorerow"><span class="pt bluff">+1</span><span>${t("rulesScore2")}</span></div>
     <div class="scorerow"><span class="pt gm">+2</span><span>${t("rulesScore3")}</span></div>
     <div class="scorerow"><span class="pt gold">+3</span><span>${t("rulesScore4")}</span></div>
   </div>
   <div style="flex:1"></div>
   <button class="btn secondary" id="rback">← ${t("rulesBack")}</button>`);
  document.getElementById("rback").onclick = () => { play("confirm"); U.screen = U.rulesReturn || "HOME"; render(); };
};

SCREENS.ABOUT = () => {
  shell(`
   <div class="hero"><div class="home-badge bob">${LOGO(72)}</div><h1>${t("aboutTitle")}</h1></div>
   <div class="card"><p style="margin:0 0 10px">${t("aboutBlurb")}</p>
     <p class="small" style="margin:0 0 6px">${t("aboutCreditsSkin")}</p>
     <p class="small" style="margin:0"><b>${t("aboutPrivacy")}</b></p></div>
   ${skinPickHtml()}
   <div style="flex:1"></div>
   <button class="btn secondary" id="aback">← ${t("rulesBack")}</button>`);
  bindSkinPick();
  document.getElementById("aback").onclick = () => { play("confirm"); U.screen = U.rulesReturn || "HOME"; render(); };
};

/* The «Stil» switch, on 18 and 19 in EVERY style — otherwise there is no way back
   from one to another. Six choices do not fit one segmented row, so it is a
   two-column grid; each choice shows its name in its own display face and its
   three colours (tokens.css --swatch-<style>-*), so you can see a look before
   you are in it. */
function skinPickHtml() {
  const cur = skinCur();
  return `<span class="fieldlabel" id="skinlbl">${t("skinLabel")}</span>
   <div class="stylepick" role="group" aria-labelledby="skinlbl">${SKINS.map((s) => `
     <button type="button" class="stylebtn${cur === s ? " on" : ""}" data-skinpick="${s}" aria-pressed="${cur === s}"
       style="--sw1:var(--swatch-${s}-1);--sw2:var(--swatch-${s}-2);--sw3:var(--swatch-${s}-3);--swf:var(--swatch-${s}-font)">
       <span class="stylename">${t(lkLabelKey(s))}</span><span class="stylesw" aria-hidden="true"><i></i><i></i><i></i></span></button>`).join("")}</div>`;
}
function bindSkinPick() {
  app.querySelectorAll("[data-skinpick]").forEach((b) => b.onclick = () => {
    if (skinCur() === b.dataset.skinpick) return;
    skinSet(b.dataset.skinpick); play("toggle"); render();
  });
}

/* ---------- setup screens ---------- */
SCREENS.LANG = () => {
  shell(`
   <div class="hero">
     ${LOGO(64)}
     <h1 style="font-size:clamp(38px,11vw,48px)">${t("title")}</h1>
     <p class="sub" style="margin:0">${t("pickLang")}</p>
   </div>
   <button class="btn" data-lang="nb">Norsk</button>
   <button class="btn secondary" data-lang="en">English</button>
   <div style="flex:1"></div>`);
  app.querySelectorAll("[data-lang]").forEach((b) => b.onclick = () => {
    U.lang = b.dataset.lang; U.screen = "MODE"; play("confirm"); loadContent(U.lang); render();
  });
};

/* Three doors, in the order they get chosen.

   "Hver sin telefon" (local play against bots) is deliberately NOT here any
   more. It has not disappeared: it is the fallback when the network cannot be
   reached — `joinPlayBots` on a failed join, `lostHotseat` when a host vanishes
   — and the open room already gives you bots when you are the only one in it.
   As a MENU entry it asked the player to pick their opponents' species before
   they had picked a game, which is a question nobody arrives wanting to answer. */
/* The door glyph. Classic keeps its CSS phones; Protokoll draws one stroke icon per
   door in a fixed column, so the three titles line up and the two networked doors
   no longer share a picture. */
function modeIco(name, phones) {
  if (skinOn()) return `<span class="phones pk-modeic">${mkIcon(name, 36)}</span>`;
  const p = ['<span class="phoneico"></span>', '<span class="phoneico p2"></span>', '<span class="phoneico p3"></span>'];
  return `<span class="phones">${p.slice(0, phones).join("")}</span>`;
}
SCREENS.MODE = () => {
  shell(`<h2>${t("mode")}</h2>
   <button class="btn modebtn" data-mode="hotseat">
     ${modeIco("phone", 1)}
     <span><b>${t("hotseatName")}</b><span class="sr-only">. </span><small>${t("hotseatSub")}</small></span></button>
   <button class="btn modebtn" data-mode="friends">
     ${modeIco("phones", 3)}
     <span><b>${t("modeFriends")}</b><span class="sr-only">. </span><small>${t("modeFriendsSub")}</small></span></button>
   <button class="btn modebtn" data-mode="open">
     ${modeIco("globe", 3)}
     <span><b>${t("modeOpen")}</b><span class="sr-only">. </span><small>${t("modeOpenSub")}</small></span></button>
   <div style="flex:1"></div>`);
  app.querySelectorAll("[data-mode]").forEach((b) => b.onclick = () => {
    play("confirm");
    // NOT netDoHost() any more. This door used to host outright, which meant two
    // friends tapping the same button each became the host of their own empty
    // room and sat waiting for each other forever. FRIENDS asks which end of the
    // code you are holding. See the invariant in online.test.mjs.
    // Identity is demanded for the networked modes and nowhere else — the rule
    // lives in auth.js authRequired(), tested there, so this reads as policy
    // rather than reimplementing it. authGate() is a no-op until Shun completes
    // AUTH-SETUP.md; an unconfigured provider must never block play.
    if (authGate(b.dataset.mode)) return;
    if (b.dataset.mode === "friends") { U.joinError = null; U.screen = "FRIENDS"; render(); return; }
    if (b.dataset.mode === "open") { netDoOpen(); return; }     // the one shared room
    U.mode = b.dataset.mode; U.screen = "PLAYERS"; render();
  });
};

SCREENS.PLAYERS = () => {
  shell(`<h2>${t("players")}</h2>
   <div>${U.names.map((n, i) => `
     <div class="pchip" style="margin-bottom:6px;justify-content:space-between;">
       <span style="display:flex;gap:8px;align-items:center;">${dot(AVA[i], n)}${esc(n)}</span>
       <span style="cursor:pointer" data-del="${i}">✕</span></div>`).join("")}</div>
   ${U.names.length < 8 ? `<input type="text" id="pname" placeholder="${t("namePh")}" maxlength="14">
   <button class="btn secondary" id="addp">${t("addPlayer")}</button>` : ""}
   <div style="flex:1"></div><p class="small">${t("needPlayers")}</p>
   <button class="btn" id="tosetup" ${U.names.length < 3 ? "disabled" : ""}>${t("next")}</button>`);
  const inp = document.getElementById("pname");
  const add = () => { const n = inp.value.trim(); if (!n) return; U.names.push(n); play("confirm"); render(); };
  if (inp) { inp.focus(); inp.onkeydown = (e) => { if (e.key === "Enter") add(); }; }
  const addBtn = document.getElementById("addp"); if (addBtn) addBtn.onclick = add;
  app.querySelectorAll("[data-del]").forEach((x) => x.onclick = () => { U.names.splice(Number(x.dataset.del), 1); render(); });
  document.getElementById("tosetup").onclick = () => { U.screen = "SETUP"; play("confirm"); render(); };
};

SCREENS.PARTYSETUP = () => {
  shell(`<h2>${t("yourName")}</h2>
   <input type="text" id="uname" maxlength="14" value="${esc(U.uname)}" placeholder="${t("namePh")}">
   <h2>${t("bots")}</h2>
   <div class="seg">${[2, 3, 4, 5].map((n) => `
     <button class="${U.botCount === n ? "on" : ""}" data-bots="${n}">${n}</button>`).join("")}</div>
   <div style="flex:1"></div>
   <button class="btn" id="tonext">${t("next")}</button>`);
  document.getElementById("uname").oninput = (e) => { U.uname = e.target.value; };
  app.querySelectorAll("[data-bots]").forEach((b) => b.onclick = () => { U.botCount = Number(b.dataset.bots); play("toggle"); render(); });
  document.getElementById("tonext").onclick = () => {
    const n = U.uname.trim() || (U.lang === "nb" ? "Du" : "You");
    U.names = [n, ...botNamesFor(U.lang, U.botCount, [n])];
    U.screen = "SETUP"; play("confirm"); render();
  };
};

SCREENS.SETUP = () => {
  const forRoom = online() && isHost();
  shell(`${forRoom ? `<div class="banner gm">${t("lobbyRoomOf", esc(U.uname || "?"))} · ${t("lobbyPlayers", lobbyRoster().filter((p) => p.connected).length)}</div>
   <p class="small">${t("setupForRoom")}</p>` : ""}
   <h2>${t("length")}</h2>
   <div class="seg">${[["kort", 8], ["std", 15], ["mara", 25]].map(([k, v]) => `
     <button class="${U.target === v ? "on" : ""}" data-target="${v}">${t(k)}</button>`).join("")}</div>
   ${tavleExpected() ? "" : `<h2>${t("theme")}</h2>
   <div class="seg">${Object.keys(THEMES).map((th) => `
     <button class="${U.theme === th ? "on" : ""}" data-theme="${th}">${t(THEMES[th].nameKey)}</button>`).join("")}</div>`}
   ${ownScreen() ? `
   <h2>${t("timerTitle")}</h2>
   <div class="seg">
     <button class="${U.timers.on ? "on" : ""}" data-timer="on">${t("timerOn")}</button>
     <button class="${U.timers.on ? "" : "on"}" data-timer="off">${t("timerOff")}</button>
   </div>
   ${U.timers.on ? `
   <p class="small" style="margin:10px 0 4px">${t("timerBluffLabel")}</p>
   <div class="seg">${TIMERS.BLUFF.choices.map((ms) => `
     <button class="${U.timers.bluffMs === ms ? "on" : ""}" data-bluffms="${ms}">${ms / 1000} s</button>`).join("")}</div>
   <p class="small" style="margin:10px 0 4px">${t("timerVoteLabel")}</p>
   <div class="seg">${TIMERS.VOTE.choices.map((ms) => `
     <button class="${U.timers.voteMs === ms ? "on" : ""}" data-votems="${ms}">${ms / 1000} s</button>`).join("")}</div>
   <p class="small">${t("timerHint")}</p>` : ""}` : ""}
   <div style="flex:1"></div><p class="small">${t("rules")}</p>
   <button class="btn" id="begin">${t("begin")}</button>
   ${forRoom ? `<button class="linkbtn" id="backlobby">${t("backToLobby")}</button>` : ""}
   <button class="linkbtn" id="setuprules">${t("homeHowTo")}</button>`);
  const bl = document.getElementById("backlobby");
  if (bl) bl.onclick = () => { U.screen = "HOST_LOBBY"; play("back"); render(); };
  app.querySelectorAll("[data-target]").forEach((b) => b.onclick = () => { U.target = Number(b.dataset.target); play("toggle"); render(); });
  app.querySelectorAll("[data-theme]").forEach((b) => b.onclick = () => { U.theme = b.dataset.theme; play("toggle"); render(); });
  app.querySelectorAll("[data-timer]").forEach((b) => b.onclick = () => { U.timers.on = b.dataset.timer === "on"; play("toggle"); render(); });
  app.querySelectorAll("[data-bluffms]").forEach((b) => b.onclick = () => {
    // The decoy grace scales with the bluff window so the GM isn't squeezed
    // when the host picks a fast game.
    U.timers.bluffMs = Number(b.dataset.bluffms);
    U.timers.decoyMs = Math.min(U.timers.bluffMs, TIMERS.DECOY.default);
    play("toggle"); render();
  });
  app.querySelectorAll("[data-votems]").forEach((b) => b.onclick = () => { U.timers.voteMs = Number(b.dataset.votems); play("toggle"); render(); });
  // Online: seat the room first, then start. Local: straight in.
  document.getElementById("begin").onclick = () => (online() && isHost() ? netStartRoom() : startGame());
  document.getElementById("setuprules").onclick = () => { U.rulesReturn = "SETUP"; play("confirm"); U.screen = "RULES"; render(); };
};

/* ---------- game lifecycle ---------- */
function startGame() {
  preloadCelebrations();       // warm the Lottie cache before the first Mål/win
  U.deck = shuffled(CONTENT.deck ?? MINI_DECK[U.lang]);
  // This G literal is mirrored by fxMakeG() in fixtures.js — keep the two in sync.
  G = {
    players: U.names.map((name, i) => {
      // Online: the first N seats are the real peers from the lobby, in join
      // order, host first. Everything after them is a bot filling a chair.
      const netPid = U.netSeats?.[i] ?? null;
      const bot = netPid ? false : (ownScreen() && i > 0);
      return {
        name, color: AVA[i], score: 0, backing: 0, dropped: false,
        // Seat 0 is this device in local play; online it is whichever pid the
        // lobby put there. Bots and other hands on the same phone don't need an
        // identity that outlives the game.
        pid: netPid ?? (i === 0 ? U.myPid : (bot ? `bot:${i}` : `local:${i}`)),
        kind: netPid ? (netPid === U.myPid ? "human" : "remote") : (bot ? "bot" : "human"),
      };
    }),
    // Each seat's look: yours from your profile, a peer's from their hello, a bot's or a
    // guest's from the seat (null). Public on purpose: everyone at the table sees everyone.
    avatars: U.names.map((name, i) => avForSeat(U.netSeats?.[i] ?? (i === 0 ? U.myPid : null), name)),
    target: U.target,
    theme: U.theme,          // the room shares one board (PRD §6) — it travels with G
    round: 0,
    gm: 0,                       // the host/user (seat 0) is always the first GM
    phase: "card",               // engine.js PHASES — what the ROOM is doing, vs U.screen (what THIS device shows)
    card: null, bluffs: {}, decoys: ["", ""], gmDecoyDone: false,
    options: null, doubles: [], votes: {}, deltas: null, gmStole: false,
    revealIdx: 0,                // lives in G, not U: the whole room watches the same beat (PRD §10)
    timedOut: { bluff: [], vote: [] },   // per round, cleared by newRound (D4)
    deadline: null,              // { at, phase, round, totalMs } — an absolute time, never "seconds left"
    // Off for ONE phone, on for everything else. Passing a single phone round a
    // table paces itself — the handover IS the clock — and a countdown there
    // just adds stress to the couch mode that never needed it (PRD §5.2a).
    // Every other mode has players sitting on their own screens, where nothing
    // tells you the table is waiting for you.
    //
    // Keyed on hotseat rather than on party, which is what it used to be: that
    // form left the clock OFF in online rooms unless U.mode happened to be
    // "party", because online sets NET.kind, not U.mode. Exactly the mode that
    // most needs a deadline was the one silently running without one.
    timers: { ...defaultTimers(), ...U.timers, on: U.mode === "hotseat" ? false : U.timers.on },
    inOmkamp: false, omkampParticipants: [], preOmkampScores: null,
    goalCelebrated: false, celebrated: false, awaitingNext: false, ratingDone: false,
    lm33: false, lm66: false,   // DESIGN §3 thirds — once per GAME, not per round
    // People who arrived with the link but no chair yet. They watch the round in
    // progress and are dealt in by newRound(), because G.players.length must not
    // change mid-round — gmForRound, winCheck and scoreRound all read it.
    pendingSeats: [],
    // { note, seat } for the last latecomer. In G, not U, because it is a ROOM
    // event: the person it happened to is on another device, and they are the one
    // who most needs to hear that they inherited a bot's points.
    lateJoin: null,
  };
  // A phone passed round a table is stared at between taps; without this the
  // screen dims mid-round and the GM has to wake it to open the vote.
  wakeOn();
  newRound();
  avWarmGame();
}

/* ---------- looks and track records at the table ---------- */
// What this browser says about itself in a room: the profile, its look, and the card others may open.
function netProfile() { return { ...PROFILE, card: ratingCard(PROFILE, PROFILE.av) }; }
// A seat's look at game start. One phone: the person who typed your name gets your look,
// anyone else on the roster keeps the look they chose there.
function avForSeat(pid, name) {
  if (pid && pid === U.myPid) return avParse(PROFILE.av) ? PROFILE.av : null;
  if (pid) { const v = NET.peers.find((x) => x.pid === pid)?.av; return avParse(v) ? v : null; }
  if (U.mode === "hotseat" && name) {
    if (ratingRosterKey(name) === ratingRosterKey(PROFILE.name)) return avParse(PROFILE.av) ? PROFILE.av : null;
    const r = PROFILE.roster?.[ratingRosterKey(name)];
    return avParse(r?.av) ? r.av : null;
  }
  return null;
}

/* ---------- walking into a running game (PRD §5.5) ----------
 * A friend who opens the link 40 seconds late used to reach a dead end: the host
 * seated them in NET.peers but G.players was already built, so netBroadcastState
 * skipped them (seat < 0) and they sat on "waiting for the host" forever.
 *
 * There are exactly two ways in, and which one you get is not a preference —
 * it is dictated by arithmetic.
 *
 * 1. TAKE A BOT'S CHAIR — immediate, any time. G.players.length does not move,
 *    and "du tok over Kåres plass" is a better story than a chair appearing.
 *    They inherit the bot's score, which the banner says out loud; silently
 *    resetting it to 0 would hop a pawn backwards and read as a bug.
 *
 * 2. NO BOT TO DISPLACE — wait in the doorway until the next round.
 *    A new chair CANNOT appear mid-round, because three separate things read
 *    G.players.length and all of them would change meaning underneath the round
 *    in flight:
 *      · gmForRound(round, playerCount, firstGm) = (firstGm + round - 1) % count
 *        — a new count re-maps who is GM for every remaining round.
 *      · winCheck() returns early unless round % playerCount === 0 — a new count
 *        moves when the game is allowed to be won.
 *      · scoreRound() sizes Array(playerCount) for the deltas — growing the
 *        roster between the vote and the score resizes it mid-flight.
 *    So they go in G.pendingSeats and newRound() deals them in. This is not a
 *    consolation prize: it IS the waiting room, and it is why the ask ("wait
 *    until the next round starts") and the engine's constraint are the same
 *    thing. They still receive state and watch the round play out.
 */
function netSeatLate(msg) {
  if (!netJoinOpen(G)) return { ok: false, reason: "over" };
  const name = String(msg.name ?? "?").slice(0, 24) || "?";
  const kind = netSeatKind(G);                    // policy + the reasoning: net.js

  if (kind === "full") return { ok: false, reason: "full" };

  if (kind === "pending") {
    if (!G.pendingSeats.some((s) => s.pid === msg.pid)) {   // a re-hello must not double-book
      G.pendingSeats.push({ pid: msg.pid, name, rating: msg.rating, games: msg.games, backing: msg.backing, av: avParse(msg.av) ? msg.av : null });
    }
    G.lateJoin = { note: t("lateWaiting", esc(name)), seat: -1, pid: msg.pid };
    play("tickIn");
    return { ok: true, pending: true };
  }

  const botSeat = G.players.findIndex((p) => p.kind === "bot" && !p.dropped);
  const tookFrom = G.players[botSeat].name;
  Object.assign(G.players[botSeat], { name, pid: msg.pid, kind: "remote" });
  const seat = botSeat;
  G.avatars = G.avatars ?? [];
  G.avatars[seat] = avParse(msg.av) ? msg.av : null;

  // Past the card reveal, this round is already in motion: they watch it out and
  // play from the next one. timedOut is exactly the right vehicle — it means "not
  // expected this round, and NOT dropped" (vectors D4/E9) and newRound clears it.
  // Without this, bluffersExpected/votersExpected would wait forever on someone
  // who was parking a car when the word was drawn.
  if (G.phase !== "card") {
    if (!G.timedOut.bluff.includes(seat)) G.timedOut.bluff.push(seat);
    if (!G.timedOut.vote.includes(seat)) G.timedOut.vote.push(seat);
  }
  G.lateJoin = { note: t("lateTookSeat", esc(name), esc(tookFrom)), seat };
  play("tickIn");
  return { ok: true, seat, tookFrom };
}

/**
 * Deal in everyone who was waiting in the doorway. Called by newRound() BEFORE
 * anything else, so the new count is what gmForRound and pickFakes see.
 *
 * They start level with the current last place rather than at zero. Joining a
 * 15-space game at round nine on zero is not a fresh start, it is a spectator
 * seat with extra steps — you cannot catch a table that is eight points up, so
 * the game is over for you before your first word. Last place is the honest
 * floor: nobody is overtaken by someone who just arrived, and the newcomer is
 * actually playing. The banner says so out loud, same rule as the bot chair.
 */
function seatPending() {
  if (!G.pendingSeats?.length) return null;
  const floor = netStartScore(G.players);       // policy + the reasoning: net.js
  let last = null;
  for (const s of G.pendingSeats) {
    if (G.players.length >= NET_CONFIG.MAX_PLAYERS) break;
    const seat = G.players.length;
    G.players.push({
      name: s.name, color: AVA[seat % AVA.length], score: floor, backing: 0,
      dropped: false, pid: s.pid, kind: "remote",
    });
    G.avatars = G.avatars ?? [];
    G.avatars[seat] = s.av ?? null;
    last = { note: t("lateSeated", esc(s.name)), seat };
  }
  G.pendingSeats = [];
  return last;
}

function newRound() {
  resetTimers();
  G.awaitingNext = false;                // this round's board starts locked until its ceremony ends
  // FIRST, before anything reads G.players.length. Everyone waiting in the
  // doorway takes their chair now, so gmForRound (below, via the caller) and
  // pickFakes (a few lines down) both see the count they will be scored on.
  const seated = seatPending();
  G.round++;
  if (!U.deck.length) U.deck = shuffled(CONTENT.deck ?? MINI_DECK[U.lang]);
  G.card = U.deck.pop();
  // Bot lies are REAL explanations of OTHER deck words (fakepool.js), so they
  // match the truth's length and voice by construction instead of by tuning.
  // Drawn once per round for the whole lineup, because the close/random split
  // is a property of the SET — picking one at a time cannot express it.
  U.fakePool = pickFakes({
    n: G.players.length + 2,                 // every seat could be a bot, plus the GM decoy and a spare
    card: G.card,
    pool: safePool({ deck: CONTENT.deck ?? MINI_DECK[U.lang], remaining: U.deck, card: G.card }),
    filler: CONTENT.fakes ?? MINI_FAKES[U.lang],
    lang: U.lang,
  });
  G.bluffs = {}; G.votes = {}; G.decoys = ["", ""]; G.doubles = []; G.deltas = null; G.gmStole = false;
  G.faces = {};                              // everyone sits down with a poker face each round
  G.options = null;
  G.timedOut = { bluff: [], vote: [] };     // a missed deadline never outlives its round (D4)
  G.deadline = null;
  G.phase = "card";
  G.gmDecoyDone = !(ownScreen() && G.gm !== mySeat()); // human GM settles decoys by pressing "open vote"
  U.voteIdx = 0; G.revealIdx = 0; U.draftBluff = "";
  // A joiner announcement lasts its round, no longer — EXCEPT the one for a
  // player who is being dealt in right now. They waited a whole round to hear it.
  G.lateJoin = seated;
  U.screen = "GM_INTRO"; play("cardDraw"); render(); netPush();
  // Bot GM auto-advances. A REMOTE gm does not: that person taps on their own
  // device, and their tap arrives as a state broadcast.
  if (ownScreen() && !userIsGm() && isBot(G.gm)) later(() => { if (U.screen === "GM_INTRO") enterBluffing(); }, TUNING.GM_INTRO_AUTO_MS);
}

/* ---------- GM intro / dashboard ---------- */
SCREENS.GM_INTRO = () => {
  const gm = G.players[G.gm];
  shell(`
   <div style="flex:1;display:flex;flex-direction:column;justify-content:center;text-align:center;">
     <div class="banner gm">${G.inOmkamp ? t("omkamp") : t("roundN", G.round)}</div>
     <h1 style="color:var(--color-text-on-bg)">${ownScreen() && userIsGm() ? t("youAreGm") : t("gmIs", esc(gm.name))}</h1>
     <p class="sub">${ownScreen() ? (userIsGm() ? t("gmJob") : t("playerJob")) : t("gmSees", esc(gm.name))}</p>
     <div style="display:flex;justify-content:center;margin:16px 0;">
       ${badge({ color: gm.color, size: 68, tone: "gm", bob: true, name: gm.name })}</div>
   </div>
   ${ownScreen() && !userIsGm()
    ? `<p class="small" style="text-align:center">…</p>`
    : `<button class="btn gm" id="togm">${t("next")}</button>`}`);
  const b = document.getElementById("togm");
  if (b) b.onclick = () => {
    play("confirm"); G.phase = "bluffing"; U.screen = "GM_DASH";
    // The GM sees the same clock the bluffers do. FLOW.md's original proposal
    // said "not on the dashboard" — that held while only bluffers were on a
    // deadline. Now the GM has one too, and an unseen deadline is a trap.
    armClock("bluff", G.timers.bluffMs, onBluffDeadline);
    render(); netPush();          // this tap is what opens the floor to everyone
    if (ownScreen()) scheduleBotBluffs();
  };
};

function scheduleBotBluffs() {
  const bots = bluffOrder().filter((i) => isBot(i));
  const offsets = bluffOffsets(bots.length, Math.random);
  bots.forEach((i, k) => {
    later(() => {
      // Re-check the seat is STILL a bot: a late joiner may have taken this chair
      // since the timer was armed, and a bot fake must never be submitted as a
      // human's answer.
      if (!isBot(i) || G.bluffs[i] !== undefined) return;
      G.bluffs[i] = takeFakeText(); play("tickIn");
      if (Math.random() < 0.45) applyFace(i, Math.random() < 0.6 ? "lur" : "svett", { quiet: true });
      botTickUI(i);
      maybeAllBluffsIn();
    }, offsets[k]);
  });
}

function botTickUI(i) {
  const chip = document.getElementById("chip" + i);
  // Replace the whole "tenker…" token FIRST, else "…"→"✓" strands the word "tenker".
  if (chip) { chip.classList.add("done"); chip.innerHTML = chip.innerHTML.replace(t("thinkingDots"), tick()).replace("…", tick()); }
  if (U.screen === "WAIT") render();          // waiting room has no inputs → full render is safe
  if (U.screen === "GM_DASH") refreshGmAction(); // dash has inputs → surgical update only
}

function allBluffsSubmitted() {
  return bluffOrder().every((i) => G.bluffs[i] !== undefined);
}

function maybeAllBluffsIn() {
  if (!allBluffsSubmitted()) return;
  // Everyone has answered, so the room is now waiting on the GM alone — the
  // clock switches to the shorter GM grace. This is the case PRD §5.2a means
  // by "GM doesn't add a decoy in time": a slow bot GM, or a human GM who
  // hasn't pressed the button yet.
  if (timersOn() && !G.options) { armClock("decoy", G.timers.decoyMs, onDecoyDeadline); refreshClock("clockDecoy"); }
  if (!G.gmDecoyDone) return;                          // decoy gating (PRD §5.5)
  if (U.screen === "WAIT") {
    later(() => { if (!G.options) autoOpenVote(); }, TUNING.GM_SHUFFLE_MS);
  }
}

function openVote() {
  const bluffs = {};
  for (const i of bluffOrder()) bluffs[i] = G.bluffs[i];
  const built = buildOptions({
    truth: G.card.truth, bluffs,
    decoys: G.decoys.filter((d) => d && d.trim()).map((d) => d.trim()),
    gm: G.gm, rng: Math.random,
  });
  G.options = built.options.map((o) => ({ ...o, letter: o.id.toUpperCase() }));
  G.doubles = built.doubles;
}

function refreshGmAction() {
  const el = document.getElementById("gmaction");
  if (!el) return;
  const allIn = allBluffsSubmitted();
  const waiting = bluffOrder().filter((i) => G.bluffs[i] === undefined).map((i) => G.players[i].name);
  el.innerHTML = allIn
    ? `<div class="banner ok">${t("allIn")}</div>
       <button class="btn pulse" id="openvote">${skinOn() ? "" : "🎉 "}${t("openVote")}</button>`
    // (Protokoll: the chips above already say who is still writing; one list is enough.)
    : `${skinOn() ? "" : `<p class="small">${t("waitingFor")}: ${waiting.map(esc).join(", ")}</p>`}
       ${ownScreen() ? "" : `<button class="btn gm" id="passbtn">${t("passOn")} →</button>`}`;
  const ov = document.getElementById("openvote");
  if (ov) ov.onclick = gmOpensVote;
  const pb = document.getElementById("passbtn");
  if (pb) pb.onclick = nextBluffer;
}

SCREENS.GM_DASH = () => {
  shell(`${skinOn() ? holderBand(G.gm, ownScreen() && userIsGm() ? t("youAreGm") : t("gmIs", esc(G.players[G.gm].name)), t("privateMeeting")) : ""}
   <p class="small">${t("gmHint")}</p>
   <div class="card"><span class="eyebrow">${t("theWord")}</span><div class="word" style="--len:${wordLen(G.card.prompt)}">${esc(G.card.prompt)}</div></div>
   <div class="card secret" id="secret">
     <b style="color:var(--color-text-secondary-on-surface)">${skinOn() ? mkIcon("lock", 18) : "🔒"} ${t("secret")}</b>
     <div id="truthtxt" style="margin-top:6px;filter:blur(7px);transition:filter .2s;">${esc(G.card.truth)}</div>
     <div class="small">${t("peek")}</div></div>
   ${clockHtml("clockDecoy")}
   <b>${t("decoys")}</b>
   ${[0, 1].map((i) => `<input type="text" style="margin-top:8px" maxlength="140" data-decoy="${i}"
      placeholder="${t("decoyPh", i + 1)}" value="${esc(G.decoys[i])}">`).join("")}
   <div class="chiprow" style="margin-top:14px;">
     ${bluffOrder().map((i) => {
       const p = G.players[i]; const done = G.bluffs[i] !== undefined;
       return `<span class="pchip ${done ? "done" : ""}" id="chip${i}">${dot(p.color, p.name)}${esc(p.name)} ${done ? tick() : (ownScreen() ? `<span class="thinking">${t("thinkingDots")}</span>` : "…")}</span>`;
     }).join("")}
   </div>
   <div id="gmaction"></div>`, { gm: true });
  const secret = document.getElementById("secret");
  const peek = (on) => { const el = document.getElementById("truthtxt"); if (el) el.style.filter = on ? "none" : "blur(7px)"; };
  secret.onpointerdown = () => peek(true);
  secret.onpointerup = secret.onpointerleave = () => peek(false);
  app.querySelectorAll("[data-decoy]").forEach((inp) => inp.oninput = () => { G.decoys[Number(inp.dataset.decoy)] = inp.value; });
  refreshGmAction();
};

function gmOpensVote() {
  resetTimers();
  play("cardShuffle"); play("voteOpen"); flashScreen();   // the showstopper (PRD §11)
  G.gmDecoyDone = true;
  openVote();
  G.phase = "voting";
  if (ownScreen()) { U.screen = "VOTEWAIT"; armClock("voting", G.timers.voteMs, onVoteDeadline); render(); netPush(); scheduleBotVotes(); }
  // Hotseat: the vote clock starts when the phone actually reaches the first
  // voter, not while it is still being passed. (Timers are off in hotseat by
  // default anyway — but if a host turns them on, this is the fair reading.)
  else { const first = G.players[voteOrder()[0]].name; hand(first, () => { U.screen = "VOTE"; armClock("voting", G.timers.voteMs, onVoteDeadline); render(); }); }
}

/* ---------- hotseat plumbing ---------- */
function nextBluffer() {
  const nxt = bluffOrder().find((i) => G.bluffs[i] === undefined);
  hand(G.players[nxt].name, () => { U.screen = "BLUFF"; U.cur = nxt; render(); });
}

function hand(name, after) {
  U.afterHand = after;
  const d = document.createElement("div");
  d.className = "handover"; d.id = "hand";
  d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "handto");
  d.innerHTML = `<h1 aria-hidden="true">${skinOn() ? mkIcon("phone", 64) : "📱"}</h1><h2 id="handto">${t("giveTo", esc(name))}</h2><p class="sub">${t("noPeek")}</p>
    <button class="holdbtn" id="hb"><span class="inner">${t("hold")} 1 s</span></button>`;
  document.body.appendChild(d);
  // The last player's screen is still in the DOM under the cover. Make it unreachable:
  // no Tab stop, no screen-reader cursor, until the next player has taken the phone
  // (QA ISSUE-003 — privacy, PRD 5.2#2).
  app.inert = true; app.setAttribute("aria-hidden", "true");
  const hb = d.querySelector("#hb");
  let t0 = null, raf = null, done = false;
  const complete = () => {
    if (done) return; done = true;
    cancelAnimationFrame(raf); d.remove();
    app.inert = false; app.removeAttribute("aria-hidden");
    play("cardDraw"); U.afterHand();
  };
  const step = () => {
    const p = Math.min(100, (Date.now() - t0) / 10);
    hb.style.setProperty("--p", p);
    if (p >= 100) complete();
    else raf = requestAnimationFrame(step);
  };
  hb.addEventListener("pointerdown", (e) => { e.preventDefault(); t0 = Date.now(); raf = requestAnimationFrame(step); });
  const stop = () => { cancelAnimationFrame(raf); hb.style.setProperty("--p", 0); };
  hb.addEventListener("pointerup", stop);
  hb.addEventListener("pointerleave", stop);
  // Switch Control / keyboard parity (DESIGN.md §9) — also the automation hook.
  hb.addEventListener("dblclick", complete);
  hb.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); complete(); } });
  hb.focus();
}

/* ---------- bluff entry ---------- */
function enterBluffing() {
  G.phase = "bluffing";
  U.cur = mySeat(); U.screen = "BLUFF";
  armClock("bluff", G.timers.bluffMs, onBluffDeadline);
  render(); netPush();
  scheduleBotBluffs();
  later(() => {
    if (!G.gmDecoyDone) { G.decoys[0] = takeFakeText(); G.gmDecoyDone = true; maybeAllBluffsIn(); }
  }, rnd(TUNING.USER_DECOY_MS[0], TUNING.USER_DECOY_MS[1]));
}

SCREENS.BLUFF = () => {
  const p = G.players[U.cur];
  shell(`
   ${skinOn() ? holderBand(U.cur, esc(p.name), t("roundN", G.round)) : `<div class="banner" style="background:${p.color};color:var(--color-text-on-surface)">${esc(p.name)}</div>`}
   <div class="card">${skinOn() ? `<div class="ts-sketchwrap" id="tssketch">${tsSketchAny({ seat: U.cur, length: (U.draftBluff ?? "").length })}</div>` : ""}<div class="word" style="--len:${wordLen(G.card.prompt)};font-size:clamp(24px, 10vw, 36px)">${esc(G.card.prompt)}</div></div>
   <p>${t("yourBluff", esc(G.card.prompt))}</p>
   ${clockHtml("clockBluff")}
   <textarea id="btxt" maxlength="140" placeholder="${t("bluffPh")}">${esc(U.draftBluff)}</textarea>
   <p class="small" id="berr"></p>
   <div style="flex:1"></div>
   <button class="btn" id="lock">${t("lockIn")}</button>`);
  const ta = document.getElementById("btxt");
  ta.focus();
  if (skinOn() && ownScreen() && t3M()?.post) avWarm(seatAv(U.cur), U.cur, ["post", "write"]);   // ready for the toss
  // Mirror every keystroke into U so a re-render can never eat a half-written
  // lie. ckPaint deliberately avoids render(), but a bot tick-in or an arriving
  // broadcast still can — and losing a sentence you were mid-way through is the
  // kind of bug that ends a game night. Same trick the decoy inputs already use.
  ta.oninput = () => { U.draftBluff = ta.value; tsPaintSketch(); };
  document.getElementById("lock").onclick = () => {
    const v = document.getElementById("btxt").value;
    if (!isValidBluff(v)) { document.getElementById("berr").textContent = t("emptyBluff"); play("error"); return; }
    if (G.timedOut.bluff.includes(U.cur)) { document.getElementById("berr").textContent = t("tooLate"); play("error"); return; }
    // On a client this is an INTENT, not a fact: the host re-judges it against
    // its own clock and its own state, then tells us what happened.
    if (ownScreen()) { U.postAt = Date.now(); U.postSeat = U.cur; }   // your hand posts the slip on 10 (t3PostState)
    if (!isHost()) {
      NET.send({ t: "bluff", pid: U.myPid, text: v.trim() });
      U.draftBluff = ""; play("tickIn"); U.screen = "WAIT"; render();
      return;
    }
    G.bluffs[U.cur] = v.trim(); U.draftBluff = ""; play("tickIn");
    if (ownScreen()) { U.screen = "WAIT"; render(); maybeAllBluffsIn(); }
    else if (bluffOrder().some((i) => G.bluffs[i] === undefined)) nextBluffer();
    else hand(G.players[G.gm].name, () => { U.screen = "GM_DASH"; render(); });
  };
};

/* ---------- party waiting room ---------- */
SCREENS.WAIT = () => {
  const gm = G.players[G.gm];
  const watching = benched();
  // The valgurne's value follows the tick-ins (spec §Hairline: 10 WAIT).
  const slipsIn = Math.min(8, bluffOrder().filter((i) => G.bluffs[i] !== undefined).length);
  shell(`
   <h2>${t("roundN", G.round)}</h2>
   <div class="card"><div class="word" style="--len:${wordLen(G.card.prompt)};font-size:34px">${esc(G.card.prompt)}</div>
     ${watching ? watchingBanner("margin:10px 0 0") : `<div class="banner ok" style="margin:10px 0 0">${tick()}${skinOn() ? ` ${t("bluffIn")}` : ""}</div>`}</div>
   ${clockHtml("clockWait")}
   ${tsOn() ? `<ul class="sr-only">${tsSeats().filter((x) => !x.me).map((x) => `<li>${esc(x.name)}: ${x.state === "gm" ? t("gmComposing", esc(x.name)) : x.state === "done" ? t("tsDone") : t("thinkingDots")}</li>`).join("")}</ul>` : `<div class="card">
     <div class="chiprow">
       ${bluffOrder().map((i) => {
         const p = G.players[i]; const done = G.bluffs[i] !== undefined;
         return `<span class="pchip ${done ? "done" : ""}" id="chip${i}">${dot(p.color, p.name)}${esc(p.name)} ${done ? tick() : `<span class="thinking">${t("thinkingDots")}</span>`}</span>`;
       }).join("")}
       <span class="pchip">${dot(gm.color, gm.name)}${markGm(11)} <span class="thinking">${t("gmComposing", esc(gm.name))}</span></span>
     </div>
     <p class="small" style="margin:8px 0 0">${t("shuffling")}</p>
   </div>`}
   ${skinOn() ? `
   <div class="ts-tablewrap">
     ${tsTableAny({ seats: tsSeats(), slips: slipsIn, label: t("tableLabel"), post: t3PostState() })}
     <div class="ts-tablefoot"><p class="small pk-urne-cap">${t("urneSlips", slipsIn)}</p>${tsMirror(true)}</div>
   </div>` : `
   <div style="flex:1;display:flex;align-items:center;justify-content:center;">
     ${badge({ color: myColor(), size: 60, bob: true })}
   </div>`}`);
  tsWireMirror();
};

/* ---------- voting ---------- */
function scheduleBotVotes() {
  const bots = voteOrder().filter((i) => isBot(i));
  const offsets = voteOffsets(bots.length, Math.random);
  bots.forEach((i, k) => {
    later(() => {
      if (!isBot(i) || G.votes[i] !== undefined) return;   // chair may have changed hands
      G.votes[i] = botPick(G.options, i, Math.random); play("voteCast");
      if (U.screen === "VOTEWAIT") render();
      maybeAllVotesIn();
    }, offsets[k]);
  });
}

function maybeAllVotesIn() {
  if (voteOrder().some((i) => G.votes[i] === undefined)) return;
  resetTimers();
  play("drumroll");                      // tension roll as the votes close and the reveal opens
  later(() => {
    computeRound(); G.revealIdx = 0; U.screen = "REVEAL"; render(); netPush();
    if (ownScreen() && !userIsGm() && isBot(G.gm)) later(autoReveal, 1400);
    else armRevealClock();     // a human GM gets a clock; a bot GM already self-paces
  }, 600);
}

/* --len on every rendering of the word (and of the room code, which is set the same way): its length in
   characters, counted by code point so æ, ø and å are one each. Presentation only and theme-neutral: no style
   reads it except a look that sets one letter per cell (Kryssord), which needs the count to size the cells. */
const wordLen = (s) => [...String(s ?? "")].length;

/* The word, kept on screen wherever a player is deciding or watching.
   It used to appear on GM_DASH, BLUFF and WAIT and then vanish — so you chose
   which explanation fitted an obscure Norwegian word with the word itself no
   longer in front of you, and watched the truth land the same way. That asks the
   player to hold state the game is perfectly able to hold, and it costs Åse (62,
   Dynamic Type XL, half-listening to the room) far more than it costs anyone
   else. Compact rather than the full hero card: at this point it is a reference,
   not the headline. */
const wordChip = () => !G?.card?.prompt ? "" : `
   <div class="wordchip"><span class="eyebrow">${t("theWord")}</span>
     <span class="w" style="--len:${wordLen(G.card.prompt)}">${esc(G.card.prompt)}</span></div>`;

SCREENS.VOTE = () => {
  const voter = ownScreen() ? mySeat() : voteOrder()[U.voteIdx];
  const p = G.players[voter];
  const visible = visibleOptionsFor(G.options, voter);
  shell(`
   ${skinOn() ? holderBand(voter, ownScreen() ? t("yourVote") : t("votingTime", esc(p.name)), ownScreen() ? esc(p.name) : "") : `<div class="banner" style="background:${p.color};color:var(--color-text-on-surface)">
     ${ownScreen() ? t("yourVote") : t("votingTime", esc(p.name))}</div>`}
   ${wordChip()}
   ${skinOn() ? "" : `<p class="small">${t("cantOwn")}</p>`}${/* the ballot keeps your row, marked as yours */""}
   ${clockHtml("clockVote")}
   ${skinOn() ? pkBallot(voter, visible) : G.options.map((o, i) => !visible.includes(o) ? "" : `
     <div class="opt stagger" style="animation-delay:${i * 70}ms" data-opt="${o.id}">
       <div class="letter">${o.letter}</div><div>${esc(o.text)}</div></div>`).join("")}`);
  if (skinOn()) { pkBindBallot(voter); return; }
  app.querySelectorAll("[data-opt]").forEach((el) => el.onclick = () => castVote(voter, el.dataset.opt));
};

/* The ballot (spec §Components, 11). Same options, same order, same tap-to-vote —
   but your own proposal stays on the paper as a dashed, unmarkable row instead
   of vanishing, so the letters still read A, B, C, D down the slip. Its text is
   NOT shown: the row says whose it is, not what it says. */
function pkBallot(voter, visible) {
  return G.options.map((o, i) => {
    if (!visible.includes(o)) {
      if (!o.authors.includes(voter)) return "";
      return `
     <div class="opt pk-ballot own" aria-disabled="true">
       <span class="pk-box" aria-hidden="true"></span><div class="letter">${o.letter}</div>
       <div class="pk-ballot-txt"><b>${t("ownProposal")}</b></div></div>`;
    }
    return `
     <div class="opt pk-ballot stagger" style="animation-delay:${i * 70}ms" data-opt="${o.id}" role="button" tabindex="0">
       <span class="pk-box" aria-hidden="true">${mkKryss(30)}</span><div class="letter">${o.letter}</div>
       <div class="pk-ballot-txt">${esc(o.text)}</div></div>`;
  }).join("");
}

/* Krysset: the cross is drawn in the box, THEN the vote is cast — so the mark
   you made is the last thing you see on this screen. Still one tap, no confirm
   step (PRD flow unchanged). The sound fires on the tap, not after the draw, so
   the input answers at once. `later` so a phase change cancels a pending cast. */
function pkBindBallot(voter) {
  const pick = (el) => {
    if (app.querySelector(".pk-ballot.sel")) return;          // one cross per slip
    el.classList.add("sel");
    play("voteCast");
    const hold = reduceMotion()
      ? msToken("--pk-motion-reduced-duration", 200)
      : msToken("--pk-motion-krysset-duration", 160) * 2 + msToken("--pk-motion-krysset-offset", 140);
    later(() => { if (U.screen === "VOTE") castVote(voter, el.dataset.opt, true); }, hold);
  };
  app.querySelectorAll("[data-opt]").forEach((el) => {
    el.onclick = () => pick(el);
    el.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(el); } };
  });
}

function castVote(voter, optionId, quiet = false) {
  if (!quiet) play("voteCast");     // Protokoll's ballot already played it on the tap
  if (!isHost()) {                     // intent, judged by the host (see above)
    NET.send({ t: "vote", pid: U.myPid, option: optionId });
    U.screen = "VOTEWAIT"; render();
    return;
  }
  G.votes[voter] = optionId;
  if (ownScreen()) { U.screen = "VOTEWAIT"; render(); maybeAllVotesIn(); }
  else {
    U.voteIdx++;
    const vo = voteOrder();
    if (U.voteIdx < vo.length) hand(G.players[vo[U.voteIdx]].name, () => render());
    else hand(G.players[G.gm].name, () => { computeRound(); G.revealIdx = 0; U.screen = "REVEAL"; render(); });
  }
}

SCREENS.VOTEWAIT = () => {
  const n = netVotesIn(G), total = voteOrder().length;
  shell(`
   <h2>${t("votesIn")} <span class="small">${n}/${total}</span></h2>
   ${wordChip()}
   ${userIsGm() ? "" : (benched() ? watchingBanner() : `<div class="banner ok">${t("youVoted")}</div>`)}
   ${tsStrip()}
   ${clockHtml("clockVote")}
   ${G.options.map((o, oi) => {
     const c = netTally(G, o.id);
     if (skinOn()) return `<div class="opt pk-tallyrow" style="cursor:default">
       <div class="letter">${o.letter}</div>
       <div style="flex:1">${esc(o.text)}${pkTally(`${G.round}:${G.inOmkamp ? "o" : ""}:w:${o.id}`, c, total, oi)}</div></div>`;
     return `<div class="opt" style="cursor:default">
       <div class="letter">${o.letter}</div>
       <div style="flex:1">${esc(o.text)}
         <div class="votedots">${"<span class='dot land' style='background:var(--color-text-secondary)'></span>".repeat(c)}
           <span class="small">${t("votes", c)}</span></div></div></div>`;
   }).join("")}`, { gm: userIsGm() });
  tsWireMirror();
};

/* ---------- scoring (engine call — the only place scores change) ---------- */
function computeRound() {
  const result = scoreRound({
    playerCount: G.players.length, gm: G.gm,
    options: G.options, votes: G.votes, doubles: G.doubles,
  });
  G.deltas = result.deltas;
  G.gmStole = result.gmStole;
  G.phase = "reveal";            // the truth may now travel (netProject, C9)
  result.backing.forEach((n, i) => { G.players[i].backing += n; });
  // For the track record: how often each player found the truth when they voted.
  const truthId = G.options.find((o) => o.kind === "truth")?.id;
  G.seen = G.seen ?? {}; G.voted = G.voted ?? {};
  for (const [v, id] of Object.entries(G.votes ?? {})) {
    G.voted[v] = (G.voted[v] ?? 0) + 1;
    if (id === truthId) G.seen[v] = (G.seen[v] ?? 0) + 1;
  }
  if (G.doubles.length) setTimeout(() => play("doubleHit"), 400);   // surprise sparkle as the reveal opens
}

/* ---------- reveal ceremony ---------- */
const revealSeq = () => [...G.options.filter((o) => o.kind !== "truth"), G.options.find((o) => o.kind === "truth")];

SCREENS.REVEAL = () => {
  const seq = revealSeq();
  const shown = seq.slice(0, G.revealIdx);
  const done = G.revealIdx >= seq.length;
  const hostIsBot = ownScreen() && !userIsGm();
  // shell() rebuilds #app, which drops keyboard/Switch focus to <body> on every
  // beat. Note whether the reveal button had it, and hand it back below.
  const hadFocus = ["revealnext", "toboard"].includes(document.activeElement?.id);
  shell(`
   <h2>${t("revealTitle")} <span class="small">· ${G.inOmkamp ? t("omkamp") : t("roundN", G.round)}</span></h2>
   ${wordChip()}
   ${tsStrip()}
   ${done ? "" : clockHtml("clockReveal")}
   <div class="reveal ${done ? "truth-shown" : ""}">
   ${G.doubles.map((i) => `<div class="banner ok">${t("doubleHit", esc(G.players[i].name))}</div>`).join("")}
   ${skinOn() ? shown.map((o, si) => pkEntry(o, si === shown.length - 1, si)).join("") : shown.map((o, si) => {
     const voters = Object.entries(G.votes).filter(([, id]) => id === o.id).map(([v]) => G.players[+v]);
     const isT = o.kind === "truth";
     const isLast = si === shown.length - 1;
     const enter = isLast ? (isT ? "truth-enter" : "pop") : "";
     return `<div class="opt ${o.kind} ${enter}" style="cursor:default">
       <div class="letter">${o.letter}</div>
       <div style="flex:1">
         ${isT ? `<b class="truth-label">✓ ${t("theTruth")}</b><br>` : ""}
         ${esc(o.text)}
         <div class="votedots" role="group" aria-label="${esc(t("votersLabel", voters.map((v) => v.name).join(", ")))}"><span aria-hidden="true" style="display:contents">${voters.map((v) => dot(v.color, v.name, isLast ? "land" : "")).join("")}</span>
           <span class="small">${t("votes", voters.length)}</span></div>
         ${!isT ? `<div class="author">
            ${o.authors.map((a) => {
              const pl = G.players[a]; const gmA = a === G.gm;
              // A `smug` mood used to fire here — the GM who just took the round
              // finally smirking about it, once the truth was out. It went with the
              // face: a rosette has no expression to wear. Nothing is lost, because
              // the steal is already announced in words on this same screen
              // (t("gmSteal")) — the more legible of the two channels, and the one
              // that survives greyscale and a 34 px chip.
              return `${badge({ color: pl.color, notch: voters.length, grow: true, tone: gmA ? "gm" : "" })}
                      <span>${t("by")} ${a === mySeat() && ownScreen() ? t("you") : esc(pl.name)}${gmA ? ` · <span style="color:var(--color-text-secondary-on-surface)">${t("gmDecoy")}</span>` : ""}</span>`;
            }).join("")}
          </div>` : ""}
       </div></div>`;
   }).join("")}
   </div>
   ${done && G.gmStole ? `<div class="banner gm">${skinOn() ? mkGavel(18, "pk-mark") : "😈"} ${t("gmSteal")}</div>` : ""}
   <div style="flex:1"></div>
   ${!isHost()
    // Online: only the game master paces the ceremony. Giving a client its own
    // advance button lets it run ahead of the room — the opposite of the synced
    // spectacle in PRD §10, and it desyncs until the next broadcast lands.
    ? `<p class="small" style="text-align:center">${t("shuffling")}</p>`
    : done
      ? `<button class="btn" id="toboard">${t("toBoard")}</button>`
      : `<button class="btn gm" id="revealnext">${hostIsBot ? t("skip") : t("tapReveal")}</button>`}`,
  { gm: userIsGm() || !ownScreen() });
  const tb = document.getElementById("toboard");
  if (tb) tb.onclick = goBoard;
  if (hadFocus) (document.getElementById("revealnext") || tb)?.focus();
  revealAnnounce(shown, done);
  const rn = document.getElementById("revealnext");
  if (rn) rn.onclick = () => {
    resetTimers(); doRevealStep();   // re-arms the beat clock itself
    if (ownScreen() && !userIsGm() && G.revealIdx < revealSeq().length) later(autoReveal, TUNING.REVEAL_BEAT_MS);
  };
};

/* Protokoll's minutes entry (spec §Components, 13). A bluff's LETTER is struck
   (Strykningen) and "Løgn" is set by its author; the proposal itself stays
   unstruck so the lie can still be re-read in the argument. The decoy is dashed
   asur with the gavel. The truth is the only entry in Gloock, inside a double
   segl rule, and the seal lands on it (Klubbeslaget). Only the entry that just
   arrived animates; the rest are resting markup. */
function pkEntry(o, isLast, order) {
  const voters = Object.entries(G.votes).filter(([, id]) => id === o.id).map(([v]) => G.players[+v]);
  const isT = o.kind === "truth";
  const gmA = !isT && o.authors.includes(G.gm);
  const kind = isT ? "truth" : (o.kind === "decoy" || gmA ? "decoy" : "bluff");
  const n = voters.length;
  const toks = voters.map((v) => dot(v.color, v.name)).join("");
  const label = esc(t("votersLabel", voters.map((v) => v.name).join(", ")));
  const who = o.authors.map((a) => {
    const pl = G.players[a];
    return `<span class="pk-who">${kind === "decoy" ? "" : `${t("by")} `}${dot(pl.color, pl.name)}${a === mySeat() && ownScreen() ? t("you") : esc(pl.name)}</span>`;
  }).join("");
  const verdict = isT
    ? `<span class="pk-verdict truth">${t("verdictCarried")}</span>`
    : kind === "decoy"
      ? `<span class="pk-verdict gm">${mkGavel(16)}${t("gmDecoy")}</span>`
      : `<span class="pk-verdict">${t("verdictStruck")}</span>`;
  const backers = n === 0 ? "" : `${isT ? `<span class="pk-vlabel">${t("foundIt")}</span>` : ""}<span class="pk-vtoks" role="group" aria-label="${label}">${toks}</span>`;
  // data-stamp: the word a look may stamp across a lie (Nattmøte's «LØGN»); unused by Protokoll.
  return `<div class="pk-ent ${kind}${isLast ? " enter" : ""}"${isT ? "" : ` data-stamp="${esc(t("stampLie"))}"`}>
     ${isT ? `<span class="pk-seal">${mkSeal(t("verdictCarried"), 76)}</span>` : ""}
     <span class="pk-ltr">${mkRoundel(o.letter, { struck: !isT })}</span>
     <div class="pk-ent-body">
       <p class="pk-ent-txt">${esc(o.text)}</p>
       <div class="pk-meta">${verdict}${isT ? "" : who}</div>
       ${pkTally(`${G.round}:${G.inOmkamp ? "o" : ""}:r:${o.id}`, n, Math.max(1, voteOrder().length), isLast ? 0 : order,
         { fmt: isT ? "votes" : "fooled", extra: backers })}
     </div></div>`;
}

/* The reveal, for a screen reader. Each beat is a visual event only, so it is
   spoken once through a polite .sr-live region that lives on <body>: shell()
   replaces #app wholesale, and a live region re-created with its text already
   inside is not announced. Keyed on round + beat so a re-render of the same
   beat (a net broadcast, a theme toggle) does not repeat it. */
let revealSaid = null;
function revealAnnounce(shown, done) {
  let el = document.getElementById("revealsr");
  if (!el) {
    el = document.createElement("div");
    el.id = "revealsr"; el.className = "sr-live";
    el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }
  const key = `${G.round}:${G.inOmkamp ? "o" : ""}:${shown.length}`;
  if (!shown.length || key === revealSaid) return;
  revealSaid = key;
  const o = shown[shown.length - 1];
  const n = Object.values(G.votes).filter((id) => id === o.id).length;
  let line;
  if (o.kind === "truth") line = t("revealSrTruth", o.letter, o.text.trim().replace(/[.!?…]+$/, ""), t("votes", n));
  else {
    const names = o.authors.map((a) => {
      const who = a === mySeat() && ownScreen() ? t("you") : G.players[a].name;
      return a === G.gm ? `${who}, ${t("gmDecoy")}` : who;
    }).join(", ");
    line = t("revealSr", o.letter, names, t("votes", n));
  }
  if (done && G.gmStole) line += ` ${t("gmSteal")}`;
  el.textContent = line;
}

function doRevealStep() {
  const seq = revealSeq();
  if (G.revealIdx >= seq.length) return;
  const isTruth = G.revealIdx === seq.length - 1;
  G.revealIdx++;
  botsReact(seq[G.revealIdx - 1]);
  if (isTruth) {
    play("truthReveal");
    if (G.gmStole) {
      setTimeout(() => play("gmSting"), 500);
      playCelebration("gm_steal_sting");
      if (!reduceMotion()) {                       // the villain veil pulses gmViolet + the room shakes
        const tint = document.createElement("div");
        tint.className = "gm-tint"; document.body.appendChild(tint);
        setTimeout(() => tint.remove(), 700);
        shakeScreen();
      }
    }
  }
  else {
    const o = seq[G.revealIdx - 1];
    const v = Object.values(G.votes).filter((id) => id === o.id).length;
    play("noseGrow", v);
  }
  armRevealClock();   // next beat's deadline must exist BEFORE we paint it
  render(); netPush();
}

function autoReveal() {
  if (U.screen !== "REVEAL") return;
  doRevealStep();
  if (G.revealIdx < revealSeq().length) later(autoReveal, TUNING.REVEAL_BEAT_MS);
  else later(goBoard, TUNING.REVEAL_TO_BOARD_MS);
}

function goBoard() {
  if (U.screen === "BOARD") return;
  resetTimers(); play("confirm");
  G.phase = "board";
  U.screen = "BOARD"; render(); netPush();
  // animateBoard mutates scores as it hops (see below). A broadcast mid-hop
  // would clobber a client halfway through its own identical animation, so the
  // room goes quiet until finishRound sends one authoritative state.
  NET.quiet = true;
  const pre = tavleLeadMs();
  setTimeout(() => animateBoard(pre), 400 + pre);
}

/* ---------- board ceremony ---------- */
function cellPos(i) { const row = Math.floor(i / 5); let col = i % 5; if (row % 2) col = 4 - col; return { row, col }; }

SCREENS.BOARD = () => {
  const T = G.target;
  const th = THEMES[U.theme].marks;
  const marks = {};
  marks[Math.floor(T / 3)] = th[0]; marks[Math.floor(2 * T / 3)] = th[1]; marks[T] = th[2];
  let cells = "";
  const tavle = tavleHtml();
  for (let i = 0; i <= T; i++) {
    const { row, col } = cellPos(i);
    cells += `<div class="space ${i === T ? "goal" : ""}" data-i="${i}" style="grid-row:${row + 1};grid-column:${col + 1}">
              ${i === 0 ? "▶" : i}${marks[i] ? `<span class="mark">${marks[i]}</span>` : ""}</div>`;
  }
  shell(`
   <h2>${t(tavle ? "boardTavle" : "board")}</h2><p class="sub">${t("boardSub", T)}</p>
   ${tavle
    // The card on the wall is the whole scene: the tallies are the score, so no pawn track under it.
    ? `<div class="ts-tavlewrap">${tavle}</div>`
    : `<div class="boardwrap"><svg class="track-path" id="trackpath" preserveAspectRatio="none"></svg><div class="board">${cells}</div><div id="pawns"></div></div>`}
   <div ${tavle ? 'class="sr-only"' : 'style="margin-top:10px"'}>
     ${G.players.map((p, i) => `<div class="scoreline">
        <span>${skinOn() ? dot(p.color, p.name) : `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${p.color}"></span>`}
        ${esc(p.name)} ${i === G.gm ? markGm(11) : ""} <span class="small">${markBacking(10)} ${p.backing}</span>
        ${G.deltas?.[i] ? `<b>+${G.deltas[i]}</b>` : ""}</span>
        <span id="sc${i}">${p.score} ${t("pts")}</span></div>`).join("")}
   </div>
   <div style="flex:1"></div>
   <button class="btn" id="nextbtn" ${G.awaitingNext ? "" : "disabled"}>${t("nextRound")}</button>`);
  placePawns();
  tavleSync();
  if (G.awaitingNext) {                  // re-render after the round already finished → keep it live
    const btn = document.getElementById("nextbtn");
    if (btn) btn.onclick = advanceRound;
  }
};

// A board space by target number — spaces carry data-i (drawBoard, :1146).
const spaceEl = (n) => document.querySelector(`.space[data-i="${n}"]`);

function pawnEl(i) {
  let el = document.getElementById("pw" + i);
  if (!el) {
    el = document.createElement("div");
    el.id = "pw" + i; el.className = "pawn";
    el.style.background = G.players[i].color;
    // The INITIAL, not a themed emoji. Two reasons, and the second is the one
    // that matters: emoji are full colour, so ♟/🥾/🚀 were three coloured blobs
    // sitting in a monochrome app. And DESIGN-DIRECTION.md §3 is explicit that
    // the rat is SECONDARY to name and marker for identity — with eight grey
    // pawns on one board, a letter is the only thing that reads at 31 px.
    // Same identity language as the chips (see dot()), so a player learns it once.
    el.textContent = String(G.players[i].name ?? "").trim().charAt(0).toUpperCase();
    el.setAttribute("aria-label", G.players[i].name ?? "");
    document.getElementById("pawns").appendChild(el);
  }
  return el;
}

function moveTo(i, space, offset) {
  const cell = document.querySelector(`.space[data-i="${Math.min(space, G.target)}"]`);
  if (!cell) return;
  const wrap = document.querySelector(".boardwrap").getBoundingClientRect();
  const r = cell.getBoundingClientRect();
  const el = pawnEl(i);
  el.style.left = (r.left - wrap.left + r.width / 2 - 15 + offset * 7) + "px";
  el.style.top = (r.top - wrap.top + r.height / 2 - 15 - offset * 5) + "px";
}

function placePawns() { if (!document.getElementById("pawns")) return; G.players.forEach((p, i) => moveTo(i, p.score, i)); markLeader(); drawTrack(); }

// Draw the winding route through the cell centers — reframes the board from a
// score list into a physical track. Stroke color is themed (themes.css).
function drawTrack() {
  const svg = document.getElementById("trackpath");
  const wrap = document.querySelector(".boardwrap");
  if (!svg || !wrap) return;
  const wr = wrap.getBoundingClientRect();
  svg.setAttribute("viewBox", `0 0 ${wr.width} ${wr.height}`);
  const pts = [];
  for (let i = 0; i <= G.target; i++) {
    const cell = document.querySelector(`.space[data-i="${i}"]`);
    if (!cell) continue;
    const r = cell.getBoundingClientRect();
    pts.push(`${(r.left - wr.left + r.width / 2).toFixed(1)},${(r.top - wr.top + r.height / 2).toFixed(1)}`);
  }
  svg.innerHTML = `<polyline points="${pts.join(" ")}" />`;
}

function markLeader() {
  if (!document.getElementById("pawns")) return;      // the wall card has no pawns
  const max = Math.max(...G.players.map((p) => p.score));
  G.players.forEach((p, i) => pawnEl(i).classList.toggle("leader", p.score === max && max > 0));
}

// Motion durations live in DesignSystem/tokens.json and reach us as CSS custom
// properties. Reading them back beats re-declaring the number in JS: the audit
// found 330 and 70 hardcoded here as silent duplicates of tokens that already
// held the same values, which is exactly how the two drift apart later.
function msToken(name, fallback) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  return Number.isFinite(n) ? (raw.endsWith("ms") || !raw.endsWith("s") ? n : n * 1000) : fallback;
}

function animateBoard(pre = 0) {
  const earners = G.players.map((_, i) => i).filter((i) => G.deltas?.[i] > 0);
  const lead = 300, gap = 250;
  const totalHops = earners.reduce((s, i) => s + G.deltas[i], 0);

  /* PRD §11 makes "board phase ≤ 20 s" a success criterion and tokens.json says
     the hop "compresses under the 20 s board cap" — but nothing read the cap, so
     a big round with several earners simply ran as long as it ran. Now the
     cadence is whatever fits: the ceremony keeps its shape and loses its
     slowness, rather than being truncated mid-hop. Floored at 90 ms because
     below that the squash-and-stretch stops reading as a hop at all. */
  const cap = msToken("--motion-dur-board-phase-cap", 20000);
  const want = msToken("--motion-dur-pawn-hop-cadence", 330);
  const budget = cap - lead - pre - gap * earners.length;
  const cadence = totalHops > 0
    ? Math.max(90, Math.min(want, Math.floor(budget / totalHops)))
    : want;

  let e = 0;
  const nextEarner = () => {
    if (e >= earners.length) return finishRound();
    const i = earners[e++];
    let steps = G.deltas[i];
    play("points");                    // one cha-ching as this player's points land
    const hop = () => {
      if (steps-- <= 0) { markLeader(); return setTimeout(nextEarner, gap); }
      const before = G.players[i].score;
      G.players[i].score++;
      const after = G.players[i].score;
      play("pawnHop");
      // DESIGN.md §3 gives every theme a ⅓ and a ⅔ landmark (coffee table and
      // grandfather clock · treeline and snowline · satellite and asteroid belt).
      // They were drawn on the board as emoji badges and then never fired.
      // Once per game each, on the FIRST pawn to pass them — a landmark you reach
      // twice is scenery, not a milestone.
      for (const frac of [1 / 3, 2 / 3]) {
        const at = Math.floor(G.target * frac);
        const key = "lm" + Math.round(frac * 100);
        if (at > 0 && before < at && after >= at && !G[key]) {
          G[key] = true;
          play("doubleHit");           // a small bright sparkle, not a celebration
          haptic("light");
          const el = spaceEl(at);
          if (el && !reduceMotion()) {
            el.classList.remove("landmark"); void el.offsetWidth; el.classList.add("landmark");
            setTimeout(() => el.classList.remove("landmark"), 900);
          }
        }
      }
      // Mål landmark: first pawn to reach the goal triggers the themed celebration.
      if (after >= G.target && !G.goalCelebrated) {
        G.goalCelebrated = true;
        playCelebration(LANDMARK_FOR[U.theme] ?? "celebration_salongen");
      }
      const track = !!document.getElementById("pawns");   // no pawns under the wall card
      if (track) moveTo(i, after, i);
      const el = track ? pawnEl(i) : null;
      if (el && !reduceMotion() && el.animate) {         // squash-stretch arc — the piece HOPS, not glides
        el.classList.add("hopping");               // rocket exhaust puff (rom theme)
        el.animate([
          { transform: "translateY(0) scale(1,1)" },
          { transform: "translateY(-16px) scale(.92,1.12)", offset: .5 },
          { transform: "translateY(0) scale(1.08,.92)", offset: .82 },
          { transform: "translateY(0) scale(1,1)" },
        ], { duration: cadence, easing: "cubic-bezier(0.34,1.405,0.64,1)" });  // never outlast its own cadence
        setTimeout(() => el.classList.remove("hopping"), cadence + 20);
        // Overtake: any stationary pawn this hop just passed does an indignant wobble.
        G.players.forEach((p, j) => {
          if (j !== i && before <= p.score && after > p.score) {
            const pj = pawnEl(j); pj.classList.remove("wobble"); void pj.offsetWidth; pj.classList.add("wobble");
            // Read the token the .wobble animation itself runs on. Hardcoding it
            // here means retuning the wobble silently leaves the class attached
            // (too short) or strips it mid-animation (too long).
            setTimeout(() => pj.classList.remove("wobble"), msToken("--motion-dur-overtake-wobble", 420));
            play("overtake");
          }
        });
      }
      const sc = document.getElementById("sc" + i);
      if (sc) sc.textContent = after + " " + t("pts");
      tavleSync(cadence);                  // the chair's pencil marks the same point on the wall
      setTimeout(hop, cadence);   // from the token, compressed to fit the 20 s cap
    };
    hop();
  };
  setTimeout(nextEarner, lead);
}

function finishRound() {
  G.deltas = null;
  NET.quiet = false;      // the hop chain is done; one authoritative state now

  if (G.inOmkamp) {
    // One sudden-death round only: highest tied participant wins, still-tied → shared.
    const result = omkampResolve({
      scores: G.preOmkampScores,
      participants: G.omkampParticipants,
      deltas: Object.fromEntries(G.players.map((p, i) => [i, p.score - G.preOmkampScores[i]])),
    });
    G.winnersIdx = result.winners; G.shared = result.shared;
    G.phase = "winner";
    U.screen = "WINNER"; play("truthReveal"); render(); netPush();
    return;
  }

  const scores = G.players.map((p) => p.score);
  const check = winCheck({ scores, round: G.round, playerCount: G.players.length, target: G.target });
  if (check.winners) {
    G.winnersIdx = check.winners; G.shared = check.winners.length > 1;
    G.phase = "winner";
    U.screen = "WINNER"; play("truthReveal"); render(); netPush();
    return;
  }
  if (check.omkamp) {
    G.inOmkamp = true;
    G.omkampParticipants = check.omkamp.participants;
    G.preOmkampScores = scores.slice();
    G.gm = check.omkamp.gm;
    G.phase = "omkamp";
    U.screen = "OMKAMP"; play("gmSting"); render(); netPush();
    return;
  }
  G.awaitingNext = true;                 // survives topbar re-renders (mute/theme) — no soft-lock
  netPush();                             // clients need the final scores + the armed Next
  const btn = document.getElementById("nextbtn");
  if (!btn) return;
  btn.disabled = false;
  btn.onclick = advanceRound;
}

function advanceRound() { G.gm = (G.gm + 1) % G.players.length; newRound(); }

/* ---------- omkamp intro (PRD §5.4 — not in the frozen demo) ---------- */
SCREENS.OMKAMP = () => {
  const names = G.omkampParticipants.map((i) => G.players[i].name).join(" & ");
  shell(`
   <div style="flex:1;display:flex;flex-direction:column;justify-content:center;text-align:center;">
     <div class="banner gm">${skinOn() ? mkGavel(18, "pk-mark") : "⚔️"} ${t("omkamp")}</div>
     <h1>${esc(names)}</h1>
     <p class="sub">${t("omkampSub", esc(names))}</p>
     <p class="small">${markGm(11)} ${esc(G.players[G.gm].name)}</p>
   </div>
   <button class="btn gm" id="startomkamp">${t("next")}</button>`);
  document.getElementById("startomkamp").onclick = () => newRound();
};

/* ---------- winner ---------- */
SCREENS.WINNER = () => {
  settleRating();       // first, so the rating line and the player cards below are current
  const winners = (G.winnersIdx ?? []).map((i) => G.players[i]);
  // Anyone with a track record to show gets their name as a button to their card.
  const wcard = (i) => {
    const p = G.players[i]; if (!p || p.kind === "bot") return null;
    const peer = NET.peers.find((x) => x.pid === p.pid);
    const roster = U.mode === "hotseat" ? PROFILE.roster?.[ratingRosterKey(p.name)] : null;
    return pcardFor({ pid: p.pid, name: p.name, seat: i, spec: seatAv(i), card: peer?.card, roster });
  };
  const liar = [...G.players].sort((a, b) => b.backing - a.backing)[0];
  shell(`
   <div style="flex:1;display:flex;flex-direction:column;justify-content:center;text-align:center;">
     <div style="display:flex;justify-content:center;margin-bottom:4px">${skinOn() ? mkCrown(44, "pk-win-crown") : markRosette(38)}</div>
     <h1 class="hero-title">${G.shared ? t("shared") : t("winner", esc(winners[0]?.name ?? ""))}</h1>
     <p class="sub">${t("restOfYou")}</p>
     ${liar.backing > 0 ? `<div class="card backing-card award">
       ${badge({ color: liar.color, size: 48, notch: liar.backing, grow: true, tone: "gold", name: liar.name })}
       <span class="award-text">
         <span class="eyebrow">${t("topBackingTitle")}</span>
         <span class="award-name">${esc(liar.name)}</span>
         <span class="small">${t("topBackingDetail", esc(liar.name), liar.backing)}</span>
       </span>
       <span class="backing-fx" id="backingfx"></span></div>` : ""}
     <ol class="standings" aria-label="${t("standingsLabel")}">${G.players.map((p, i) => ({ p, i })).sort((a, b) => b.p.score - a.p.score).map(({ p, i }) => {
        const won = (G.winnersIdx ?? []).includes(i);
        return `
        <li class="scoreline${won ? " win" : ""}"><span>${dot(p.color, p.name)} ${wcard(i) ? `<button type="button" class="linkbtn pname" data-wcard="${i}" aria-label="${esc(t("pcardOpen", p.name))}">${esc(p.name)}</button>` : esc(p.name)}${won ? ` ${markWin(12)}` : ""}</span><span>${p.score} ${t("pts")}</span></li>`;
      }).join("")}</ol>
     ${G.ratingMine === undefined ? "" : `<p class="small" style="margin-top:10px">${t("ratingDelta", G.ratingMine)} · ${t("ryLabel")} ${ratingRy(PROFILE)} · ${esc(ratingTier(ratingRy(PROFILE), U.lang))}</p>`}
   </div>
   ${onlineAgainHtml()}`);
  app.querySelectorAll("[data-wcard]").forEach((b) => b.onclick = () => pcardOpen(wcard(Number(b.dataset.wcard)), b));
  wakeOff();          // the game is over; stop holding the screen awake
  // Celebration fires once per game (guard survives mute/theme re-renders).
  if (!G.celebrated) {
    G.celebrated = true;
    play("win");                                   // triumphant fanfare
    if (window.lottie && !reduceMotion()) {
      playCelebration("confetti_win");
      mountLottie(document.getElementById("backingfx"), "rosette_shimmer");
    } else if (!reduceMotion()) {
      confetti();   // CSS fallback when lottie-web is unavailable
    }
  }
  bindAgain();
};

/* THE LOOP. Offline this is unchanged — one button back to setup.

   Online, the room keeps running and the WINNER chooses: length and board, then
   go. Everyone else is told whose choice they are waiting on, because a screen
   that simply sits there after a game ends is indistinguishable from one that
   has crashed. The winner is usually not the host, so the choice travels as an
   intent the host applies — see netStartNextGame. */
function iWon() {
  return (G?.winnersIdx ?? []).includes(mySeat());
}

function onlineAgainHtml() {
  if (!online()) return `<button class="btn" id="replay">${t("playAgain")}</button>`;
  if (!iWon()) {
    const w = G.players[(G.winnersIdx ?? [])[0]];
    return `<p class="small" style="text-align:center;margin:0 0 6px">${t("againWaiting", esc(w?.name ?? "?"))}</p>`;
  }
  return `<p class="small" style="text-align:center;margin:0 0 6px">${t("againYours")}</p>
   <div class="seg">${[["kort", 8], ["std", 15], ["mara", 25]].map(([k, v]) => `
     <button class="${U.target === v ? "on" : ""}" data-again-target="${v}">${t(k)}</button>`).join("")}</div>
   <div class="seg">${Object.keys(THEMES).map((th) => `
     <button class="${U.theme === th ? "on" : ""}" data-again-theme="${th}">${t(THEMES[th].nameKey)}</button>`).join("")}</div>
   <button class="btn" id="replay">${t("againGo")}</button>`;
}

function bindAgain() {
  app.querySelectorAll("[data-again-target]").forEach((b) => b.onclick = () => {
    U.target = Number(b.dataset.againTarget); play("toggle"); render();
  });
  app.querySelectorAll("[data-again-theme]").forEach((b) => b.onclick = () => {
    U.theme = b.dataset.againTheme; play("toggle"); render();
  });
  const go = document.getElementById("replay");
  if (!go) return;
  go.onclick = () => {
    play("confirm");
    if (!online()) {
      resetTimers();
      const keep = { lang: U.lang, mode: U.mode, names: U.names.slice(), uname: U.uname, target: U.target, theme: U.theme, botCount: U.botCount, myPid: U.myPid };
      U = Object.assign(freshUi(), keep, { screen: "SETUP" });
      render();
      return;
    }
    if (isHost()) { netStartNextGame(U.target, U.theme); return; }
    NET.send({ t: "again", pid: U.myPid, target: U.target, theme: U.theme });
  };
}

/* ---------- online rooms (PRD §2.1) ----------
   Two rules, and everything else follows from them:
     1. Only the host advances the game. Clients send intents and render.
     2. State leaves the host only through netProject (net.js).
   Because the host broadcasts whole (redacted) state and render() already draws
   everything from state, a client needs no reconciliation — it swaps G and
   re-renders. The screen it lands on is DERIVED from that state, not sent, so a
   dropped or reordered message can't strand anyone on the wrong screen. */

// Which screen this seat should be looking at, given what the room is doing.
function screenForSeat(g, seat) {
  // No chair yet — waiting in G.pendingSeats for the next round. Without this
  // the bluffing case falls all the way through to "BLUFF" (seat -1 is not the
  // gm, is not in timedOut, has no entry in bluffs) and hands a watcher an input
  // screen whose submission the host throws away: the unwinnable box the comment
  // below is about. They watch on the same screens a benched player does.
  if (!Number.isInteger(seat) || seat < 0) {
    switch (g.phase) {
      case "bluffing": return "WAIT";
      case "voting": return "VOTEWAIT";
      case "reveal": return "REVEAL";
      case "board": return "BOARD";
      case "omkamp": return "OMKAMP";
      case "winner": return "WINNER";
      default: return "GM_INTRO";
    }
  }
  switch (g.phase) {
    case "card": return "GM_INTRO";
    // timedOut has to be consulted here, not just "did they submit". Otherwise the
    // next broadcast puts a player who missed the deadline (or joined late) back on
    // an input screen whose submission the host will reject — an unwinnable box.
    case "bluffing":
      if (seat === g.gm) return "GM_DASH";
      if (g.timedOut?.bluff?.includes(seat)) return "WAIT";
      return g.bluffs?.[seat] !== undefined || (g.bluffsIn ?? []).includes(seat) ? "WAIT" : "BLUFF";
    case "voting":
      if (g.timedOut?.vote?.includes(seat)) return "VOTEWAIT";
      return seat === g.gm || g.votes?.[seat] !== undefined ? "VOTEWAIT" : "VOTE";
    case "reveal": return "REVEAL";
    case "board": return "BOARD";
    case "omkamp": return "OMKAMP";
    case "winner": return "WINNER";
    default: return "GM_INTRO";
  }
}

// Host: push the room forward. Called after any state change worth sharing.
function netPush() {
  if (!online() || !isHost() || !G) return;
  netBroadcastState(G, U);
}

// Host: accept an intent from a client. Every one is re-judged here — the host's
// clock decides what is late, not the sender's (a client could lie about either).
function netOnClientMessage(msg, conn) {
  if (!G || !isHost()) return;
  let seat = G.players.findIndex((p) => p.pid === msg.pid);
  // A hello with no seat means someone arrived after startGame(). Either the door
  // is still open and we seat them, or we say so plainly and let them go play
  // bots — never the old silent return, which stranded them on LOBBY_WAIT.
  if (seat < 0) {
    if (msg.t !== "hello") return;
    const r = netSeatLate(msg);
    if (!r.ok) { NET.sendTo(msg.pid, { t: "bye", reason: r.reason }); return; }
    seat = r.seat;
    netBroadcastLobby();
    netPush();
    render();
    return;
  }
  switch (msg.t) {
    case "bluff": {
      if (G.phase !== "bluffing") return;
      if (G.timedOut.bluff.includes(seat) || G.bluffs[seat] !== undefined) return;  // late or duplicate
      if (!isValidBluff(msg.text)) return;
      G.bluffs[seat] = String(msg.text).slice(0, 140).trim();
      play("tickIn"); botTickUI(seat); netPush(); maybeAllBluffsIn();
      return;
    }
    case "vote": {
      if (G.phase !== "voting") return;
      if (G.timedOut.vote.includes(seat) || G.votes[seat] !== undefined) return;
      const visible = visibleOptionsFor(G.options ?? [], seat);
      if (!visible.some((o) => o.id === msg.option)) return;   // not an option they may pick
      G.votes[seat] = msg.option;
      play("voteCast");
      if (U.screen === "VOTEWAIT") render();
      netPush(); maybeAllVotesIn();
      return;
    }
    // A face is not a move: no phase check beyond "a round is on", no clock, and
    // the engine never sees it. Still re-judged: only a known face is accepted.
    case "face": {
      if (!TS_FACES.includes(msg.face)) return;
      applyFace(seat, msg.face);
      return;
    }
    // Another game, in the same room. Only a WINNER may ask — the winner-picks
    // rule is the reward, and without the check any client could restart a game
    // the moment it ended. Still an INTENT: the host applies it, because only
    // the host advances the game (rule 1). A second authority here would be the
    // one place two devices could disagree about what round it is.
    case "again": {
      if (G.phase !== "winner") return;
      if (!(G.winnersIdx ?? []).includes(seat)) return;
      netStartNextGame(msg.target, msg.theme);
      return;
    }
    default: return;
  }
}

/* Start the NEXT game in the same room. Not a reset: the connections, the
   ratings and the roster all survive — only the board state is new.

   Bots refill whatever the humans do not cover, which is what keeps the open
   room playable when people drift away between games. Reads NET.peers fresh
   rather than reusing U.names, so anyone who arrived during the winner screen
   is dealt in and anyone who left is not left holding a ghost seat. */
function netStartNextGame(target, theme) {
  if (!isHost()) return;
  const humans = NET.peers.filter((p) => p.connected);
  const want = Math.max(NET_CONFIG.MIN_PLAYERS, humans.length + 1);
  const bots = botNamesFor(U.lang, want - humans.length, humans.map((p) => p.name));
  U.names = [...humans.map((p) => p.name), ...bots].slice(0, NET_CONFIG.MAX_PLAYERS);
  U.netSeats = humans.map((p) => p.pid);
  if (Number.isFinite(target)) U.target = target;
  if (theme) U.theme = theme;
  resetTimers();
  startGame();
}

// Client: adopt what the host says. This is the whole client-side game loop.
function netOnHostState(msg) {
  if (!msg.g) return;
  const facesBefore = G?.faces ?? {};
  const firstState = !G;
  G = msg.g;
  tsToastChanges(facesBefore, G.faces ?? {});
  if (firstState) avWarmGame();
  // A client never walked through mode selection, so U.mode is still null and
  // ownScreen() would report false — which shows it a GM's "Neste" button it must
  // not have, and routes it down the hotseat handover path. Online IS the
  // party-shaped flow; say so the moment the first state lands.
  U.mode = "party";
  // The bluff and vote screens render "whose turn is it" from U.cur, which only
  // the host advances. On a client that must simply mean "me" — otherwise your
  // own answer screen wears the game master's name and colour.
  U.cur = mySeat();
  if (G.theme) U.theme = G.theme;   // everyone sits at the same table
  NET.skewMs = clockSkew(msg.t0 ?? Date.now());
  // -1, not mySeat(), when we have no chair: mySeat() floors to 0 for hotseat and
  // would route a watcher onto seat 0's screen. screenForSeat handles -1.
  const seat = seatless() ? -1 : mySeat();
  const next = screenForSeat(G, seat);
  // Never yank someone off a screen they're mid-input on unless the phase moved.
  const typing = U.screen === "BLUFF" && next === "BLUFF";
  if (!typing) U.screen = next;
  // Clients paint the countdown but never fire it (net.js / clock.js).
  if (G.deadline && G.timers?.on) {
    clockArm({ ...G.deadline, skewMs: NET.skewMs, onTick: ckPaint, onExpire: null });
  } else clockClear();
  render();
}

function netHandle(msg, conn) {
  if (!msg?.t) return;
  if (isHost()) { netOnClientMessage(msg, conn); return; }
  // The host renamed us because our id collided with someone already seated
  // (a shared browser profile). Adopt it, or we'd never find our own seat.
  if (msg.t === "rebind") { U.myPid = msg.pid; NET.myPid = msg.pid; return; }
  if (msg.t === "state") { netOnHostState(msg); return; }
  if (msg.t === "ratings") { netApplyRatings(msg); return; }
  // "over"/"full" are not connection failures — the room simply said no. Send
  // them back to JOIN with the real reason and the play-vs-bots way out, rather
  // than to CONNLOST, which offers a reconnect that will never succeed.
  // ("started" was the old three-minute refusal and no longer exists: the door
  // stays open until the game is won. Kept in the test below only as a guard
  // that a stale host cannot strand a new client on an unmapped reason.)
  if (msg.t === "bye") {
    if (msg.reason === "over" || msg.reason === "started" || msg.reason === "full") {
      NET.close?.();
      U.joinError = msg.reason === "full" ? "joinFailFull" : "joinFailOver";
      U.joining = false; U.screen = "JOIN"; render();
      return;
    }
    netFail("host-gone");
    return;
  }
}

function netFail(reason) {
  // The open room has no single host to lose. When the one holding the
  // well-known id leaves, whoever is left races for it after a RANDOMISED
  // wait — fixed backoffs would have every orphan collide on the claim and all
  // but one destroy their peer for nothing.
  //
  // The round in flight cannot be rescued and we do not pretend otherwise: only
  // the host ever held card.truth, clients hold the redacted netProject view,
  // and that asymmetry is exactly what makes online play safe. So the honest
  // recovery is a NEW game, announced as such.
  if (U.openRoom && reason === "host-gone") {
    NET.close?.();
    U.joinError = null;
    U.screen = "LOBBY_WAIT";
    U.reclaiming = true;
    render();
    later(() => { U.reclaiming = false; netDoOpen(); }, netReclaimDelay());
    return;
  }
  NET.error = reason;
  U.screen = "CONNLOST";
  U.lostAt = Date.now();
  render();
}

// Host: seat everyone and start. Bots fill any empty chairs, which is what makes
// the room playable with two friends instead of demanding five.
//
// Called from screen 06, NOT from the lobby: the online path used to jump
// straight into the game, so a host silently got 15 points / Salongen / default
// deadlines and was never asked. Hosting IS choosing those things. Seats are
// read here rather than in the lobby so someone who joins while the host is
// still picking a board still gets a chair.
function netStartRoom() {
  const humans = NET.peers.filter((p) => p.connected);
  const botNames = botNamesFor(U.lang, U.botCount, humans.map((p) => p.name));
  U.names = [...humans.map((p) => p.name), ...botNames].slice(0, NET_CONFIG.MAX_PLAYERS);
  U.mode = "party";                       // same screens as practice; the seats differ
  U.netSeats = humans.map((p) => p.pid);  // startGame reads this to seat real peers
  startGame();
}

// Posed fixtures supply their own roster/code (fixtures.js cannot import net.js),
// so the lobby screens are reviewable in the gallery with no network at all.
const lobbyRoster = () => U.fxRoster ?? NET.peers;
const lobbyRoom = () => U.fxRoom ?? NET.roomCode;
const lobbyHostName = () => lobbyRoster()[0]?.name || null;
// Each person in the lobby wears their look (Protokoll) and shows their Ry; a tap opens their card.
function lobbyFace(p, i) { return skinOn() ? avSlot({ spec: avParse(p.av) ? p.av : null, seat: i, size: 22 }) : dot(AVA[i], p.name); }
function lobbyRy(p) { return p.pid === U.myPid ? ratingRy(PROFILE) : (ratingCardClean(p.card)?.ry ?? (p.rating ? ratingRy({ rating: p.rating, games: p.games }) : null)); }
function bindLobbyCards() {
  app.querySelectorAll("[data-pcard]").forEach((b) => b.onclick = () => {
    const i = Number(b.dataset.pcard); const p = lobbyRoster()[i]; if (!p) return;
    pcardOpen(pcardFor({ pid: p.pid, name: p.name, seat: i, spec: avParse(p.av) ? p.av : null, card: p.card ?? { ry: lobbyRy(p), rated: p.games, played: p.games } }), b);
  });
}

SCREENS.HOST_LOBBY = () => {
  const roster = lobbyRoster();
  const link = netShareLink(lobbyRoom());
  const total = roster.filter((p) => p.connected).length + U.botCount;
  const need = Math.max(0, NET_CONFIG.MIN_PLAYERS - total);
  shell(`
   <h2>${t("lobbyTitle")}</h2>
   <div class="card" style="text-align:center">
     <span class="eyebrow">${t("lobbyCode")}</span>
     <div class="word" style="--len:${wordLen(lobbyRoom() ?? "…")};font-size:40px;letter-spacing:6px">${esc(lobbyRoom() ?? "…")}</div>
     ${link ? `<button class="btn secondary" id="copylink" style="margin-top:10px">${t("lobbyCopy")}</button>` : ""}
     <p class="small" style="margin:8px 0 0">${t("lobbyShareHint")}</p>
   </div>
   <div class="card">
     <b>${t("lobbyPlayers", roster.filter((p) => p.connected).length)}</b>
     <div class="chiprow" style="margin-top:8px">${roster.map((p, i) => `
       <button type="button" class="pchip pchip-btn ${p.connected ? "done" : ""}" data-pcard="${i}" aria-label="${esc(t("pcardOpen", p.name))}">${lobbyFace(p, i)}${esc(p.name)}
         ${p.pid === U.myPid ? `· ${t("lobbyHost")}` : ""}${p.connected ? "" : `· ${t("lobbyOffline")}`}
         ${lobbyRy(p) ? `<span class="ratingpill">${lobbyRy(p)}</span>` : ""}</button>`).join("")}</div>
   </div>
   <label class="fieldlabel" for="hostname">${t("joinName")}</label>
   <input type="text" id="hostname" maxlength="14" placeholder="${t("namePh")}" value="${esc(U.uname ?? "")}">
   <h2>${t("lobbyBots")}</h2>
   <div class="seg">${[0, 1, 2, 3].map((n) => `
     <button class="${U.botCount === n ? "on" : ""}" data-bots="${n}">${n}</button>`).join("")}</div>
   ${need ? `<p class="small">${t("lobbyNeed", need)}</p>` : ""}
   <div style="flex:1"></div>
   <p class="small" style="text-align:center;margin:0 0 8px">${t("lobbyLateWindow")}</p>
   <button class="btn" id="startroom" ${need ? "disabled" : ""}>${t("lobbyStart")}</button>
   <button class="linkbtn" id="tojoin">${t("lobbyJoinInstead")}</button>`);
  const cp = document.getElementById("copylink");
  if (cp) cp.onclick = async () => {
    try { await navigator.clipboard.writeText(link); cp.textContent = t("lobbyCopied"); play("confirm"); }
    catch { cp.textContent = link; }   // clipboard blocked → show it so it can be copied by hand
  };
  const hn = document.getElementById("hostname");
  if (hn) hn.oninput = () => {
    // Live, because everyone else in the lobby is looking at this name.
    U.uname = hn.value;
    const me = NET.peers.find((x) => x.pid === U.myPid);
    if (me) { me.name = hn.value || "?"; netBroadcastLobby(); }
  };
  app.querySelectorAll("[data-bots]").forEach((b) => b.onclick = () => { U.botCount = Number(b.dataset.bots); play("toggle"); render(); });
  bindLobbyCards();
  document.getElementById("startroom").onclick = () => {
    PROFILE = { ...PROFILE, name: U.uname || PROFILE.name };
    profileSave();
    // On to game setup — length, board, deadlines. The room keeps filling
    // behind this screen; seats are taken when the host actually starts.
    U.mode = "party";
    U.screen = "SETUP"; play("confirm"); render();
  };
  document.getElementById("tojoin").onclick = () => { U.screen = "JOIN"; play("back"); render(); };
};

SCREENS.LOBBY_WAIT = () => {
  shell(`
   <h2>${lobbyHostName() ? t("lobbyRoomOf", esc(lobbyHostName())) : t("lobbyWaiting")}</h2>
   <div class="card" style="text-align:center">
     <span class="eyebrow">${t("lobbyCode")}</span>
     <div class="word" style="--len:${wordLen(lobbyRoom() ?? "…")};font-size:32px;letter-spacing:5px">${esc(lobbyRoom() ?? "…")}</div>
   </div>
   <div class="card">
     <div class="chiprow">${lobbyRoster().map((p, i) => `
       <button type="button" class="pchip pchip-btn ${p.connected ? "done" : ""}" data-pcard="${i}" aria-label="${esc(t("pcardOpen", p.name))}">${lobbyFace(p, i)}${esc(p.name)}
         ${p.pid === U.myPid ? `· ${t("lobbyYou")}` : ""}
         ${lobbyRy(p) ? `<span class="ratingpill">${lobbyRy(p)}</span>` : ""}</button>`).join("")}</div>
     <p class="small" style="margin:8px 0 0">${t("lobbyWaitingSub")}</p>
   </div>
   <div style="flex:1;display:flex;align-items:center;justify-content:center;">
     ${badge({ color: AVA[0], size: 60, bob: true, name: lobbyRoster()[0]?.name ?? "" })}
   </div>`);
  bindLobbyCards();
};

/* The gate. Returns true when it has taken the screen over, so every caller
   reads as `if (authGate(mode)) return;`.

   THREE conditions, and the middle one is the load-bearing one. A player is only
   stopped when the mode is networked, a provider is actually configured, AND
   there is no session. Until AUTH-SETUP.md is finished AUTH_CONFIG is empty and
   this is a no-op, so the game ships and plays exactly as it does today instead
   of putting up a login screen that cannot possibly succeed. An auth wall in
   front of an unconfigured backend is the one failure with no way out of it. */
function authGate(mode) {
  if (!authRequired(mode) || !authConfigured() || AUTH.status === "signed-in") return false;
  U.screen = "SIGNIN"; render();
  return true;
}

SCREENS.SIGNIN = () => {
  const busy = AUTH.status === "pending";
  const has = (p) => AUTH_CONFIG.PROVIDERS.includes(p);
  shell(`
   <h2>${t("signinTitle")}</h2>
   <p class="small" style="margin:-2px 0 14px">${t("signinSub")}</p>
   ${AUTH.error ? `<div class="banner" style="background:var(--color-timer-urgent)">${t(AUTH.error)}</div>` : ""}
   ${has("google") ? `<button class="btn" id="sigoogle" ${busy ? "disabled" : ""}>${t("signinGoogle")}</button>` : ""}
   ${has("apple") ? `<button class="btn secondary" id="siapple" ${busy ? "disabled" : ""}>${t("signinApple")}</button>` : ""}
   ${busy ? `<p class="small" style="text-align:center">${t("signinPending")}</p>` : ""}
   <div style="flex:1"></div>
   <p class="small" style="text-align:center;margin:0 0 8px">${t("signinPrivacy")}</p>
   <button class="linkbtn" id="sihotseat">${t("signinHotseat")}</button>`);

  const g = document.getElementById("sigoogle");
  if (g) g.onclick = () => { play("confirm"); authSignIn("google"); render(); };
  const a = document.getElementById("siapple");
  if (a) a.onclick = () => { play("confirm"); authSignIn("apple"); render(); };

  // Always an exit, the same principle as joinPlayBots on a failed join: there
  // is a whole game here that needs no account and no network, and a sign-in
  // screen must never be a dead end for someone who just wants to play.
  document.getElementById("sihotseat").onclick = () => {
    U.mode = "hotseat"; U.screen = "PLAYERS"; play("back"); render();
  };
};

/* The front door for "Spill med venner" — one screen, both ends of the code.

   It exists because the menu used to host outright. Two friends tapping the same
   button each opened their own empty room and waited for the other; the mode had
   no entrance. Creating and joining are the same size here on purpose: the
   player who was sent a code is not a lesser case than the player who made one,
   and burying "join" as a text link under the lobby is what hid it before.

   The name is asked ONCE, here, and both doors carry it. netDoHost() never asked,
   so a host reached their own lobby as "?" and everyone in the room saw a
   question mark where the organiser should be. A party game where the roster
   cannot name you looks broken before the first word is dealt, so a name is
   required rather than defaulted — it is one field, and it is the whole point.

   NO .card WRAPPERS, and that is not a style preference. The first draft grouped
   each door in a .card, which measured at 1.00:1: .card paints
   var(--color-surface) and .btn paints var(--color-action), and in this
   monochrome palette both resolve to #16161A. The primary button vanished into
   the panel behind it and only its label survived. Buttons live on the page
   background in every other screen for exactly this reason; section <h2>s carry
   the grouping instead, the way SETUP separates Spillengde from Brett. */
SCREENS.FRIENDS = () => {
  const name = (U.uname ?? PROFILE.name ?? "").trim();
  const ready = name.length > 0 && !U.joining;
  const code = (U.joinCode ?? "").trim();
  shell(`
   <h2>${t("friendsTitle")}</h2>
   <label class="fieldlabel" for="fname">${t("joinName")}</label>
   <input type="text" id="fname" maxlength="14" placeholder="${t("namePh")}"
          value="${esc(U.uname ?? PROFILE.name ?? "")}" autocomplete="nickname">
   ${U.joinError ? `<div class="banner" style="background:var(--color-timer-urgent)">${t(U.joinError)}</div>` : ""}

   <h2>${t("friendsHostTitle")}</h2>
   <p class="small" style="margin:-2px 0 10px">${t("friendsHostSub")}</p>
   <button class="btn" id="dohost" ${ready ? "" : "disabled"}>${t("friendsHostGo")}</button>

   <h2>${t("friendsJoinTitle")}</h2>
   <p class="small" style="margin:-2px 0 10px">${t("friendsJoinSub")}</p>
   <input type="text" id="fcode" maxlength="10" autocapitalize="characters" autocomplete="off"
          placeholder="${t("joinCode")}" value="${esc(U.joinCode ?? "")}"
          style="text-transform:uppercase;letter-spacing:4px;font-weight:700">
   <button class="btn secondary" id="dojoin" ${ready && code.length >= 4 ? "" : "disabled"}>
     ${U.joining ? t("joinConnecting") : t("joinGo")}</button>

   <h2>${t("friendsBotsTitle")}</h2>
   <p class="small" style="margin:-2px 0 10px">${t("friendsBotsSub")}</p>
   <button class="btn secondary" id="dobots">${t("friendsBotsGo")}</button>
   <div style="flex:1"></div>`);

  // Both fields re-render on input because two buttons watch them. Cheap: this
  // screen holds no game state and nothing here is mid-animation.
  const nm = document.getElementById("fname");
  nm.oninput = () => { U.uname = nm.value; render(); nm.focus(); };
  const cd = document.getElementById("fcode");
  cd.oninput = () => { U.joinCode = cd.value.toUpperCase(); render(); cd.focus(); };

  document.getElementById("dohost").onclick = () => netDoHost();
  document.getElementById("dojoin").onclick = () => netDoJoin();
  // A demo with nobody else in the room: the same own-screen game over loopback,
  // bots in the other seats (PRD §4 practice). No broker, so it also works offline
  // and inside the claude.ai Artifact, where WebRTC is not available.
  document.getElementById("dobots").onclick = () => {
    netLoopback(); U.mode = "party"; U.partyFrom = "FRIENDS";
    if (!(U.botCount >= 2 && U.botCount <= 5)) U.botCount = 3;
    U.screen = "PARTYSETUP"; play("confirm"); render();
  };
};

SCREENS.JOIN = () => {
  const err = U.joinError;
  shell(`
   <h2>${t("joinTitle")}</h2>
   <label class="fieldlabel" for="jcode">${t("joinCode")}</label>
   <input type="text" id="jcode" maxlength="10" autocapitalize="characters" autocomplete="off"
          placeholder="${t("joinCode")}" value="${esc(U.joinCode ?? "")}"
          style="text-transform:uppercase;letter-spacing:4px;font-weight:700">
   <label class="fieldlabel" for="jname">${t("joinName")}</label>
   <input type="text" id="jname" maxlength="14" placeholder="${t("joinName")}" value="${esc(U.uname ?? "")}">
   ${err ? `<div class="banner" style="background:var(--color-timer-urgent)">${t(err)}</div>` : ""}
   ${U.joining ? `<p class="small">${t("joinConnectingTo", esc((U.joinCode ?? "").toUpperCase()))}</p>` : ""}
   <div style="flex:1"></div>
   <button class="btn" id="dojoin" ${U.joining ? "disabled" : ""}>${t("joinGo")}</button>
   <button class="linkbtn" id="joinbots">${t("joinPlayBots")}</button>`);
  document.getElementById("jcode").oninput = (e) => { U.joinCode = e.target.value.toUpperCase(); };
  document.getElementById("jname").oninput = (e) => { U.uname = e.target.value; };
  document.getElementById("dojoin").onclick = () => netDoJoin();
  document.getElementById("joinbots").onclick = () => {
    // Always an exit. A broker outage or a hostile network must never be a dead
    // end — there is a whole game here that needs no network at all.
    netLoopback(); U.mode = "party"; U.partyFrom = null; U.screen = "PARTYSETUP"; play("back"); render();
  };
};

SCREENS.CONNLOST = () => {
  const left = U.fxLostLeft !== undefined
    ? U.fxLostLeft * 1000
    : Math.max(0, NET_CONFIG.RECONNECT_MS - (Date.now() - (U.lostAt ?? 0)));
  const hostGone = NET.error === "host-gone";
  shell(`
   <h2>${t("lostTitle")}</h2>
   <div class="card">
     <p>${hostGone ? t("lostHostGone") : t("lostSub", `<span id="lostsec">${Math.ceil(left / 1000)}</span>`)}</p>
   </div>
   <div style="flex:1"></div>
   ${hostGone ? "" : `<button class="btn" id="retrynow">${t("lostRetry")}</button>`}
   <button class="btn secondary" id="tohotseat">${t("lostHotseat")}</button>`);

  /* The number used to be computed once at render and never again, so a player
     watched a frozen "30" and had no idea whether reconnecting was still being
     attempted. Surgical, like ckPaint: writes one textContent, never render() —
     this screen owns a live text field and a re-render would fight the buttons.
     Not on the shared clock interval because that one is scoped to phase
     deadlines and this is not a phase. */
  const secEl = document.getElementById("lostsec");
  if (secEl && U.fxLostLeft === undefined) {
    const tick = setInterval(() => {
      if (!document.getElementById("lostsec") || U.screen !== "CONNLOST") { clearInterval(tick); return; }
      const s = Math.max(0, Math.ceil((NET_CONFIG.RECONNECT_MS - (Date.now() - (U.lostAt ?? 0))) / 1000));
      secEl.textContent = String(s);
      if (s === 0) clearInterval(tick);
    }, 500);
  }

  const r = document.getElementById("retrynow");
  if (r) r.onclick = () => { NET.reconnect?.(); play("confirm"); };
  document.getElementById("tohotseat").onclick = () => {
    // The last broadcast state is still in G, so the room can finish the game on
    // one screen instead of losing the evening. A free benefit of full-state.
    netLoopback(); U.mode = "hotseat";
    U.screen = G ? screenForSeat(G, 0) : "HOME";
    play("confirm"); render();
  };
};

function netDoJoin() {
  const code = (U.joinCode ?? "").trim().toUpperCase();
  if (code.length < 4) { U.joinError = "joinFailNoRoom"; render(); return; }
  if (typeof globalThis.Peer !== "function") { U.joinError = "netNoPeer"; render(); return; }
  U.joining = true; U.joinError = null; render();
  PROFILE = { ...PROFILE, name: U.uname || PROFILE.name };
  profileSave();
  netJoin({
    code, pid: U.myPid, name: U.uname || PROFILE.name || "?", profile: netProfile(),
    onMessage: netHandle,
    onPeerChange: () => { if (U.screen === "LOBBY_WAIT") render(); },
    onReady: () => { U.joining = false; U.screen = "LOBBY_WAIT"; play("confirm"); render(); },
    onError: (reason) => {
      U.joining = false;
      if (U.screen === "LOBBY_WAIT" || G) { netFail(reason); return; }
      U.joinError = reason === "no-room" ? "joinFailNoRoom"
        : reason === "timeout" ? "joinFailTimeout" : "joinFailGeneric";
      render();
    },
  });
}

function netDoHost() {
  if (typeof globalThis.Peer !== "function") { U.joinError = "netNoPeer"; U.screen = "JOIN"; render(); return; }
  PROFILE = { ...PROFILE, name: U.uname || PROFILE.name };
  U.botCount = 2;                 // two friends + one bot is a real game; adjustable in the lobby
  U.screen = "HOST_LOBBY"; render();
  netHost({
    pid: U.myPid, name: U.uname || PROFILE.name || "?", profile: netProfile(),
    onMessage: netHandle,
    onPeerChange: () => { netBroadcastLobby(); if (U.screen === "HOST_LOBBY") render(); },
    onReady: () => { play("confirm"); if (U.screen === "HOST_LOBBY") render(); },
    onError: (reason) => {
      U.joinError = reason === "timeout" ? "joinFailTimeout" : "joinFailGeneric";
      U.screen = "JOIN"; render();
    },
  });
}

/* Walk into the open room — "Spill over nett", no code, no lobby to wait in.
   One press resolves into either hosting or joining, and which one you got is
   not a choice the player makes or needs to understand.

   HOST: seated immediately with bots, and the game starts on its own. There is
   no server, so "a room that is always running" can only honestly mean "the
   first person through the door starts it and bots hold the table until people
   arrive". Real arrivals then displace those bots (netSeatKind prefers a bot
   chair), which is the whole reason the bots are there.

   CLIENT: somebody is already playing. Straight into their game via the same
   late-join path a shared link uses — a bot's chair if one is free, otherwise
   the pendingSeats queue until the round boundary. */
function netDoOpen() {
  if (typeof globalThis.Peer !== "function") { U.joinError = "netNoPeer"; U.screen = "JOIN"; render(); return; }
  PROFILE = { ...PROFILE, name: U.uname || PROFILE.name };
  // Deliberately NOT a novel U.mode value. ownScreen() derives "own device" from
  // online(), so nothing here has to declare it — and the first version of this
  // function set U.mode = "open", which made party() false and handed the host
  // the pass-the-phone flow in a game where nobody shares a phone.
  U.openRoom = true;
  U.screen = "LOBBY_WAIT"; render();          // "kobler til…" until the role is known
  netOpen({
    pid: U.myPid, name: U.uname || PROFILE.name || "?", profile: netProfile(),
    onMessage: netHandle,
    onPeerChange: () => { netBroadcastLobby(); if (U.screen === "HOST_LOBBY") render(); },
    onRole: (role) => {
      play("confirm");
      if (role !== "host") return;            // a client just waits for state
      // Nobody was here, so open the table rather than showing a lobby with one
      // name in it and a Start button that is the only thing to press.
      U.botCount = Math.max(2, NET_CONFIG.MIN_PLAYERS - 1);
      U.names = [U.uname || PROFILE.name || "?", ...botNamesFor(U.lang, U.botCount, [U.uname || PROFILE.name])];
      startGame();
    },
    onReady: () => { if (U.screen === "HOST_LOBBY") render(); },
    onError: (reason) => {
      U.joinError = reason === "timeout" ? "joinFailTimeout" : "joinFailGeneric";
      U.screen = "JOIN"; render();
    },
  });
}

function netApplyRatings(msg) {
  const mine = msg.deltas?.[U.myPid];
  if (mine === undefined || G?.ratingDone) return;
  G.ratingDone = true;
  G.ratingMine = mine;
  const seat = mySeat();
  rtRecordMine(seat, "net", mine);
  render();
}

/* ---------- career rating and track record (PRD §2.1) ---------- */

// The facts of a finished game for one seat, as the track record keeps them.
function gameFacts(i) {
  const places = ratingPlaces(G.players.map((p) => p.score));
  return {
    place: places[i], players: G.players.length, points: G.players[i]?.score ?? 0,
    fooled: Math.min(G.players[i]?.backing ?? 0, ratingBackingCap(G.players.length, G.round)),
    seen: G.seen?.[i] ?? 0, rounds: G.voted?.[i] ?? 0, won: (G.winnersIdx ?? []).includes(i),
  };
}
// One finished game, once: a client can hear about it twice (its own winner screen and the
// host's broadcast), so the profile remembers the last game it recorded.
function gameKey() { return `${G.round}|${G.players.map((p) => `${p.pid}:${p.score}`).join(",")}`; }
function rtRecordMine(seat, mode, delta) {
  if (!G?.players[seat] || PROFILE.lastGame === gameKey()) return;
  const f = gameFacts(seat);
  const entry = ratingEntry({ ...f, mode });
  PROFILE = delta === undefined ? ratingRecord(PROFILE, entry)
    : ratingApply(PROFILE, delta, { backing: f.fooled, won: f.won, entry });
  PROFILE.lastGame = gameKey();
  profileSave();
}

// Once per game, on the winner screen. Guarded by G.ratingDone, the same idempotency
// pattern G.celebrated already uses — the topbar (mute/theme) re-renders this screen.
// Online (C13) replaces the local apply with the host's broadcast; the maths and the
// clamp are identical either way, because the host is just another browser.
function settleRating() {
  if (!G || G.ratingDone || bootFx) return;      // a posed screen never writes a career
  G.ratingDone = true;
  // One phone: everyone at the table gets a line on this phone's roster, rated among
  // themselves. Your own career (the rating you take online) is not staked on a game
  // where the others are names typed into your phone; it gets the game on its record.
  if (U.mode === "hotseat") { settleTable(); return; }
  // Ratings come from the lobby: each peer reported its own when it said hello.
  // Client-reported, and deliberately so — see ONLINE-PLAY.md «ærlig om juks».
  const deltas = ratingDeltas(G.players.map((p) => {
    const peer = NET.peers.find((x) => x.pid === p.pid);
    return {
      pid: p.pid,
      rating: p.pid === U.myPid ? PROFILE.rating : (peer?.rating ?? RATING.START),
      games: p.pid === U.myPid ? PROFILE.games : (peer?.games ?? 0),
      score: p.score,
      isBot: p.kind === "bot",
    };
  }));
  const mine = deltas[U.myPid];
  const seat = mySeat();
  if (mine === undefined) { rtRecordMine(seat, "bot"); return; }   // against bots: on the record, not rated
  G.ratingMine = mine;                 // shown on the winner screen
  rtRecordMine(seat, "net", mine);
  // Everyone in the room gets the whole table's deltas so the lobby can show
  // them; each client applies only its own (net.js / rating.js clamp).
  if (online() && isHost()) NET.send({ t: "ratings", gameId: G.gameId ?? G.round, deltas });
}

function settleTable() {
  const people = G.players.map((p, i) => ({ p, i })).filter(({ p }) => p.kind !== "bot");
  const results = people.map(({ p, i }) => { const f = gameFacts(i); return { name: p.name, score: p.score, fooled: f.fooled, seen: f.seen, won: f.won, rounds: f.rounds }; });
  const before = PROFILE.roster ?? {};
  PROFILE = ratingRosterSettle(PROFILE, results, { rounds: Math.max(0, ...results.map((r) => r.rounds)) });
  // Keep each roster name's chosen look (G.avatars came from it at the start).
  for (const { p, i } of people) {
    const k = ratingRosterKey(p.name); const e = PROFILE.roster?.[k];
    if (e && avParse(G.avatars?.[i])) e.av = G.avatars[i];
    if (e && !avParse(e.av) && avParse(before[k]?.av)) e.av = before[k].av;
  }
  const me = people.find(({ p }) => ratingRosterKey(p.name) === ratingRosterKey(PROFILE.name)) ?? people.find(({ p }) => p.pid === U.myPid);
  if (me) rtRecordMine(me.i, "bord"); else profileSave();
}

function profileSave() { return U.fxProfile ? false : ratingSave(PROFILE); }
function ratingPill() { const ry = ratingRy(PROFILE); return `<span class="ratingpill">${ry} · ${esc(ratingTier(ry, U.lang))}</span>`; }

/* ---------- your look (26 AVATAR), the photo match, player cards ---------- */

// A face or a whole bust that re-paints itself when its picture lands (avPaint).
// The picture is composed in this browser (avatar.js); until then the slot keeps its size.
function avSlot(o) { return `<span class="avslot" data-av="${esc(JSON.stringify(o))}">${avInner(o)}</span>`; }
function avInner({ spec = null, seat = 0, face = "pokerfjes", size = 46, portrait = false }) {
  if (!avOk()) return tsAvatar({ seat, face, size, look: tsLookOf(spec, seat) });
  const src = avSrc(spec, seat, "bust", face);
  if (portrait) return t3Portrait({ src, size });
  const m = t3Kit();
  return m ? t3Bust({ m, src, size }) : `<span class="t3-bust t3-wait" style="width:${size}px;height:${size}px" aria-hidden="true"></span>`;
}
function avPaint() {
  document.querySelectorAll(".avslot").forEach((el) => {
    if (!el.querySelector(".t3-wait")) return;
    try { el.innerHTML = avInner(JSON.parse(el.dataset.av)); } catch { /* a slot from an older render */ }
  });
}

function avSaved() { return avParse(PROFILE.av) ? PROFILE.av : avStr(avPreset(0)); }
function avColKey(i) { return ["black", "darkbrown", "brown", "lightbrown", "auburn", "red", "darkblond", "blond", "platinum", "grey", "white", "blue", "pink"][i]; }

SCREENS.AVATAR = () => {
  const d = U.avDraft ?? (U.avDraft = avLook(PROFILE.av, 0));
  const face = U.avFace ?? "pokerfjes";
  const spec = avStr(d);
  const opt = (k, list, label) => `<div class="seg wrap" role="group" aria-label="${label}">${list.map((name, i) =>
    `<button type="button" class="${d[k] === i ? "on" : ""}" data-avk="${k}" data-avv="${i}" aria-pressed="${d[k] === i}">${t(`av_${k}_${name}`)}</button>`).join("")}</div>`;
  const sw = (k, n, token, label) => `<div class="av-swatches" role="group" aria-label="${label}">${Array.from({ length: n }, (_, i) =>
    `<button type="button" class="av-sw${d[k] === i ? " on" : ""}" data-avk="${k}" data-avv="${i}" aria-pressed="${d[k] === i}" `
    + `aria-label="${k === "s" ? t("avSkinN", i + 1, n) : t("avCol_" + avColKey(i))}" style="--sw:var(--color-avatar-${token}-${i + 1})"></button>`).join("")}</div>`;
  shell(`
   <h2>${t("avTitle")}</h2>
   <div class="av-stage">${avSlot({ spec, seat: 0, face, size: 216, portrait: true })}</div>
   <div class="seg wrap av-faces" role="group" aria-label="${t("avFacesLabel")}">${TS_FACES.map((f) =>
     `<button type="button" class="${f === face ? "on" : ""}" data-avface="${f}" aria-pressed="${f === face}">${t("face_" + f)}</button>`).join("")}</div>
   ${U.avNote ? `<p class="small av-note" role="status" tabindex="-1">${esc(U.avNote)}</p>` : ""}
   <h3 class="av-h">${t("avSkin")}</h3>${sw("s", AV_SKINS, "skin", t("avSkin"))}
   <h3 class="av-h">${t("avHair")}</h3>${opt("h", AV_HAIR, t("avHair"))}
   <h3 class="av-h">${t("avHairCol")}</h3>${sw("c", AV_HAIRCOLS, "hair", t("avHairCol"))}
   <h3 class="av-h">${t("avBeard")}</h3>${opt("b", AV_BEARD, t("avBeard"))}
   <h3 class="av-h">${t("avGlasses")}</h3>${opt("g", AV_GLASSES, t("avGlasses"))}
   <p class="small">${t("avSweater")}</p>
   ${avOk() ? `<button class="btn secondary" id="avphoto">${t("avPhoto")}</button>` : ""}
   <div style="flex:1"></div>
   <button class="btn" id="avsave" ${spec === avSaved() ? "disabled" : ""}>${t("avSave")}</button>`);
  app.querySelectorAll("[data-avk]").forEach((b) => b.onclick = () => {
    U.avDraft = { ...U.avDraft, [b.dataset.avk]: Number(b.dataset.avv) }; U.avNote = null; play("toggle"); render();
    app.querySelector(`[data-avk="${b.dataset.avk}"][data-avv="${b.dataset.avv}"]`)?.focus({ preventScroll: true });
  });
  app.querySelectorAll("[data-avface]").forEach((b) => b.onclick = () => {
    U.avFace = b.dataset.avface; play("toggle"); render();
    app.querySelector(`[data-avface="${b.dataset.avface}"]`)?.focus({ preventScroll: true });
  });
  const ph = document.getElementById("avphoto");
  if (ph) ph.onclick = () => avPhotoOpen(ph);
  document.getElementById("avsave").onclick = () => {
    PROFILE = { ...PROFILE, av: avStr(U.avDraft) };
    profileSave();
    U.avDraft = null; U.avNote = null; U.avFace = null;
    play("confirm"); U.screen = "PROFILE"; render();
  };
  // Warm the rest of the expressions for this look, so trying them is instant.
  if (avOk()) TS_FACES.forEach((f) => avSrc(spec, 0, "bust", f));
};

// "Match colours from a photo": the photo is drawn into a canvas, framed by the player,
// sampled for skin and hair, and dropped. Nothing about it is stored or sent.
function avPhotoOpen(opener) {
  if (document.querySelector(".avphoto")) return;
  const W = 280, H = 320, oval = { cx: W / 2, cy: H * 0.46, rx: W * 0.27, ry: H * 0.32 };
  const box = document.createElement("div");
  box.className = "avphoto"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "avphoto-h");
  box.innerHTML = `<div class="avphoto-card">
    <h3 id="avphoto-h">${t("photoTitle")}</h3>
    <p class="small">${t("photoPrivacy")}</p>
    <canvas width="${W}" height="${H}" class="avphoto-c" aria-hidden="true"></canvas>
    <p class="small avphoto-msg" role="status">${t("photoHint")}</p>
    <label class="fieldlabel" for="avzoom">${t("photoZoom")}</label>
    <input type="range" id="avzoom" min="1" max="4" step="0.01" value="1" disabled>
    <label class="btn secondary avphoto-pick">${t("photoPick")}<input type="file" accept="image/*" hidden></label>
    <button class="btn" id="avphoto-use" disabled>${t("photoUse")}</button>
    <button class="linkbtn" id="avphoto-x">${t("photoCancel")}</button></div>`;
  document.body.appendChild(box);
  const c = box.querySelector("canvas"), g = c.getContext("2d", { willReadFrequently: true });
  const zoom = box.querySelector("#avzoom"), use = box.querySelector("#avphoto-use"), msg = box.querySelector(".avphoto-msg");
  let img = null, fit = 1, k = 1, ox = 0, oy = 0;
  const guide = () => {
    g.save(); g.fillStyle = "rgba(0,0,0,.45)"; g.beginPath(); g.rect(0, 0, W, H);
    g.ellipse(oval.cx, oval.cy, oval.rx, oval.ry, 0, 0, Math.PI * 2); g.fill("evenodd");
    g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 2; g.setLineDash([6, 5]);
    g.beginPath(); g.ellipse(oval.cx, oval.cy, oval.rx, oval.ry, 0, 0, Math.PI * 2); g.stroke(); g.restore();
  };
  const draw = (withGuide = true) => {
    g.clearRect(0, 0, W, H);
    if (img) { const s = fit * k; g.drawImage(img, W / 2 - (img.width * s) / 2 + ox, H / 2 - (img.height * s) / 2 + oy, img.width * s, img.height * s); }
    if (withGuide) guide();
  };
  draw();
  const close = (refocus = true) => {
    document.removeEventListener("keydown", onKey);
    img = null; box.remove();               // the photo goes with the dialog
    if (refocus) opener?.focus({ preventScroll: true });
  };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  box.querySelector("#avphoto-x").onclick = () => close();
  box.querySelector("input[type=file]").onchange = (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const url = URL.createObjectURL(f);
    const im = new Image();
    im.onload = async () => {
      URL.revokeObjectURL(url);
      img = im; fit = Math.max(W / im.width, H / im.height); k = 1; ox = 0; oy = 0;
      // Where the browser can find the face itself, start with it in the oval.
      try {
        if ("FaceDetector" in window) {
          const [face] = await new window.FaceDetector({ maxDetectedFaces: 1 }).detect(im);
          if (face) {
            const bb = face.boundingBox; k = Math.min(4, Math.max(1, (oval.rx * 2 * 0.95) / (bb.width * fit)));
            const s = fit * k;
            ox = oval.cx - (W / 2 - (im.width * s) / 2 + (bb.x + bb.width / 2) * s);
            oy = oval.cy - (H / 2 - (im.height * s) / 2 + (bb.y + bb.height * 0.55) * s);
          }
        }
      } catch { /* no detector: the player frames it */ }
      zoom.disabled = false; zoom.value = String(k); use.disabled = false; msg.textContent = t("photoHint");
      draw();
    };
    im.onerror = () => { URL.revokeObjectURL(url); msg.textContent = t("photoFail"); };
    im.src = url;
    e.target.value = "";
  };
  zoom.oninput = () => { k = Number(zoom.value); draw(); };
  let drag = null;
  c.onpointerdown = (e) => { if (!img) return; drag = { x: e.clientX - ox, y: e.clientY - oy }; c.setPointerCapture(e.pointerId); };
  c.onpointermove = (e) => { if (!drag) return; const r = W / c.clientWidth; ox = (e.clientX - drag.x) * r; oy = (e.clientY - drag.y) * r; draw(); };
  c.onpointerup = c.onpointercancel = () => { drag = null; };
  use.onclick = () => {
    if (!img) return;
    draw(false);
    const { look, found } = avMatchPhoto(g.getImageData(0, 0, W, H).data, W, H, oval, avPalette(), U.avDraft ?? avLook(PROFILE.av, 0));
    if (!found.skin) { draw(); msg.textContent = t("photoNone"); return; }
    const parts = [t("photoSkin")];
    if (found.hair) parts.push(t("photoHairC"));
    if (found.long) parts.push(t("photoLong"));
    if (found.beard) parts.push(t("photoBeard"));
    U.avDraft = look;
    U.avNote = `${t("photoFound", parts)} ${t("photoCheck")}`;
    play("confirm"); close(false); render();
    // Show the result where it is: the portrait, with the note under it.
    app.querySelector(".av-stage")?.scrollIntoView({ block: "start" });
    app.querySelector(".av-note")?.focus({ preventScroll: true });
  };
}

/* The player card: anyone at the table, opened from the lobby, the winner screen or the
   roster. It shows only what the track record keeps: numbers and a look, never a game. */
function pcardFromProfile(p) { const s = ratingStats(p); return { ...s }; }
function pcardFor({ pid = null, name = "", seat = 0, spec = null, card = null, roster = null }) {
  if (pid && pid === U.myPid) return { name: PROFILE.name || name, spec: avParse(PROFILE.av) ? PROFILE.av : null, seat, st: pcardFromProfile(PROFILE) };
  if (roster) return { name: roster.name || name, spec: avParse(roster.av) ? roster.av : spec, seat, st: pcardFromProfile(roster) };
  const c = ratingCardClean(card);
  return c ? { name, spec: c.av ?? spec, seat, st: c } : null;
}
function formHtml(form) {
  if (!form?.length) return `<p class="small">${t("formNone")}</p>`;
  const n = form.length, bw = 100 / 10;
  const bars = form.map((v, i) => { const h = Math.max(8, v); return `<rect class="form-bar${v >= 50 ? " hi" : ""}" x="${(i * bw + 1.5).toFixed(1)}" y="${100 - h}" width="${(bw - 3).toFixed(1)}" height="${h}" rx="1.5"/>`; }).join("");
  return `<figure class="form"><figcaption class="eyebrow">${t("formLabel", n)}</figcaption>`
    + `<svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="${esc(t("formAria", form))}">${bars}<line class="form-mid" x1="0" y1="50" x2="100" y2="50"/></svg>`
    + `<p class="small form-help">${t("formHelp")}</p></figure>`;
}
function statsHtml(st) {
  const pct = (v) => (v === null || v === undefined ? "–" : `${v} %`);
  const winPct = st.played ? Math.round(100 * st.won / st.played) : 0;
  return `<dl class="stats pstats">
    <div><dt>${t("profileGames")}</dt><dd>${st.played}</dd></div>
    <div><dt>${t("profileWins")}</dt><dd>${st.won}${st.played ? ` <span class="small">(${winPct} %)</span>` : ""}</dd></div>
    <div><dt>${t("statPodium")}</dt><dd>${pct(st.podiumPct)}</dd></div>
    <div><dt>${t("statSeen")}</dt><dd>${pct(st.seenPct)}</dd></div>
    <div><dt>${t("profileBacking")}</dt><dd>${st.fooled}</dd></div>
    ${st.streak !== undefined ? `<div><dt>${t("statStreak")}</dt><dd>${st.streak}</dd></div>` : ""}
  </dl>`;
}
function pcardOpen(card, opener) {
  if (!card || document.querySelector(".pcard")) return;
  const { name, spec, seat, st } = card;
  const box = document.createElement("div");
  box.className = "pcard-scrim";
  box.innerHTML = `<div class="pcard" role="dialog" aria-modal="true" aria-labelledby="pcard-h">
    <div class="pcard-head">${avSlot({ spec, seat, face: "pokerfjes", size: 64 })}
      <div class="pcard-who"><h3 id="pcard-h">${esc(name || t("profileNoName"))}</h3><span class="small">${esc(ratingTier(st.ry, U.lang))}</span></div>
      <div class="pcard-ry"><span class="eyebrow">${t("ryLabel")}</span><b class="stat-num">${st.ry}</b></div></div>
    ${st.rated < RATING.PROVISIONAL_GAMES ? `<p class="small">${t("ryProvisional", st.rated)}</p>` : ""}
    ${formHtml(st.form)}
    ${statsHtml(st)}
    <button class="btn secondary" id="pcard-x">${t("close")}</button></div>`;
  document.body.appendChild(box);
  const close = () => { document.removeEventListener("keydown", onKey); box.remove(); opener?.focus({ preventScroll: true }); };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  box.querySelector("#pcard-x").onclick = close;
  box.querySelector("#pcard-x").focus({ preventScroll: true });
  play("confirm");
}

function ordinal(n) { return U.lang === "en" ? `${n}${[, "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? "th"}` : `${n}.`; }

SCREENS.PROFILE = () => {
  const p = PROFILE;
  const st = ratingStats(p);
  const roster = Object.entries(p.roster ?? {}).map(([k, e]) => ({ k, e, ry: ratingRy(e) })).sort((a, b) => b.ry - a.ry);
  const date = (d) => { try { return new Date(d + "T12:00:00").toLocaleDateString(U.lang === "en" ? "en-GB" : "nb-NO", { day: "numeric", month: "short" }); } catch { return d; } };
  shell(`
   <h2>${t("profileTitle")}</h2>
   <div class="card phead">
     ${avSlot({ spec: avParse(p.av) ? p.av : null, seat: 0, face: "pokerfjes", size: 72 })}
     <div class="phead-who"><b class="phead-name">${esc(p.name || t("profileNoName"))}</b><span class="small">${esc(ratingTier(st.ry, U.lang))}</span></div>
     <div class="pcard-ry"><span class="eyebrow">${t("ryLabel")}</span><b class="stat-num"><span class="sr-live">${t("ryLabel")}: </span>${st.ry}</b></div>
   </div>
   <p class="small">${st.rated < RATING.PROVISIONAL_GAMES ? t("ryProvisional", st.rated) : t("ryHelp")}</p>
   <button class="btn secondary" id="toavatar">${t("profileLook")}</button>
   <div class="card">${formHtml(st.form)}</div>
   <div class="card">${statsHtml(st)}
     <p class="small" style="margin:8px 0 0">${t("statRating", st.rating, st.rd)}${st.best > st.rating ? ` · ${t("profileBest", st.best)}` : ""}</p></div>
   ${st.recent.length ? `<div class="card"><b>${t("profileLast")}</b><ol class="track">${st.recent.map((e) => `
     <li><span class="track-l"><span>${ordinal(e.p)} ${t("trackOf", e.k)}, ${t("trackPts", e.pts)}</span><span class="small">${t("mode_" + e.m)}, ${esc(date(e.t))}</span></span>
       ${e.d !== undefined ? `<span class="pchip ${e.d >= 0 ? "done" : ""}">${e.d >= 0 ? "+" : ""}${e.d}</span>` : ""}</li>`).join("")}</ol></div>` : ""}
   ${roster.length ? `<div class="card"><b>${t("rosterTitle")}</b><p class="small" style="margin:2px 0 8px">${t("rosterHelp")}</p>
     <ul class="roster">${roster.map(({ k, e, ry }, i) => `<li><button type="button" class="rosterbtn" data-roster="${esc(k)}" aria-label="${esc(t("pcardOpen", e.name))}">
       ${avSlot({ spec: avParse(e.av) ? e.av : null, seat: i, face: "pokerfjes", size: 34 })}<span class="roster-l"><span class="roster-name">${esc(e.name)}</span>
       <span class="small">${t("rosterGames", e.played ?? 0)}</span></span><span class="ratingpill">${ry}</span></button></li>`).join("")}</ul></div>` : ""}
   <p class="small">${AUTH.status === "signed-in" ? `${t("signinPrivacy")} ${t("profileErase")}` : t("profilePrivacy")}</p>
   ${skinPickHtml()}
   <div style="flex:1"></div>
   <button class="linkbtn" id="wipeprofile">${t("profileWipe")}</button>`);
  bindSkinPick();
  document.getElementById("toavatar").onclick = () => { U.avDraft = null; U.avNote = null; U.avFace = null; play("confirm"); U.screen = "AVATAR"; render(); };
  app.querySelectorAll("[data-roster]").forEach((b, i) => b.onclick = () => {
    const e = PROFILE.roster?.[b.dataset.roster]; if (e) pcardOpen(pcardFor({ roster: e, name: e.name, seat: i }), b);
  });
  document.getElementById("wipeprofile").onclick = () => {
    // Deliberately destructive and deliberately one tap: the moment we persist
    // an identifier, an easy way to erase it stops being a nicety (PRD §10).
    PROFILE = ratingReset();
    U.myPid = PROFILE.pid;
    play("error"); render();
  };
};

/* ---------- showmanship helpers (RM-guarded) ---------- */
function flashScreen() {
  if (reduceMotion()) return;
  const f = document.createElement("div"); f.className = "flash"; document.body.appendChild(f);
  setTimeout(() => f.remove(), 500);
}
function shakeScreen() {
  if (reduceMotion()) return;
  app.classList.remove("shake"); void app.offsetWidth; app.classList.add("shake");
  setTimeout(() => app.classList.remove("shake"), 520);
}

function confetti() {
  const cols = ["var(--color-confetti-1)", "var(--color-confetti-2)", "var(--color-confetti-3)", "var(--color-confetti-4)", "var(--color-confetti-5)"];
  for (let i = 0; i < 80; i++) {
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = cols[i % cols.length];
    c.style.animationDuration = (2 + Math.random() * 2) + "s";
    c.style.animationDelay = (Math.random() * 0.8) + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 5000);
  }
}

/* ---------- boot ---------- */
// ?fixture=NN (or #fixture=NN) boots straight into a posed screen from
// fixtures.js — the numbered-registry hook behind Lab/gallery.html and
// Tools/snap-screens.mjs (see Screens/SCREENS.md). No param → normal game.
const bootFx = getFixture(
  new URLSearchParams(location.search).get("fixture")
  ?? (location.hash.match(/^#fixture=(\d{2})$/)?.[1] ?? null),
);
if (bootFx) {
  U = bootFx.u; G = bootFx.g;
  // Pin the clock so a posed screen with a live deadline renders the same
  // seconds on every run — otherwise snap-screens would rewrite that PNG
  // constantly and the diff would stop meaning anything. Fixture mode only: in
  // real play Date.now() is never touched.
  Date.now = () => FX_NOW;
}
// The career profile is the source of this device's identity: its pid outlives
// reloads, which is what lets a rating mean anything. newPid() stays as the
// fallback for a browser that refuses storage entirely.
PROFILE = ratingLoad();
// A posed career (fixtures 19/26) is shown, never saved over the viewer's own.
if (U.fxProfile) PROFILE = { ...PROFILE, ...U.fxProfile };
U.myPid = PROFILE.pid ?? newPid();
// Your look and everyone else's are composed in this browser from the 3D kit; a picture that
// lands late re-paints whatever is showing it.
avSetup({ base: T3_BASE, onReady: t3Refresh });
if (PROFILE.name) U.uname = PROFILE.name;

// Mute rides along in the profile rather than taking a second localStorage key,
// so CLAUDE.md's "one versioned key" stays literally true. ratingLoad() spreads
// unknown fields through, so this persists without touching the schema version.
setMuted(!!PROFILE.muted);
hapticsBindMute(isMuted);

// The style, the same way: PROFILE.skin, and ?skin=<any of LK_STYLES> to set it.
// No pick means LK_DEFAULT (Høylytt since 2026-12-13, DESIGN §10), and the default is never
// written back, so a later change of default reaches everyone who never chose. A posed fixture
// never writes it either (the gallery is a still life) and always shows the default, so
// snap-screens stays reproducible on any machine and the registry shows what ships.
{
  const qs = new URLSearchParams(location.search);
  const want = qs.get("skin");
  if (SKINS.includes(want)) skinSet(want, { persist: !bootFx });
  else skinSet(bootFx ? LK_DEFAULT : (PROFILE.skin ?? LK_DEFAULT), { persist: false });
  // Fixtures are posed in bokmål; ?lang=en shows the same pose in English, so
  // both languages of a screen can be looked at, not just tested.
  if (bootFx && qs.get("lang") === "en") U.lang = "en";
}

// Autoplay policy starts the AudioContext suspended, and iOS re-suspends it every
// time the tab loses focus WITHOUT resuming on return — which is why the game used
// to go permanently silent after the first app switch. resume() only works from
// inside a real gesture, so hang it off the first touch and every wake-up.
for (const evt of ["pointerdown", "keydown"]) {
  window.addEventListener(evt, audioUnlock, { passive: true });
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") audioUnlock();
});

netLoopback();          // local play is its own host; online replaces this transport
authLoopback();         // …and identity starts absent, the same way

/* Adopt a sign-in callback or a stored session, without ever blocking first
   paint. authBoot() is async and deliberately un-awaited: the game must render
   and be playable while the provider is being asked, because a slow or dead
   backend has no business delaying a menu whose first entry needs no account.
   It is a no-op the moment AUTH_CONFIG is empty. */
if (!bootFx && authConfigured()) {
  authBoot({
    onChange: () => {
      // The signed-in name is a better default than a blank field, but never
      // overwrites something the player typed themselves.
      if (AUTH.user?.name && !U.uname) U.uname = AUTH.user.name;
      render();
    },
  });
}

// A shared link drops you straight at the join screen with the code filled in.
// This is the whole point of "send a link to your friends": no menu to navigate.
const bootRoom = netRoomFromUrl();
if (bootRoom && !bootFx) { U.joinCode = bootRoom; U.screen = "JOIN"; }

// Not under a fixture: a posed screen is a still life, and arming the history trap
// there would make the gallery's back button behave like a game.
if (!bootFx) backInstallHistory();

render();

/* App intro (Protokoll skin, .design/video-01): an 8 s silent film over Home on a
   cold open, ending on a flat eik frame so it dissolves straight into the hall.
   Never in the way: tap, Escape or "Hopp over" ends it; it is skipped under
   Reduced Motion, under a fixture, on a join link and on file:// (the one-file
   bundle carries no video); a film that has not started within 1.5 s gives up,
   and nothing holds the screen past 9 s. ?intro=1 forces it for review. */
/* ---------- the people at the table: faces, the table view, the notebook ----------
   Protokoll skin only, and only where each player holds their own screen (party
   and online): in hotseat there is one face at the table, the phone's. A face is
   public state in G.faces, set by the player or a bot, carried by netProject like
   everything else public, and invisible to the engine. */
function tsOn() { return skinOn() && ownScreen() && !!G && !seatless(); }
function tsFace(i) { return TS_FACES.includes(G?.faces?.[i]) ? G.faces[i] : "pokerfjes"; }

// Timer and busy flags live on a function-held object, not top-level lets: the boot
// render() runs above this block, and a let would still be in its dead zone.
function tsState() { return (tsState.s ??= { pen: 0, toast: false }); }

// The film's 3D look (table3d.js): layers and busts rendered from the video-01
// scene, fetched once per session in the Protokoll skin on hosted builds. Until
// the manifest lands, or if it never does (the single offline file carries no
// media), every call falls back to the drawn table in table-scene.js.
function t3M() { return skinOn() ? t3Kit() : null; }
// The manifest itself, in either skin: the avatar builder, the profile and the player
// cards show your look in both. Never on file:// (the single file carries no media).
function avOk() { return location.protocol !== "file:" && typeof fetch === "function"; }
function t3Kit() {
  const S = tsState();
  if (!S.t3tried && avOk()) {
    S.t3tried = true;
    fetch(`${T3_BASE}/table3d.json`).then((r) => (r.ok ? r.json() : null)).then((m) => {
      if (!t3Ready(m)) return;
      S.t3 = m;
      for (const f of ["back", "front", "tavle-near"]) { const im = new Image(); im.src = `${t3Room()}/${f}.webp`; }
      avWarmGame();
      t3Refresh();
    }).catch(() => {});
  }
  return S.t3 ?? null;
}
function t3Refresh() {
  avPaint();
  if (!skinOn()) return;
  if (U.screen === "BLUFF") { const el = document.getElementById("tssketch"); if (el) el.innerHTML = tsSketchAny({ seat: U.cur, length: (U.draftBluff ?? "").length }); return; }
  // Landed on 14 before the manifest did (a reload, a late join): swap the list for the card.
  if (U.screen === "BOARD" && !document.getElementById("t3card") && tavleM()) { render(); return; }
  // ...or before the pen hand was composed: put it in, once, without restarting the card
  // (Lifted out of a fresh build of the board and dropped in, so the zoom and the strokes carry on.)
  if (U.screen === "BOARD" && document.getElementById("t3card") && !document.getElementById("t3hand") && G && avSrc(seatAv(G.gm), G.gm, "hand")) {
    const tmp = document.createElement("div"); tmp.innerHTML = tavleHtml();
    const h = tmp.querySelector("#t3hand"); if (h) document.querySelector(".t3-board")?.appendChild(h);
    return;
  }
  tsRepaint();
}
// Each seat's look (avatar.js spec, or null for the seat's own default). In G, so it travels to the room.
function seatAv(i) { const v = G?.avatars?.[i]; return typeof v === "string" ? v : null; }
// The colours of a look, for the drawn fallback when the 3D kit is not loaded (single file, slow first load).
function tsLookOf(spec, seat) {
  const v = avLook(spec, seat); const pal = avPalette();
  return { skin: pal.skin[v.s], hair: pal.hair[v.c], h: v.h, b: v.b, g: v.g };
}
function tsFaceIcon(o) {
  const m = t3M(); const spec = o.spec !== undefined ? o.spec : seatAv(o.seat);
  return m ? t3Bust({ m, src: avSrc(spec, o.seat, "bust", o.face), size: o.size, cls: o.cls })
    : tsAvatar({ ...o, look: tsLookOf(spec, o.seat) });
}
function tsTableAny(o) {
  const m = t3M(); if (!m) return tsTable({ ...o, seats: o.seats.map((x) => ({ ...x, look: tsLookOf(seatAv(x.seat), x.seat) })) });
  const seats = o.seats.map((s) => ({ ...s, src: avSrc(seatAv(s.seat), s.seat, "bust", s.face) }));
  return t3Table({ m, base: t3Room(), ...o, seats });
}
function tsSketchAny(o) { const m = t3M(); return m ? t3Write({ m, src: avSrc(seatAv(o.seat), o.seat, "write"), length: o.length, writing: o.writing }) : tsSketch({ ...o, look: tsLookOf(seatAv(o.seat), o.seat) }); }
// Compose the pictures a game needs before it needs them: every face at rest and thinking, every
// hand that may hold the pen, and the notebook and toss for the people on this screen.
function avWarmGame() {
  if (!G || !skinOn() || !t3M()) return;
  G.players.forEach((p, i) => {
    const mine = U.mode === "hotseat" ? p.kind !== "bot" : i === mySeat();
    avWarm(seatAv(i), i, mine ? ["bust", "hand", "write", "post"] : ["bust", "hand"]);
  });
}

/* ---------- the room in motion: your hand posts the slip (10), the score board (14) ---------- */
// Your own toss, while it is still in the air: re-renders keep its place in time.
function t3PostState() {
  const m = t3M(); if (!m?.post || !U.postAt || !tsOn()) return null;
  const ms = msToken("--pk-motion-innlevering-duration", m.post.ms);
  const t = Date.now() - U.postAt;
  if (t > ms + 400) { U.postAt = 0; return null; }
  return { seat: U.postSeat, t, ms, still: reduceMotion(), src: avSrc(seatAv(U.postSeat), U.postSeat, "post") };
}
// The board theme only dresses the pawn track. Where the wall card replaces the track (Protokoll on a
// hosted build, where the 3D media loads) there is nothing for it to dress, so setup does not offer it.
function tavleExpected() { return skinOn() && location.protocol !== "file:" && typeof fetch === "function"; }
function tavleM() { const m = skinOn() ? t3M() : null; return m && t3HasBoard(m) ? m : null; }
// How long the move in from your chair takes; the hops wait for it (0 when it does not play).
function tavleLeadMs() {
  if (!tavleM() || reduceMotion()) return 0;
  return msToken("--pk-motion-tavlezoom-hold", 350) + msToken("--pk-motion-tavlezoom-duration", 1100);
}
function tavleRows() {
  const T = U.tally;
  return G.players.map((p, i) => ({ name: p.name, count: Math.min(T.shown[i] ?? p.score, p.score), total: Math.min(T.shown[i] ?? p.score, p.score) }));
}
function tavleLayout(m) {
  const most = Math.max(0, ...G.players.map((p, i) => p.score + (G.deltas?.[i] ?? 0)));
  return t3TallyLayout({ m, rows: G.players.length, most, target: G.target });
}
function tavleHtml() {
  const m = tavleM(); if (!m) return "";
  // A new round on the board: start every row at the score it came in with, and move in from the chair.
  // (Keyed by round and table, not by object: a client's G is a fresh copy on every broadcast.)
  const key = `${G.round}/${G.target}/${G.players.map((p) => p.name).join("|")}`;
  if (!U.tally || U.tally.key !== key || G.players.some((p, i) => (U.tally.shown[i] ?? 0) > p.score)) {
    U.tally = { key, shown: G.players.map((p) => p.score), zoomAt: Date.now(), busy: false, exit: 0 };
  }
  const T = U.tally;
  const zoom = !reduceMotion() && Date.now() - T.zoomAt < 200;          // only on the first paint, not on re-renders
  const me = mySeat();
  const seats = G.players.map((p, i) => ({ seat: i, name: p.name, face: tsFace(i), me: ownScreen() && i === me, src: avSrc(seatAv(i), i, "bust", tsFace(i)) }));
  const most = Math.max(0, ...G.players.map((p, i) => p.score + (G.deltas?.[i] ?? 0)));
  return t3Board({ m, base: t3Room(), seats, rows: tavleRows(), target: G.target, most, zoom, handSrc: avSrc(seatAv(G.gm), G.gm, "hand"),
    labels: { player: t("tallyPlayer"), total: t("tallyTotal"), goal: t("tallyGoal") }, label: t("tavleLabel") });
}
// Draw every point not yet on the card, one stroke at a time, the chair's hand moving with the pen.
// The host calls it per hop; a client calls it when the final scores arrive (it never runs the hops).
function tavleSync(pace) {
  const T = U.tally; const m = tavleM(); const svg = document.getElementById("t3card");
  if (!T || !m || !svg || T.busy) return;
  const wait = T.zoomAt + tavleLeadMs() - Date.now();
  if (wait > 0) { T.busy = true; setTimeout(() => { T.busy = false; tavleSync(pace); }, wait); return; }
  const i = G.players.findIndex((p, j) => p.score > (T.shown[j] ?? p.score));
  const hand = document.getElementById("t3hand");
  if (i < 0) {                          // nothing left: the hand leaves the card a moment later
    clearTimeout(T.exit);
    T.exit = setTimeout(() => tavleHand(hand, null), 700);
    return;
  }
  clearTimeout(T.exit);
  const k = (T.shown[i] ?? 0) + 1; T.shown[i] = k;
  const L = tavleLayout(m);
  svg.insertAdjacentHTML("beforeend", t3TallySvg(L, i, k, "fresh"));
  const tot = document.getElementById("t3tot" + i);
  if (tot) {   // t3-new restarts on every change, so a look can turn the total (Sendetid's flap); Protokoll leaves it be
    tot.textContent = String(k); tot.classList.remove("t3-new"); void tot.getBBox?.(); tot.classList.add("t3-new");
  }
  const ln = svg.lastElementChild;
  tavleHand(hand, [Number(ln.getAttribute("x1")), Number(ln.getAttribute("y1")), Number(ln.getAttribute("x2")), Number(ln.getAttribute("y2"))], L);
  // the host's next hop calls back in; a client catching up paces itself
  const dur = msToken("--pk-motion-tellestrek-duration", 200);
  T.busy = true;
  setTimeout(() => { T.busy = false; if (G.players.some((p, j) => p.score > (T.shown[j] ?? p.score))) tavleSync(pace); else tavleSync(); }, Math.max(dur, pace ? 0 : 180));
}
// Move the chair's hand so the pencil point runs along a stroke (card px), or off the card (null).
function tavleHand(hand, line, L) {
  if (!hand || reduceMotion() || !hand.animate) return;
  const board = hand.parentElement; const bw = board.clientWidth, bh = board.clientHeight;
  const [tx, ty] = hand.dataset.tip.split(",").map(Number); const [cx, cy, cw, ch] = hand.dataset.card.split(",").map(Number);
  const at = (x, y) => `translate(${((cx + (x / L.cw) * cw - tx) * bw).toFixed(1)}px, ${((cy + (y / L.ch) * ch - ty) * bh).toFixed(1)}px)`;
  const now = hand.style.transform || `translate(${bw}px, ${bh}px)`;
  const dur = msToken("--pk-motion-tellestrek-duration", 200);
  if (!line) {
    hand.animate([{ transform: now, opacity: 1 }, { transform: `translate(${bw}px, ${bh * 0.9}px)`, opacity: 0 }], { duration: 420, easing: "cubic-bezier(.4,0,1,1)" });
    hand.style.transform = `translate(${bw}px, ${bh * 0.9}px)`; hand.style.opacity = "0";
    return;
  }
  const a = at(line[0], line[1]), b = at(line[2], line[3]);
  const first = hand.style.opacity !== "1";
  hand.animate(first
    ? [{ transform: `translate(${bw * 0.9}px, ${bh * 0.8}px)`, opacity: 0 }, { transform: a, opacity: 1, offset: 0.6 }, { transform: b, opacity: 1 }]
    : [{ transform: now, opacity: 1 }, { transform: a, opacity: 1, offset: 0.35 }, { transform: b, opacity: 1 }],
  { duration: first ? dur * 2.2 : dur * 1.35, easing: "cubic-bezier(.3,.7,.4,1)" });
  hand.style.transform = b; hand.style.opacity = "1";      // where each move ends; the animation only travels there
}

function tsSeats() {
  const me = mySeat();
  const inSet = new Set([...(G.bluffsIn ?? []), ...Object.keys(G.bluffs ?? {}).map(Number)]);
  return G.players.map((p, i) => ({
    seat: i, name: p.name, face: tsFace(i), me: i === me,
    state: i === G.gm ? "gm" : (inSet.has(i) ? "done" : "thinking"),
  }));
}

function tsMirror(inline = false) {
  if (!tsOn()) return "";
  return `<button type="button" class="ts-mirror${inline ? " ts-mirror-inline" : ""}" id="tsmirror" aria-haspopup="dialog" aria-label="${t("faceMirror")}">${tsFaceIcon({ seat: mySeat(), face: tsFace(mySeat()), size: 46 })}</button>`;
}

function tsStrip() {
  if (!tsOn()) return "";
  const me = mySeat();
  const others = G.players.map((p, i) => [p, i]).filter(([, i]) => i !== me);
  return `<div class="ts-facestrip" role="group" aria-label="${t("faceStripLabel")}">${others.map(([p, i]) =>
    `<figure aria-label="${esc(t("faceToast", p.name, t("face_" + tsFace(i))))}">${tsFaceIcon({ seat: i, face: tsFace(i), size: 40 })}<figcaption aria-hidden="true">${esc(p.name)}</figcaption></figure>`).join("")}${tsMirror(true)}</div>`;
}

function tsWireMirror() {
  const b = document.getElementById("tsmirror");
  if (b) b.onclick = () => tsOpenFaceMenu(b);
}

// Repaint whatever shows faces without a full render where a render would replay
// an entrance (13) or eat input; WAIT has neither, so it simply re-renders.
function tsRepaint() {
  if (U.screen === "WAIT") { render(); return; }
  const strip = app.querySelector(".ts-facestrip");
  if (strip) { strip.outerHTML = tsStrip(); tsWireMirror(); }
}

function tsPaintSketch() {
  const TS = tsState();
  const el = document.getElementById("tssketch");
  if (!el) return;
  el.innerHTML = tsSketchAny({ seat: U.cur, length: (U.draftBluff ?? "").length });
  const svg = el.firstElementChild;
  svg?.classList.add("writing");
  clearTimeout(TS.pen);
  TS.pen = setTimeout(() => svg?.classList.remove("writing"), 420);
}

/** Set a seat's face. The host keeps the room in step; a client calls this only for itself (optimistic). */
function applyFace(seat, face, { quiet = false } = {}) {
  if (!G || !TS_FACES.includes(face)) return;
  G.faces = G.faces ?? {};
  if (G.faces[seat] === face) return;
  G.faces[seat] = face;
  if (!quiet && seat !== mySeat()) tsToast(seat, face);
  netPush();
  if (skinOn()) tsRepaint();
}

function tsSetMyFace(face) {
  if (online() && !isHost()) NET.send({ t: "face", pid: U.myPid, face });
  applyFace(mySeat(), face, { quiet: true });
}

function tsOpenFaceMenu(opener) {
  if (document.querySelector(".ts-facemenu")) return;
  const me = mySeat();
  const box = document.createElement("div");
  box.className = "ts-facemenu"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", t("faceMenu"));
  box.innerHTML = `<h3>${t("faceMenu")}</h3><div class="ts-facegrid">${TS_FACES.map((f) =>
    `<button type="button" class="ts-face-opt" data-face="${f}" aria-pressed="${tsFace(me) === f}">${tsFaceIcon({ seat: me, face: f, size: 54 })}${t("face_" + f)}</button>`).join("")}</div>`;
  document.body.appendChild(box);
  const close = () => {
    document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onOut, true);
    box.classList.add("closing");
    setTimeout(() => box.remove(), reduceMotion() ? 0 : msToken("--pk-motion-sideskift-duration", 200));
    document.getElementById("tsmirror")?.focus({ preventScroll: true });
  };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  const onOut = (e) => { if (!box.contains(e.target) && e.target !== opener) close(); };
  box.querySelectorAll("[data-face]").forEach((b) => b.onclick = () => { play("confirm"); tsSetMyFace(b.dataset.face); close(); });
  document.addEventListener("keydown", onKey);
  document.addEventListener("pointerdown", onOut, true);
  box.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
}

function tsToast(seat, face) {
  const TS = tsState();
  if (!skinOn() || TS.toast || !G?.players[seat]) return;
  TS.toast = true;
  const el = document.createElement("div");
  el.className = "ts-toast"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
  el.innerHTML = `${tsFaceIcon({ seat, face, size: 34 })}<span>${esc(t("faceToast", G.players[seat].name, t("face_" + face)))}</span>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add("in"));
  setTimeout(() => { el.classList.remove("in"); setTimeout(() => { el.remove(); TS.toast = false; }, 300); }, 1600);
}

// A client learns of faces from the host's state; show the most telling change.
function tsToastChanges(before, after) {
  const me = mySeat();
  const changed = Object.keys(after).map(Number).filter((i) => i !== me && after[i] !== before[i] && TS_FACES.includes(after[i]));
  if (!changed.length) return;
  const pick = changed.find((i) => after[i] === "lur") ?? changed[0];
  tsToast(pick, after[pick]);
}

// Bots read the reveal like people do: the author of a lie that worked looks
// smug, the ones it fooled look caught out, the ones who found the truth laugh.
function botsReact(o) {
  if (!o || !G?.votes) return;
  const voters = Object.entries(G.votes).filter(([, id]) => id === o.id).map(([v]) => +v);
  if (o.kind === "truth") {
    voters.filter(isBot).forEach((v) => applyFace(v, "ler", { quiet: true }));
    if (G.gmStole && isBot(G.gm)) applyFace(G.gm, "lur");
    return;
  }
  if (!voters.length) return;
  voters.filter(isBot).forEach((v) => applyFace(v, Math.random() < 0.6 ? "sjokk" : "svett", { quiet: true }));
  (o.authors ?? []).filter(isBot).forEach((a) => applyFace(a, "lur"));
}

function pkIntro({ manual = false } = {}) {
  const force = manual || new URLSearchParams(location.search).has("intro");
  // The cold open respects Reduced Motion, posed fixtures, join links and file://
  // (the single-file build carries no media). Asking for it by button overrides
  // all but the last: a person who taps "Se filmen" has chosen to watch.
  if (location.protocol === "file:") return;
  if (!force && (bootFx || bootRoom || !skinOn() || reduceMotion())) return;
  if (document.querySelector(".pk-intro")) return;
  const lang = U.lang === "en" ? "en" : "nb";
  const box = document.createElement("div");
  box.className = "pk-intro";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", t("introLabel"));
  box.innerHTML = `<video src="media/intro-${lang}.mp4" poster="media/intro-first.jpg" muted playsinline autoplay preload="auto" aria-hidden="true"></video>
    <button class="pk-intro-play" type="button" hidden>${mkIcon("play", 28)}<span>${t("introPlay")}</span></button>
    <button class="pk-intro-skip" type="button">${t("introSkip")}</button>`;
  document.body.appendChild(box);
  const v = box.querySelector("video"), playBtn = box.querySelector(".pk-intro-play");
  let done = false, started = false, cap = null;
  const onKey = (e) => { if (e.key === "Escape") end(); };
  function end() {
    if (done) return;
    done = true; clearTimeout(cap);
    document.removeEventListener("keydown", onKey);
    box.classList.add("out");
    setTimeout(() => box.remove(), msToken("--pk-motion-sideskift-duration", 200) + 120);
  }
  // Autoplay refused (Low Power Mode, an in-app browser, a slow first byte): keep
  // the poster up with a play button instead of vanishing. That silent give-up is
  // why the film could go unseen on a phone (2026-12-07).
  function offerPlay() { if (!started && !done) playBtn.hidden = false; }
  v.addEventListener("playing", () => {
    started = true; playBtn.hidden = true;
    clearTimeout(cap); cap = setTimeout(end, 13500);   // the ~12 s film plus slack, counted from the first frame
  });
  v.addEventListener("ended", end);
  v.addEventListener("error", end);
  playBtn.addEventListener("click", (e) => { e.stopPropagation(); v.play?.()?.catch?.(end); });
  box.addEventListener("click", () => { if (started) end(); else v.play?.()?.catch?.(() => {}); });
  document.addEventListener("keydown", onKey);
  setTimeout(offerPlay, 2500);
  cap = setTimeout(() => { if (!started) end(); }, manual ? 60000 : 20000);   // never trap Home behind a stalled decoder
  v.play?.()?.catch?.(offerPlay);
  box.querySelector(".pk-intro-skip").focus({ preventScroll: true });
}
pkIntro();
