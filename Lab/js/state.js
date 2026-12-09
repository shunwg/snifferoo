// state.js — UI state, i18n and small helpers for the Lab. Lane B owns this file.
// Rules live in engine.js (Lane A); this file only carries screen-flow state.

export const STR = {
  nb: {
    title: "Lurendreier", demo: "lab", pickLang: "Velg språk",
    mode: "Hvordan vil du spille?", hotseatName: "Én telefon", hotseatSub: "Én telefon går rundt bordet.",
    partyName: "Hver sin telefon", partySub: "Motspillerne er roboter. Du starter som ordstyrer.",
    players: "Hvem spiller?", addPlayer: "+ Legg til spiller", namePh: "Navn…", needPlayers: "3–8 spillere",
    yourName: "Ditt navn", bots: "Roboter", next: "Neste",
    length: "Spillengde", theme: "Brett", kort: "Kort · til 8", std: "Standard · til 15", mara: "Maraton · til 25",
    salongen: "Salongen", fjellet: "Fjellet", rom: "Verdensrommet", begin: "Start spillet",
    gmIs: (n) => `${n} er ordstyrer`, youAreGm: "Du er ordstyrer", tagline: "Les rommet.", roundN: (r) => `Runde ${r}`,
    gmHint: "Bare ordstyreren ser dette skjermbildet.",
    theWord: "Ordet er", secret: "Hemmelig sannhet", peek: "Hold for å se sannheten",
    decoys: "Dine falske svar (0–2, ett holder)", decoyPh: (i) => `Falskt svar ${i}…`,
    passOn: "Send telefonen videre", giveTo: (n) => `Gi telefonen til ${n}`, noPeek: "Ikke titt.", hold: "Hold",
    yourBluff: (w) => `Hva betyr «${w}»?`, bluffPh: "Skriv en løgn som kunne stått i ordboka…",
    emptyBluff: "Selv en dårlig løgn er bedre enn ingen.", lockIn: "Lever løgnen",
    // Fasefrister (PRD §5.2a)
    tooLate: "For sent. Runden gikk videre uten deg.",
    timeUp: "Tiden er ute.", tenLeft: "Ti sekunder igjen.",
    clockBluff: "til å dikte", clockWait: "til alle er inne", clockDecoy: "til avstemningen åpner",
    clockVote: "til å stemme", clockReveal: "til neste avsløring",
    timerTitle: "Frister", timerOn: "På", timerOff: "Av",
    timerBluffLabel: "Tid til å dikte en løgn", timerVoteLabel: "Tid til å stemme",
    timerHint: "Rekker du ikke fristen, går runden videre uten svaret ditt. Du er med igjen neste runde.",
    allIn: "Alle løgnene er inne.", waitingFor: "Venter på", thinkingDots: "tenker…", openVote: "Åpne avstemning",
    gmComposing: (n) => `${n} skriver falske svar`, shuffling: "Ordstyreren blander kortene…",
    votingTime: (n) => `${n}, hva er sannheten?`, yourVote: "Hva er sannheten?", cantOwn: "(ditt eget svar er skjult)",
    votesIn: "Stemmene tikker inn", youVoted: "Din stemme er levert.",
    revealTitle: "Avsløringen",
    tapReveal: "Trykk for å avsløre neste", skip: "Neste ▸", votes: (n) => (n === 1 ? "1 stemme" : `${n} stemmer`), by: "skrevet av", theTruth: "SANNHETEN",
    votersLabel: (names) => (names ? `Stemte på dette: ${names}` : "Ingen stemmer"),
    revealSr: (letter, authors, votes) => `${letter}: skrevet av ${authors}. ${votes}.`,
    revealSrTruth: (letter, text, votes) => `✓ Sannheten: ${letter}, ${text}. ${votes}.`,
    you: "deg", gmDecoy: "ordstyrerens falske svar", gmSteal: "Ingen fant sannheten. Ordstyreren tar +2.",
    doubleHit: (n) => `${n} skrev sannheten uten å vite det. +3`, toBoard: "Til brettet!",
    board: "Brettet", boardTavle: "Poengtavla", boardSub: (t) => `Først til ${t}. Sjekkes når alle har vært ordstyrer.`,
    nextRound: "Neste runde", winner: (n) => `${n} vant!`, shared: "Delt seier!",
    restOfYou: "Resten av dere: godt forsøk.", topBackingTitle: "Kveldens lurendreier",
    topBackingDetail: (name, n) => `${name} lurte bordet ${n === 1 ? "én gang" : `${n} ganger`}.`,
    standingsLabel: "Resultat",
    playAgain: "Spill igjen", pts: "p",
    rules: "+2 riktig svar · +1 per spiller løgnen din lurte · +2 til ordstyreren hvis ingen fant fasiten",
    omkamp: "Omkamp!", omkampSub: (ns) => `${ns} står likt forbi mål. Én ekstra runde, og alle stemmer.`,
    homePitch: "Villed de andre. Se sannheten selv.",
    // GM intro (06/11): what this round asks of you, in the same two verbs as the pitch.
    gmJob: "Bare du ser sannheten. Hold ansiktet i ro.", playerJob: "Villed de andre. Se sannheten selv.", gmSees: (n) => `Bare ${n} ser sannheten. Resten av dere: villed hverandre.`,
    homeNewGame: "Nytt spill", homeHowTo: "Slik spiller du", homeAbout: "Om",
    rulesTitle: "Slik spiller du", rulesSub: "Én runde på 30 sekunder",
    rulesStep1t: "Ordstyreren trekker", rulesStep1b: "Ett obskurt ord. Bare ordstyreren får se hva det betyr.",
    rulesStep2t: "Alle andre dikter", rulesStep2b: "Skriv en forklaring så troverdig at den kunne stått i ordboka.",
    rulesStep3t: "Ordstyreren åpner avstemningen", rulesStep3b: "Alle svarene stokkes, og hvert av dem får en bokstav.",
    rulesStep4t: "Alle stemmer", rulesStep4b: "Se sannheten blant løgnene. Ditt eget svar kan du ikke stemme på.",
    rulesStep5t: "Avsløringen", rulesStep5b: "Svarene snus. Du får ett poeng for hver du villedet.",
    rulesStep6t: "Kappløpet", rulesStep6b: "Poeng flytter brikken din mot mål. Først forbi vinner.",
    rulesStep6tTavle: "Poengtavla", rulesStep6bTavle: "Ordstyreren fører en strek per poeng. Først forbi målet vinner.",
    rulesBacking: "Én lurt spiller = ett poeng. Å ha rett er valgfritt.",
    rulesScoreEyebrow: "Poeng",
    rulesScore1: "Du stemte på sannheten",
    rulesScore2: "Per stemme løgnen din lurte",
    rulesScore3: "Ingen fant sannheten",
    rulesScore4: "Du skrev nesten sannheten",
    rulesBack: "Tilbake",
    aboutTitle: "Om Lurendreier",
    aboutBlurb: "Lurendreier er et sosialt bløffespill med to oppgaver: villed de andre, og se sannheten selv. Én spiller, ordstyreren, kjenner fasiten. Alle andre skriver en troverdig, men oppdiktet forklaring. Svarene vises anonymt, før alle stemmer på det de tror er riktig. Finner du sannheten, får du poeng. Går noen på løgnen din, får du poeng for hver av dem. Du vinner ikke nødvendigvis ved å ha rett, men ved å lese rommet godt nok til å vite hva de andre vil tro på. Den som lurer bordet best, er kveldens lurendreier.",
    aboutCredits: "Skrifter og lyder: Fredoka (OFL), lottie-web (MIT), Kenney (CC0).",
    // Honest, not reassuring: the moment a profile is persisted, "vi lagrer
    // ingenting" is an over-claim. PRD §10 / ONLINE-PLAY.md «den ærlige linja».
    // Oppdatert 2026-08-15: med innlogging er «bare i denne nettleseren» ikke
    // lenger sant for de som logger inn, og da skal det ikke stå der heller.
    aboutPrivacy: "Ingen server ser selve spillet. Kort, løgner og stemmer går rett mellom telefonene. Spiller du på én telefon, ligger profilen din (navn, rating og hvor mange du har lurt) bare i denne nettleseren. Logger du inn med Google eller Apple, lagrer vi navn, bilde og rating hos Supabase. Du kan slette alt når du vil.",
    homeProfile: "Profilen din",
    profileTitle: "Profilen din", profileGames: "Spill", profileWins: "Seire",
    profileBacking: "Lurt totalt", profileLast: "Siste spill",
    profileBest: (n) => `Toppnotering: ${n}`,
    profileWipe: "Slett profilen", back: "Tilbake",
    profilePrivacy: "Alt dette ligger bare på denne enheten. Sletter du det, er det borte. Vi har ingen kopi.",
    profileErase: "Du kan slette alt når du vil.",
    themeBtn: "Bytt brett", soundBtn: "Lyd",
    profileRating: "Rating",
    profileHint: "Ratingen starter på 1000 og flytter seg etter hvert spill.",
    ratingDelta: (n) => `${n >= 0 ? "+" : ""}${n} rating`,
    // Nett-rom (PRD §2.1)
    modeFriends: "Spill med venner", modeFriendsSub: "Del en kode. Alle spiller fra sin egen telefon.",
    signinTitle: "Logg inn",
    signinSub: "Spill med andre krever konto, så ratingen din følger deg fra telefon til telefon.",
    signinGoogle: "Fortsett med Google",
    signinApple: "Fortsett med Apple",
    signinPending: "Sender deg videre…",
    signinHotseat: "Spill på én telefon i stedet",
    // Honest, per PRD §10: the moment a backend holds a profile, "ingen server
    // ser spillet ditt" stops being true and must stop being said.
    signinPrivacy: "Vi lagrer navn, bilde og rating hos Supabase. Selve spillet går fortsatt direkte mellom telefonene.",
    signoutGo: "Logg ut",
    authExpired: "Innloggingen gikk ut. Logg inn på nytt.",
    authUnavailable: "Innlogging er ikke satt opp ennå.",
    friendsTitle: "Spill med venner",
    friendsHostTitle: "Lag et rom",
    friendsHostSub: "Du velger lengde, brett og frister. De andre får en kode av deg.",
    friendsHostGo: "Lag rom",
    friendsJoinTitle: "Bli med i et rom",
    friendsJoinSub: "Skriv koden du har fått.",
    friendsBotsTitle: "Ingen andre her ennå?",
    friendsBotsSub: "Spill mot datamaskinspillere på denne telefonen. Fint for å vise frem spillet. Trenger ikke nett.",
    friendsBotsGo: "Spill mot roboter",
    modeOpen: "Spill over nett", modeOpenSub: "Hopp rett inn i et spill som er i gang. Roboter holder plassene til folk kommer.",
    openConnecting: "Finner rommet…",
    openBotsOnly: "Du spiller mot roboter akkurat nå. Første som kommer inn, tar plassen til en av dem.",
    openHostLeft: "Verten dro. Vi starter en ny runde her.",
    openReclaim: "Verten dro. Kobler til på nytt…",
    againYours: "Du vant. Velg neste spill.",
    againWaiting: (n) => `${n} vant, og velger neste spill…`,
    againGo: "Start neste spill",
    lobbyTitle: "Vertens lobby", lobbyCode: "Romkode", lobbyCopy: "Kopier lenke", lobbyCopied: "Kopiert!",
    lobbyShareHint: "Send lenka eller les koden høyt. Alle som åpner den, havner rett i rommet.",
    lobbyPlayers: (n) => `${n} inne`,
    lobbyNeed: (n) => `Trenger ${n} flere, eller fyll opp med roboter`,
    lobbyBots: "Roboter", lobbyStart: "Start spillet",
    lobbyJoinInstead: "Har du en kode? Bli med i stedet",
    lobbyWaiting: "Venter på verten", lobbyWaitingSub: "Verten starter når alle er inne.",
    lobbyYou: "deg", lobbyHost: "vert", lobbyOffline: "borte",
    joinTitle: "Bli med i et rom", joinCode: "Romkode", joinName: "Navnet ditt",
    joinGo: "Bli med", joinConnecting: "Kobler til…",
    joinFailNoRoom: "Fant ikke rommet. Sjekk koden, eller så er spillet over.",
    joinFailTimeout: "Fikk ikke kontakt. Nettet ditt slipper kanskje ikke gjennom.",
    joinFailGeneric: "Noe gikk galt med tilkoblingen.",
    joinFailOver: "Spillet er ferdig. Be om en ny kode.",
    joinFailFull: "Rommet er fullt. Åtte er maks.",
    joinPlayBots: "Spill mot roboter i stedet",
    lobbyLateWindow: "Døra står åpen hele spillet. Kommer du sent, blir du med likevel.",
    lateJoined: (n) => `${n} kom inn i spillet`,
    lateTookSeat: (n, bot) => `${n} tok over plassen og poengene til ${bot}`,
    lateWaiting: (n) => `${n} venter på tur`,
    lateSeated: (n) => `${n} er med fra nå, og starter likt med sisteplassen`,
    lateNextRound: "Du er inne. Runden som går nå ser du på; du spiller fra neste.",
    watchingRound: "Du ser på denne runden",
    back: "Tilbake",
    quitTitle: "Avslutte spillet?",
    quitBodyLocal: "Stillingen forsvinner. Ingen omkamp, ingen anger.",
    quitBodyOnline: "Du forlater rommet. De andre spiller videre uten deg.",
    quitBodyHost: "Du er vert. Forlater du, er rommet over for alle.",
    quitYes: "Avslutt", quitNo: "Fortsett å spille",
    lostTitle: "Mistet kontakten", lostSub: (s) => `Prøver å koble til igjen… ${s} s`,
    lostRetry: "Prøv igjen nå", lostHotseat: "Fortsett på én telefon",
    lostHostGone: "Verten forlot rommet, så det er over. Dere kan fortsette her på én telefon.",
    netNoPeer: "Nett-spill krever nettleser-versjonen med PeerJS.",
    lobbyRoomOf: (n) => `${n} sitt rom`,
    joinConnectingTo: (c) => `Kobler til rom ${c}…`,
    backToLobby: "← Tilbake til lobbyen",
    setupForRoom: "Du er vert. Dette gjelder hele rommet.",
    // Protokoll — the opt-in skin (.design/remake-01/spec.md §Copy). The council
    // is a farce everyone is in on: bluffs are struck, the truth is carried.
    // 2026-12-09: the story is "mislead the others, see the truth yourself", so a lie that
    // fooled someone is not "exposed": it is a lie, and it misled n. The truth was seen.
    skinLabel: "Utseende", skinClassic: "Klassisk", skinProtokoll: "Protokoll",
    verdictStruck: "Løgn", verdictCarried: "Sant",
    fooled: (n) => `villedet ${n}`, foundIt: "så den",
    privateMeeting: "Lukket møte",
    urneSlips: (n) => `${n} ${n === 1 ? "lapp" : "lapper"} i urna`,
    bluffIn: "Forslaget ditt ligger i urna",
    tableLabel: "Bordet sett fra plassen din: hvem som fortsatt skriver, og hvem som har lagt lappen i urna.",
    tavleLabel: "Poengtavla på veggen. Ordstyreren fører en strek for hvert poeng.",
    tallyPlayer: "Spiller", tallyTotal: "Sum", tallyGoal: "Mål",
    faceMenu: "Sett opp et ansikt", faceMirror: "Velg ansiktsuttrykket ditt", faceStripLabel: "Ansiktene rundt bordet",
    faceToast: (n, f) => `${n}: ${f}`, tsDone: "lappen er i urna",
    face_pokerfjes: "Pokerfjes", face_lur: "Lur", face_mistenksom: "Mistenksom", face_sjokk: "Sjokkert", face_ler: "Ler", face_svett: "Svett",
    introSkip: "Hopp over",
    introWatch: "Se filmen", introPlay: "Spill av filmen",
    introLabel: "Intro: fire spillere, én sannhet",
    ownProposal: "Ditt forslag",
    aboutCreditsSkin: "Skrifter og lyder: Fredoka, Gloock og Atkinson Hyperlegible (OFL), lottie-web (MIT), Kenney (CC0).",
  },
  en: {
    // A translation of "Lurendreier" (renamed 2026-12-07 from Ordføreren, whose
    // English sibling was Wor(l)d-Leader). The political frame went with the old
    // name: the game is now told as what it is at the table, people writing lies
    // and reading each other. "The Chair" stays as the game master's title — it
    // names a role at the table, not an assembly.
    title: "Trickster", demo: "lab", pickLang: "Choose language",
    mode: "How do you want to play?", hotseatName: "One phone", hotseatSub: "One phone goes round the table.",
    partyName: "A phone each", partySub: "Your opponents are bots. You start as the Chair.",
    players: "Who's playing?", addPlayer: "+ Add player", namePh: "Name…", needPlayers: "3–8 players",
    yourName: "Your name", bots: "Bots", next: "Next",
    length: "Game length", theme: "Board", kort: "Short · to 8", std: "Standard · to 15", mara: "Marathon · to 25",
    salongen: "The Parlor", fjellet: "The Mountain", rom: "Outer Space", begin: "Start the game",
    gmIs: (n) => `${n} is the Chair`, youAreGm: "You are the Chair", tagline: "Read the room.", roundN: (r) => `Round ${r}`,
    gmHint: "Only the Chair sees this screen.",
    theWord: "The word is", secret: "Secret truth", peek: "Hold to see the truth",
    decoys: "Your false answers (0–2, one is enough)", decoyPh: (i) => `False answer ${i}…`,
    passOn: "Pass the phone on", giveTo: (n) => `Give the phone to ${n}`, noPeek: "No peeking.", hold: "Hold",
    yourBluff: (w) => `Your turn to invent. What does “${w}” mean?`, bluffPh: "Write a credible lie…",
    emptyBluff: "Even a bad lie beats no lie.", lockIn: "Submit the lie",
    // Phase timers (PRD §5.2a)
    tooLate: "Too late. The round moved on without you.",
    timeUp: "Time's up.", tenLeft: "Ten seconds left.",
    clockBluff: "to make one up", clockWait: "until everyone's in", clockDecoy: "until voting opens",
    clockVote: "to vote", clockReveal: "to the next reveal",
    timerTitle: "Timers", timerOn: "On", timerOff: "Off",
    timerBluffLabel: "Time to write a lie", timerVoteLabel: "Time to vote",
    timerHint: "Miss the deadline and the round moves on without your answer. You're back in next round.",
    allIn: "All lies accounted for.", waitingFor: "Waiting for", thinkingDots: "thinking…", openVote: "Open the vote",
    gmComposing: (n) => `${n} is composing decoys`, shuffling: "The Chair shuffles the cards…",
    votingTime: (n) => `${n}, what's the truth?`, yourVote: "What's the truth?", cantOwn: "(your own answer is hidden)",
    votesIn: "Votes are coming in", youVoted: "Your vote is in.",
    revealTitle: "The Reveal",
    tapReveal: "Tap to reveal the next one", skip: "Next ▸", votes: (n) => (n === 1 ? "1 vote" : `${n} votes`), by: "written by", theTruth: "THE TRUTH",
    votersLabel: (names) => (names ? `Voted for this: ${names}` : "No votes"),
    revealSr: (letter, authors, votes) => `${letter}: written by ${authors}. ${votes}.`,
    revealSrTruth: (letter, text, votes) => `✓ The truth: ${letter}, ${text}. ${votes}.`,
    you: "you", gmDecoy: "the Chair's false answer", gmSteal: "Nobody found the truth. The Chair takes +2.",
    doubleHit: (n) => `${n} simply wrote the truth. +3!`, toBoard: "To the board!",
    board: "The board", boardTavle: "Scoreboard", boardSub: (t) => `First to ${t}. Checked when everyone has been the Chair.`,
    nextRound: "Next round", winner: (n) => `${n} wins!`, shared: "Shared victory!",
    restOfYou: "The rest of you: nice try.", topBackingTitle: "Trickster of the night",
    topBackingDetail: (name, n) => `${name} fooled the table ${n === 1 ? "once" : `${n} times`}.`,
    standingsLabel: "Standings",
    playAgain: "Play again", pts: "p",
    rules: "+2 correct vote · +1 per player your lie fooled · +2 to the Chair if nobody finds the truth",
    omkamp: "Sudden death!", omkampSub: (ns) => `${ns} are tied past the line. One extra round, and everyone votes.`,
    homePitch: "Mislead the others. See the truth yourself.",
    gmJob: "Only you see the truth. Keep a straight face.", playerJob: "Mislead the others. See the truth yourself.", gmSees: (n) => `Only ${n} sees the truth. Everyone else: mislead each other.`,
    homeNewGame: "New game", homeHowTo: "How to play", homeAbout: "About",
    rulesTitle: "How to play", rulesSub: "One round in 30 seconds",
    rulesStep1t: "The Chair draws", rulesStep1b: "One obscure word. Only the Chair sees what it means.",
    rulesStep2t: "Everyone else invents", rulesStep2b: "Write a definition so credible it could sit in the dictionary.",
    rulesStep3t: "The master opens the vote", rulesStep3b: "Lies, truth and decoys are shuffled into A, B, C …",
    rulesStep4t: "Everyone votes", rulesStep4b: "See the truth among the lies. You cannot vote for your own answer.",
    rulesStep5t: "The reveal", rulesStep5b: "The answers turn over. You score a point for everyone you misled.",
    rulesStep6t: "The race", rulesStep6b: "Points move your pawn toward the goal. First past the line wins.",
    rulesStep6tTavle: "The scoreboard", rulesStep6bTavle: "The Chair marks one stroke per point. First past the goal wins.",
    rulesBacking: "One player fooled = one point. Being right is optional.",
    rulesScoreEyebrow: "Points",
    rulesScore1: "You voted for the truth",
    rulesScore2: "Per vote your lie fooled",
    rulesScore3: "Nobody found the truth",
    rulesScore4: "Double hit: you nearly wrote the truth",
    rulesBack: "Back",
    aboutTitle: "About Trickster",
    aboutBlurb: "Trickster is a party game with two jobs: mislead the others, and see the truth yourself. One player, the Chair, knows the real meaning. Everyone else writes a believable fake, then the room votes anonymously. Find the truth and you score; every player who falls for your lie scores you a point too. Being right is not the whole game: you win by reading the room well enough to know what people are ready to believe. Whoever fools the table best is the trickster of the night.",
    aboutCredits: "Fonts and audio: Fredoka (OFL), lottie-web (MIT), Kenney (CC0).",
    // Honest, not reassuring — see the nb note above.
    aboutPrivacy: "No server sees the game itself. Cards, lies and votes go straight between the phones. If you play on one phone, your profile (name, rating and how many you have fooled) lives only in this browser. If you sign in with Google or Apple, we store your name, picture and rating with Supabase. You can delete all of it whenever you like.",
    homeProfile: "Your profile",
    profileTitle: "Your profile", profileGames: "Games", profileWins: "Wins",
    profileBacking: "Players fooled", profileLast: "Recent games",
    profileBest: (n) => `Personal best: ${n}`,
    profileWipe: "Delete profile", back: "Back",
    profilePrivacy: "All of this lives on this device only. Delete it and it's gone. We hold no copy.",
    profileErase: "You can delete all of it whenever you like.",
    themeBtn: "Change board", soundBtn: "Sound",
    profileRating: "Rating",
    profileHint: "Your rating starts at 1000 and moves after every game.",
    ratingDelta: (n) => `${n >= 0 ? "+" : ""}${n} rating`,
    // Online rooms (PRD §2.1)
    modeFriends: "Play with friends", modeFriendsSub: "Share a code. Everyone plays from their own phone.",
    signinTitle: "Sign in",
    signinSub: "Playing with other people needs an account, so your rating follows you from phone to phone.",
    signinGoogle: "Continue with Google",
    signinApple: "Continue with Apple",
    signinPending: "Taking you there…",
    signinHotseat: "Play on one phone instead",
    signinPrivacy: "We store your name, picture and rating with Supabase. The game itself still runs directly between the phones.",
    signoutGo: "Sign out",
    authExpired: "Your sign-in expired. Sign in again.",
    authUnavailable: "Sign-in isn't set up yet.",
    friendsTitle: "Play with friends",
    friendsHostTitle: "Start a room",
    friendsHostSub: "You pick length, board and deadlines. The others get a code from you.",
    friendsHostGo: "Start room",
    friendsJoinTitle: "Join a room",
    friendsJoinSub: "Type the code you were given.",
    friendsBotsTitle: "Nobody else here yet?",
    friendsBotsSub: "Play against computer players on this phone. Handy for showing the game. No network needed.",
    friendsBotsGo: "Play against bots",
    modeOpen: "Play online", modeOpenSub: "Drop into a game already running. Bots hold the seats until people arrive.",
    openConnecting: "Finding the room…",
    openBotsOnly: "You're playing against bots right now. The next person in takes one of their seats.",
    openHostLeft: "The host left. Starting a fresh round here.",
    openReclaim: "The host left. Reconnecting…",
    againYours: "You won. Pick the next game.",
    againWaiting: (n) => `${n} won, and is picking the next game…`,
    againGo: "Start the next game",
    lobbyTitle: "Host lobby", lobbyCode: "Room code", lobbyCopy: "Copy link", lobbyCopied: "Copied!",
    lobbyShareHint: "Send the link or read the code aloud. Anyone who opens it lands straight in the room.",
    lobbyPlayers: (n) => `${n} in`,
    lobbyNeed: (n) => `Need ${n} more, or fill up with bots`,
    lobbyBots: "Bots", lobbyStart: "Start the game",
    lobbyJoinInstead: "Got a code? Join instead",
    lobbyWaiting: "Waiting for the host", lobbyWaitingSub: "The host starts when everyone's in.",
    lobbyYou: "you", lobbyHost: "host", lobbyOffline: "away",
    joinTitle: "Join a room", joinCode: "Room code", joinName: "Your name",
    joinGo: "Join", joinConnecting: "Connecting…",
    joinFailNoRoom: "Couldn't find that room. Check the code, or the game's over.",
    joinFailTimeout: "Couldn't get through. Your network may be blocking it.",
    joinFailGeneric: "Something went wrong connecting.",
    joinFailOver: "That game has finished. Ask for a new code.",
    joinFailFull: "That room is full. Eight is the maximum.",
    joinPlayBots: "Play against bots instead",
    lobbyLateWindow: "The door stays open all game. Arrive late and you're still in.",
    lateJoined: (n) => `${n} joined the game`,
    lateTookSeat: (n, bot) => `${n} took over ${bot}'s chair and their points`,
    lateWaiting: (n) => `${n} is waiting for a turn`,
    lateSeated: (n) => `${n} is in from now, starting level with last place`,
    lateNextRound: "You're in. You'll watch this round out and play from the next one.",
    watchingRound: "You're watching this round",
    back: "Back",
    quitTitle: "Quit the game?",
    quitBodyLocal: "The scores go with it. No rematch, no regrets.",
    quitBodyOnline: "You'll leave the room. The others play on without you.",
    quitBodyHost: "You're the host. If you leave, the room is over for everyone.",
    quitYes: "Quit", quitNo: "Keep playing",
    lostTitle: "Lost the connection", lostSub: (s) => `Trying to reconnect… ${s}s`,
    lostRetry: "Retry now", lostHotseat: "Carry on with one phone",
    lostHostGone: "The host left, so the room's over. You can carry on here on one phone.",
    netNoPeer: "Online play needs the browser version with PeerJS.",
    lobbyRoomOf: (n) => `${n}'s room`,
    joinConnectingTo: (c) => `Connecting to room ${c}…`,
    backToLobby: "← Back to the lobby",
    setupForRoom: "You're the host. This applies to the whole room.",
    skinLabel: "Look", skinClassic: "Classic", skinProtokoll: "Minutes",
    verdictStruck: "Lie", verdictCarried: "True",
    fooled: (n) => `misled ${n}`, foundIt: "saw it",
    privateMeeting: "Closed session",
    urneSlips: (n) => `${n} ${n === 1 ? "slip" : "slips"} in the box`,
    bluffIn: "Your proposal is in the box",
    tableLabel: "The table from your seat: who is still writing, and whose slip is in the box.",
    tavleLabel: "The score board on the wall. The Chair marks one stroke for every point.",
    tallyPlayer: "Player", tallyTotal: "Total", tallyGoal: "Goal",
    faceMenu: "Pull a face", faceMirror: "Choose your expression", faceStripLabel: "Faces around the table",
    faceToast: (n, f) => `${n}: ${f}`, tsDone: "slip is in the box",
    face_pokerfjes: "Poker face", face_lur: "Sly", face_mistenksom: "Suspicious", face_sjokk: "Shocked", face_ler: "Laughing", face_svett: "Sweating",
    introSkip: "Skip",
    introWatch: "Watch the film", introPlay: "Play the film",
    introLabel: "Intro: four players, one truth",
    ownProposal: "Your proposal",
    aboutCreditsSkin: "Fonts and audio: Fredoka, Gloock and Atkinson Hyperlegible (OFL), lottie-web (MIT), Kenney (CC0).",
  },
};

// The eight player identity colours, as CSS custom-property references rather
// than hex. These used to be literal hexes duplicating tokens.json — two sources
// of truth for one set of values, and the kind that drifts silently because
// nothing compares them. Now the palette can be repainted in tokens.json alone.
//
// Safe as `var(...)` because every consumer drops these straight into a CSS
// colour slot (`background:`, or face({color})). Nothing parses or does maths on
// them, and there is no canvas in the Lab. myColor() in ui.js already returned a
// var() string for the seatless case, so the pattern was load-bearing already.
export const AVA = Array.from({ length: 8 }, (_, i) => `var(--color-player-${i + 1})`);

// Embedded fallback content so file:// double-click still demos the screens.
// These cards/fakes are our own (from the starter kit); the real decks load
// from /Resources/deck_*.json over http (serve-lab.mjs).
export const MINI_DECK = {
  nb: [
    { prompt: "dvergmål", truth: "Gammelt og poetisk ord for ekko." },
    { prompt: "attergløyme", truth: "Nynorsk ord for en kvinne som aldri ble gift – en som ble «gjenglemt»." },
    { prompt: "skarve", truth: "Ussel eller stakkarslig – som i «en skarve hundrelapp»." },
    { prompt: "krypinn", truth: "Et lite og lunt sted å bo eller gjemme seg." },
    { prompt: "gjøn", truth: "Spøk og moro – å drive gjøn med noen er å erte dem." },
    { prompt: "mannevond", truth: "Om et dyr som er aggressivt mot mennesker." },
  ],
  en: [
    { prompt: "snollygoster", truth: "A shrewd, unprincipled person – especially a politician." },
    { prompt: "borborygmus", truth: "The rumbling sound your stomach makes." },
    { prompt: "mumpsimus", truth: "Someone who stubbornly sticks to an old habit or error, even when shown it is wrong." },
    { prompt: "nurdle", truth: "A tiny plastic pellet used as raw material in manufacturing." },
    { prompt: "collywobbles", truth: "A queasy, nervous feeling in the stomach." },
  ],
};

export const MINI_FAKES = {
  nb: [
    "Gammelt mål for ved – omtrent så mye som én mann kan bære.",
    "Dialektord for tynn morgentåke over vann.",
    "Redskap som ble brukt til å flå ål.",
    "Folkedans fra Setesdal i tretakt.",
    "Sjømannsuttrykk for slakk i et tau.",
    "Det lille hullet i en ostehøvel.",
    "Gammelt ord for den siste slurken i en kaffekopp.",
    "En type knute som løsner av seg selv.",
  ],
  en: [
    "An old unit for firewood – about as much as one person can carry.",
    "A dialect word for thin morning mist over water.",
    "A sailor's term for slack in a rope.",
    "The small hole in a cheese slicer.",
    "An old word for the last sip left in a coffee cup.",
    "A type of knot that unties itself.",
  ],
};

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const rnd = (a, b) => a + Math.random() * (b - a);

// Stable-ish id for one device/player. Deliberately NOT crypto.randomUUID():
// that is undefined on non-secure origins, and the standalone bundle has to run
// from file://. Collision risk across a room of eight is not worth a thought.
export const newPid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// One timer registry so phase changes can cancel everything pending.
const timers = [];
export const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
export const clearTimers = () => { timers.forEach(clearTimeout); timers.length = 0; };

// Screen-flow state (setup fields + which screen is showing). Engine state
// (scores, bluffs, votes, options) lives in ui.js as `G`, produced by engine.js.
export function freshUi() {
  return {
    lang: "nb",
    mode: null,             // "hotseat" | "party"
    screen: "HOME",         // HOME LANG MODE PLAYERS PARTYSETUP SETUP GM_INTRO GM_DASH BLUFF WAIT VOTE VOTEWAIT REVEAL BOARD OMKAMP WINNER · RULES ABOUT
    rulesReturn: "HOME",    // where RULES/ABOUT return to
    names: [],              // hotseat player names (setup)
    uname: "",
    botCount: 3,
    target: 15,
    theme: "salongen",
    deck: [],
    fakePool: [],
    usedFakes: new Set(),
    cur: 0,                 // whose hotseat turn (bluff entry / vote)
    voteIdx: 0,
    afterHand: null,
    myPid: null,            // this device's player id; set once at boot
    draftBluff: "",         // mirrors the bluff textarea so a re-render can't eat it
    // Online rooms (PRD §2.1). The roster itself lives in net.js NET.peers;
    // these are only what the join/lobby SCREENS need to draw.
    joinCode: "", joinError: null, joining: false,
    // The open room (no code). Kept separate from mode because it survives a
    // role change: an orphaned client that re-claims the well-known id becomes
    // the host of the SAME room, and the screens must not start calling it a
    // private one.
    openRoom: false,
    reclaiming: false,   // racing for the well-known id after the host left
    lostAt: 0,              // when the connection dropped, for the 30 s countdown
    backConfirm: false,     // the quit overlay is up (back pressed mid-game)
    netSeats: null,         // pids to seat as real peers, in order, at startGame
    // Posed-only (fixtures.js): let the gallery show the lobby without a network.
    fxRoster: null, fxRoom: null, fxLostLeft: undefined,
    // Host's phase-timer choices, made on screen 06 and copied into G at start.
    // ON by default because the modes that use it (party/online) are the ones
    // where one person walking away can freeze everyone else.
    timers: { on: true, bluffMs: 60000, decoyMs: 45000, voteMs: 45000, revealMs: 25000 },
  };
}
