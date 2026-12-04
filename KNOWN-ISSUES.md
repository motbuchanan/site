# motbuchanan.com: KNOWN ISSUES

One checklist for everything open on the site and its apps. Started Dec 4 2026 from the Dec 1 break sweep (tools/BREAK-REPORT.md), the bugs found while filming the trailers, and the open notes in ROADMAP.md.

How to use it: fix an item, then move its line to "Closed" at the bottom with the version that fixed it. ROADMAP.md keeps the plans and the history; this file only tracks what is broken or missing. The monthly break sweep adds new items here.

## Consolidation plan (Dec 4 2026, no new apps until this is done)
1. Home screen pass. DONE v8.11 Dec 4.
2. Bugs found while filming (section A).
3. App fixes from the sweep (section B).
4. Tap-to-check version badges everywhere (section C).
5. Em dashes and missing badges on the public shelf games (section D).
6. GitHub Actions check on every upload (section E).
7. Accessibility pass, then presentation: which 4 to 6 apps lead (section F).

## A. Found while filming the trailers
- [ ] SHARP: Woodshed keyboard jumps when the one-line "That's C!" replaces the two-line prompt. The prompt panel needs a fixed height.
- [ ] Five Letters: the stats distribution bars have no CSS (.drow/.dbar).
- [ ] Five Letters: the hard-mode toast slides in behind the Today/Practice pills.
- [ ] The Brew Deck: West Coast IPA shows a lime glass though its SRM says gold (buildResultGlass hardcodes wcipa).
- [ ] Reframe: one-tap swaps break grammar on the pack examples ("a both sides", "the the", "the how it lines up"). The Reframe trailer waits on this.
- [ ] Light Scout: Sunset and Sunrise labels overlap on the dial on long summer days (June 21).
- [ ] Nazca: toolbar clips the active tool name ("echnica", "Firework" cut at the left) and two labels run together ("AirbrushEraser").
- [ ] Civic Compass: at phone width the Log history rows wrap ("Doors / knocked" and the time break onto two lines).
- [ ] Checkers: the board spins every turn against the computer and the spin snaps instead of animating; labels read "You's turn" / "You's move".
- [ ] All Thumbs: the Git chapter's terminal input is 22 px wide on a phone; the Internet chapter's network drawing runs past its box.
- [ ] Knight School: on a 360 x 640 screen the version badge sits on the Skip / Next button in lessons; the win screen appears the instant the mating move is tapped, so the mate is never seen landing.
- [ ] chess-engine.js (Game Shelf chess) still has the `st.reps[u.key]--` repetition bug fixed in Knight School.
- [ ] The Keep: ASCII view renders dark (the trailer brightened it in the edit).
- [ ] Game Shelf (gameshelf repo): the Snakes & Ladders win screen says "1 ladders up".

## B. App fixes from the Dec 1 sweep
- [ ] SHARP: drill timers keep firing after you leave (sharp.html:467); Listen playback cannot be cancelled and gives away Woodshed answers (:320-325).
- [ ] Sudoku: in phone landscape the board shrinks to about 50 px (sudoku.html:35); with storage blocked, solving the Daily throws and "Daily solved!" never shows (:378).
- [ ] Knight School: the vs Computer sheet is taller than a landscape phone and cannot scroll (:46); with storage blocked, finished lessons get no checkmark (:1247-1248).
- [ ] Brick Breaker: rotating mid-game rebuilds the wall (brickbreak.html:359).
- [ ] Bloom: rotating wipes the plant (lab/bloom.html:93-94).
- [ ] Blackjack: pays a blackjack twice if Stand is tapped in the 500 ms window (blackjack.html:198); Cash out works mid-hand (:175).
- [ ] Poker: skips your bet when the bot checks first (poker.html:262).
- [ ] Hold'em: "Your best" hand is wrong on the flop.
- [ ] Rules text disagrees with the game: Checkers (no pass-and-play or level choice), Backgammon (doubling cube), Snakes (overshoot), War, Go Fish on cards.html ("the bot remembers").
- [ ] RoughCut (own repo): when a new service worker takes over off the editor screen, the app reloads without asking (app.js:21-24).
- [ ] Rummy, Tonk, Poker, Hold'em, Euchre: sound is created before any tap and never resumed, so it probably never plays.
- [ ] shelf.html: the lamp animation runs every frame forever and restyles the bookcase while it swings (:395-418). Stop it at rest.
- [ ] Fixed version badges sit over content on phones: Knight School, Star Stuff, Production Triangle, Pocket Shark's Install button.
- [ ] Small tap targets: most badges are 18 to 23 px tall; public game Home links about 30 px; Brew Deck SKIP INTRO 74x17; Spectra Skip the tour 82x16; Side Boss Restore a backup 115x20.
- [ ] Site and Game Shelf copies have drifted: Jigsaw, Five Letters, Two Cans.
- [ ] Game Shelf layout: Puff's control bar runs off a 412x915 phone; Marble Helpers' picture box collapses in landscape; Measure Up's Elly button sits over dialogs.
- [ ] Family shelf: the "Shelf updated" prompt only fires when sw.js changes, so ordinary index.html edits never prompt an installed copy (gameshelf/sw.js:5-6).

## C. Version badges (standing rule: every badge taps to check and update)
- [ ] 0 of 55 badges passed tap-to-check on Dec 1. Pages fixed in v8.03 carry the shared "Version check v1" block; the rest still only toast. Done so far: home (Settings, Software Update), Build Log (v1.13), plus the apps touched in v8.03.
- [ ] The Keep and Oops Lab: badge tap only toasts though a working check is already in the page (thekeep/index.html:8346, Oops Lab :764).
- [ ] String compares instead of number compares: Light Scout :1701, Civic Compass :2216, All Thumbs :487, Field Journal, Spectra :1212, Side Boss :968, Oops Lab :1568, Daycare, Pocket Shark.
- [ ] Service workers that would answer a ?vc= check from cache when offline: gameshelf/sw.js:47-56, Nazca sw.js:7-9, Two Cans sw.js:20-23, Reframe sw.js:38-40, Brew Deck sw.js:60-75, rpg/sw.js:82-89.
- [ ] Service workers that save every check URL so the cache grows: Pocket Shark (about 1 MB per launch), Civic Compass, Side Boss, rpg.
- [ ] Game Shelf: the Nov 13 "Version check v1" blocks never reached the live repo.

## D. Text and badges on the public shelf games
- [ ] Em dashes in visible text: Brew Deck (over 300), Rookery (title, :332, :817), Star Stuff (6), RoughCut toasts (4), Two Cans shelf copy (6), and 17 public shelf games (chess 26, shutbox 13, backgammon 10 including the title, and the rest).
- [ ] No version badge: all 24 public shelf games, Bloom, Marble Arcade, Game Shelf Five Letters. Badges with no date: Civic Compass, Reframe, family shelf, Astro Merge, Pigment (shelf), Jigsaw (shelf), Haunt Inc, Thumb Stack.
- [ ] Google Fonts still loaded: Spectra (index.html:17, cached by sw.js:28-37); Game Shelf creature-guide.html:15-17.

## E. Automation
- [ ] GitHub Actions check on every upload: JavaScript syntax, dead links, missing images and videos, em dashes, Jekyll tokens. Add it with Add file > Create new file, typing `.github/workflows/check.yml` as the name (the slashes make the folders).
- [ ] fitcheck.py only checks sideways spill, not content cut off at the bottom. Extend it.

## F. Accessibility and presentation
- [ ] Keyboard and screen-reader pass over the phone shell: focus order, focus trap in sheets and folders, labels on icon buttons, contrast.
- [ ] Presentation: pick the 4 to 6 apps that lead, so the shell does not compete with the work.

## Repo housekeeping (Mot, on GitHub)
- [ ] Delete the stray 1-byte root file "measureup", the orphan pages about.html, links.html, boardgames.html, cards.html, and the leftover files in roughcut/ (its index.html is the redirect; keep that one if anything links to it).
- [ ] Spectra card has no screenshots. Cards whose "started" shows a bare 2026 need a month: Star Stuff, Production Triangle, LiftSafe, SHARP, HARP.

## Closed
- v8.11 Dec 4: background grid stops drawing while an app is open and holds still under Reduce Motion (it ran at full frame rate behind every open app).
- v8.11 Dec 4: apps get only the browser permissions they use. Camera: Pocket Shark, camera.html, lab/dither.html. Microphone: HARP, Two Cans. Clipboard: Five Letters, Light Scout, Reframe, Pigment, The Keep, Civic Compass, Side Boss, Rookery. Everything else: autoplay and fullscreen only.
- v8.11 Dec 4: About page big version number was stuck at 8.05; all four home stamps match again.
- v8.11 Dec 4: All Thumbs card said "10 of 10 chapters"; the hub has 16.
- v8.11 Dec 4: Build Log caught up (Rookery, Knight School moving up, Field Journal, real update checks, trailers, this battery fix); its badge now taps to check.
- Before v8.11 (checked Dec 4): the home sheet footer now says "your app data stays on your device", which is true with GoatCounter on the home page; card statuses for LiftSafe, The Upcard, Field Journal and RoughCut already match their apps.
- v8.03 Dec 1: all 25 Breaks from the Dec 1 sweep.
