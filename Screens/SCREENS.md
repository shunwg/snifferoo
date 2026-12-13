# Skjermregisteret — 01–25

Alle visuelle referanser i dette prosjektet bruker **skjermnummer**. Si «endre 07», ikke «den lilla skjermen med kortet». Da vet alle fire nøyaktig hva som menes — i chat, i commits og i Claude-økter.

**Kontrakten:** numrene er permanente. En ny skjerm får neste ledige nummer (19+), selv om den hører hjemme midt i flyten. Numre gjenbrukes aldri.

## Slik ser du skjermene

| Verktøy | Kommando / lenke |
|---|---|
| Hele galleriet (levende, alltid ferskt) | `node Tools/serve-lab.mjs` → <http://localhost:8787/Lab/gallery.html> (dyplenke: `#s07`) |
| Én skjerm i full størrelse | <http://localhost:8787/Lab/index.html?fixture=07> |
| Uten server (dobbeltklikk) | `dist/Lurendreier.html?fixture=07` — virker på `file://` |
| Stillbilder (denne mappa) | `node Tools/snap-screens.mjs` (alle) eller `… 07` (én) — regenerer etter UI-endringer og commit dem sammen |

**Stiler.** Registeret og PNG-ene viser Høylytt, standardstilen siden 13.12.2026 (DESIGN §10). De samme 26 skjermene finnes i femten andre stiler (velges under «Stil» på 18 og 19): Klassisk (den grå stilen fra DESIGN §2), Protokoll og de tretten andre lookene Sendetid, Nattmøte, Rosetrykk, Hyttekveld, Utslag, Svart på hvitt, Kryssord, Snakkeboble, Napp, Hull, Maska, Tampen brenner og Falsk. Se en skjerm i en stil med `?fixture=13&skin=nattmote` (`classic`, `protokoll`, `sendetid`, `nattmote`, `rosetrykk`, `hyttekveld`, `utslag`, `svarthvitt`, `kryssord`, `snakkeboble`, `napp`, `hull`, `maska`, `tampen`, `falsk`). Hva hver look gjør på 13 og 14 står i `.design/looks/spec.md`.

Skjermene er *poserte*: faste spillere (Åse, Markus, Ingrid, Jonas), faste poeng, faste stemmer — definert i `Lab/js/fixtures.js`, voktet av `node --test Lab/js/fixtures.test.mjs`. PNG-ene er referanse, ikke fasit — galleriet er alltid sannheten.

## Registeret

| Nr | Skjerm-id | Navn | Hva den viser | PNG |
|---|---|---|---|---|
| 01 | `HOME` | Hjem | Tittel, maskot, språkvelger, «Nytt spill» | [01](png/01-home.png) |
| 02 | `LANG` | Språkvalg | Norsk / English (førstegangsflyt) | [02](png/02-lang.png) |
| 03 | `MODE` | Spillmodus | Én telefon (hotseat) vs hver sin telefon (party) | [03](png/03-mode.png) |
| 04 | `PLAYERS` | Spillere | Navneliste 3–8, legg til/fjern | [04](png/04-players.png) |
| 05 | `PARTYSETUP` | Party-oppsett | Ditt navn + antall roboter (Lab) | [05](png/05-partysetup.png) |
| 06 | `SETUP` | Spilloppsett | Spillengde (8/15/25) + brettvalg + **frister** (PRD §5.2a: på/av + lengder) + start. Fixturen poserer party-modus, siden fristene kun finnes der | [06](png/06-setup.png) |
| 07 | `GM_INTRO` | Ny spillmester | «X er spillmester» + runde-banner | [07](png/07-gm_intro.png) |
| 08 | `GM_DASH` | Spillmester-pulten | Ordet, hemmelig sannhet (hold for å se), lokkemat-felter, innsjekk-chips, «Åpne avstemning» | [08](png/08-gm_dash.png) |
| 09 | `BLUFF` | Dikt en løgn | Spillerbanner, ordet, løgn-tekstfelt | [09](png/09-bluff.png) |
| 10 | `WAIT` | Venterommet | Party: chips tikker inn, spillmesteren dikter | [10](png/10-wait.png) |
| 11 | `VOTE` | Avstemning | A/B/C-alternativer, eget svar skjult | [11](png/11-vote.png) |
| 12 | `VOTEWAIT` | Stemmene tikker inn | Live-telling per alternativ | [12](png/12-votewait.png) |
| 13 | `REVEAL` | Avsløringen | Løgn for løgn, hvem som stemte (initialer), oppslutningen vokser som en sløyfe på rosetten, sannheten sist | [13](png/13-reveal.png) |
| 14 | `BOARD` | Brettet | Brikker hopper, +poeng-chips, «Neste runde» | [14](png/14-board.png) |
| 15 | `OMKAMP` | Omkamp | Uavgjort forbi mål → én brutal ekstrarunde | [15](png/15-omkamp.png) |
| 16 | `WINNER` | Vinner | Seier med krone i poenglista, «Størst oppslutning» til den rommet trodde mest på (skjules ved 0) | [16](png/16-winner.png) |
| 17 | `RULES` | Slik spiller du | Illustrert 30-sekunders regelgjennomgang | [17](png/17-rules.png) |
| 18 | `ABOUT` | Om | Kreditering + personvernlinja | [18](png/18-about.png) |
| 19 | `PROFILE` | Profilen din | Ansiktet ditt, navn, nivå og **ry** (rating minus usikkerhet, så det stiger først når du gjør det godt gang på gang), «Endre utseendet», formkurve for de siste 10 spillene, topp tre/fant sannheten/lurt totalt/lengste seiersrekke, rating ± usikkerhet, siste fem spill, spillerne på denne telefonen (trykk for spillerkort), «Slett profilen» (PRD §2.1) | [19](png/19-profile.png) |
| 20 | `HOST_LOBBY` | Vertens lobby | Romkode, delbar lenke, navnefelt, spillerliste med rating, robot-utfyll, «Start spillet» (låst under 3 spillere) | [20](png/20-host_lobby.png) |
| 21 | `JOIN` | Bli med | Kodefelt (fylles av delelenka), navn, kobler-til/feilet — og alltid en vei ut til robotspill | [21](png/21-join.png) |
| 22 | `LOBBY_WAIT` | Venter på verten | Klientens lobby: romkode + hvem som er inne | [22](png/22-lobby_wait.png) |
| 23 | `CONNLOST` | Mistet kontakten | 30 s nedtelling, prøv igjen, «fortsett på én telefon» | [23](png/23-connlost.png) |
| 24 | `FRIENDS` | Spill med venner | Inngangen til «Spill med venner»: navn én gang, så «Lag rom» og «Bli med» side om side, og «Spill mot roboter» under (demo uten andre folk, uten nett). Ligger foran 20 i flyten, men fikk 24 fordi numre er permanente | [24](png/24-friends.png) |
| 25 | `SIGNIN` | Logg inn | Google/Apple foran nett-modusene. **Inert til `AUTH_CONFIG` er fylt ut** (`AUTH-SETUP.md`) — uten oppsett vises den aldri. Har alltid en vei ut til én telefon | [25](png/25-signin.png) |
| 26 | `AVATAR` | Utseendet ditt | Lag din egen figur: hudtone, frisyre, hårfarge, skjegg, briller. Genseren følger plassfargen. «Prøv uttrykkene» viser alle sju ansiktene. «Hent farger fra et bilde» leser hud- og hårfarge (og langt hår/skjegg) lokalt; bildet lagres aldri. «Lagre utseendet» er låst til noe er endret | [26](png/26-avatar.png) |

**Filer:** alle skjermene tegnes av `Lab/js/ui.js` (`SCREENS.<ID>`); utseendet bor i `Lab/css/screens.css` + `components.css` (og `themes.css` for 14). Tekstene bor i `Lab/js/state.js` (`STR`, nb + en). Endrer du utseende: kjør `node --test Lab/js/fixtures.test.mjs`, sjekk galleriet, og `node Tools/snap-screens.mjs NN`.

## Overlegg (uten nummer)

Disse ligger *oppå* skjermene og refereres med navn:

| Navn | Hva | Hvor i koden |
|---|---|---|
| Handover | «Gi telefonen til X» — personvernskjold i hotseat | `ui.js hand()` |
| Avslutt-bekreftelse | «Avslutte spillet?» — vises når tilbake-knappen trykkes midt i et spill. Teksten er ulik for lokalt spill, gjest og vert (verten river rommet for alle) | `ui.js confirmQuit()` |
| Sent-inn-varsel | Grønt banner øverst: «X tok over plassen — og poengene — til Kåre 🤖». Den som kom inn ser i tillegg at hen sitter over denne runden. Varer runden ut | `ui.js lateNoteHtml()` |
| Sirene | Siste 5 sekunder: skjermkantene pulserer i bluffPink, ett mykt tofonet varsel og én vibrasjon idet den starter. Vises KUN når du fortsatt skylder et svar (09/11/08) — aldri på en venteskjerm | `ui.js sirenSet()` |
| Blits | Gult lysglimt ved «Åpne avstemning» | `ui.js flashScreen()` |
| Spillerkort | Trykk på et navn i lobbyen (20/22), på vinnerskjermen eller i «Spillere på denne telefonen» (19): ansikt, ry og nivå, formkurve og tall. Esc lukker, fokus går tilbake dit du var | `ui.js pcardOpen()` |
| GM-slør | Lilla puls + risting ved GM-steal | `ui.js doRevealStep()` |
| Feiringer | Lottie-konfetti, Gullnese-glitter, Mål-landemerker | `Lab/js/lottie.js` + `Resources/Lottie/` |

## Kommer (får nummer når de finnes)

Neste ledige nummer er **26**. Ennå ikke bygget: **Pause/Innstillinger** (PRD §8). Den som bygger dem: legg til fixture i `fixtures.js`, gi neste ledige nummer her, kjør snap.

*(19 gikk til Profilen din fordi den ble bygget først — numre tildeles i den rekkefølgen skjermene faktisk finnes, aldri etter plan.)*
