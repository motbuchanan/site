# motbuchanan.com: KNOWN ISSUES

One checklist for everything open on the site and its apps. Started Dec 4 2026 from the Dec 1 break sweep (tools/BREAK-REPORT.md), the bugs found while filming the trailers, and the open notes in ROADMAP.md.

How to use it: fix an item, then move its line to "Closed" at the bottom with the version that fixed it. ROADMAP.md keeps the plans and the history; this file only tracks what is broken or missing. The monthly break sweep adds new items here.

## Consolidation plan (Dec 4 2026, no new apps until this is done)
1. Home screen pass. DONE v8.11 Dec 4.
2. Bugs found while filming (section A). DONE v8.12 Dec 4, except The Keep and the Game Shelf repo item.
3. App fixes from the sweep (section B). DONE v8.13 Dec 4 for this repo; badge overlap and tap targets moved to step 7; other repos listed below.
4. Tap-to-check version badges everywhere (section C). DONE v8.14 Dec 4 for this repo; Game Shelf, Field Journal, Spectra, Oops Lab remain in their own repos.
5. Em dashes and missing badges on the public shelf games (section D). DONE v8.15 Dec 4.
6. GitHub Actions check on every upload (section E). DONE v8.16 Dec 4.
7. Accessibility pass, then presentation: which 4 to 6 apps lead (section F). 7a DONE v8.17 Dec 8 (shell keyboard and screen reader, everything under 24 px, badges). 7b next: raise the 24 to 43 px controls to 44. Then presentation.

## A. Found while filming the trailers
- [ ] The Keep: ASCII view renders dark (the trailer brightened it in the edit). Left for a Keep session; it is a look decision, not a quick fix.
- [ ] Game Shelf (gameshelf repo): the Snakes & Ladders win screen says "1 ladders up"; the gameshelf copy of chess-engine.js still has the repetition leak (the site copy is fixed).

## B. App fixes from the Dec 1 sweep
- [ ] RoughCut (own repo): when a new service worker takes over off the editor screen, the app reloads without asking (app.js:21-24).
- [ ] Spectra (own repo): Skip the tour is 82x16.
- [ ] Site and Game Shelf copies have drifted: Jigsaw, Five Letters, Two Cans.
- [ ] Game Shelf layout: Puff's control bar runs off a 412x915 phone; Marble Helpers' picture box collapses in landscape; Measure Up's Elly button sits over dialogs.
- [ ] Family shelf: the "Shelf updated" prompt only fires when sw.js changes, so ordinary index.html edits never prompt an installed copy (gameshelf/sw.js:5-6).

## C. Version badges (standing rule: every badge taps to check and update)
- [ ] Other repos still to do: Oops Lab (badge only toasts, :764), string compares in Field Journal, Spectra, Oops Lab, Daycare; Game Shelf sw.js and rpg/sw.js answer ?vc= from cache offline; rpg/sw.js stores every check URL.
- [ ] Game Shelf: the Nov 13 "Version check v1" blocks never reached the live repo.

## D. Text and badges on the public shelf games
- [ ] Google Fonts still loaded by Spectra (own repo). Everything else in section D is closed.

## E. Automation
- Done. tools/sitecheck.py runs on every upload (.github/workflows/check.yml); fitcheck.py v1.1 also catches controls cut off at the bottom of a page that cannot scroll.

## F. Accessibility and presentation
- [ ] (7b) Controls between 24 and 43 px, measured by a tap sweep at 412x915 on Dec 8: the shared game top bar (Home and Rules about 30 px) on 25 games; All Thumbs chapter chips (35 to 39), General/Trail and gym tabs (31), chapter badges (32); Five Letters icon buttons 38; Bloom buttons 36; Reframe help and pack buttons 28; Paper Wing badge 27 and filter chips 34; Pocket Shark mode pills 34; Brick Breaker mute 26x28; Light Scout, SHARP and HARP mode buttons 31 to 34. Ultimate tic-tac-toe cells are 35 px and cannot grow on a phone (81 cells); leave them.
- [ ] Presentation: pick the 4 to 6 apps that lead, so the shell does not compete with the work.

## Repo housekeeping (Mot, on GitHub)
- [ ] Delete the stray 1-byte root file "measureup", the orphan pages about.html, links.html, boardgames.html, cards.html, and the leftover files in roughcut/ (its index.html is the redirect; keep that one if anything links to it).
- [ ] Spectra card has no screenshots. Cards whose "started" shows a bare 2026 need a month: Star Stuff, Production Triangle, LiftSafe, SHARP, HARP.

## Closed
- v8.17 Dec 8 (section F, part 7a): phone shell keyboard and screen reader pass. Only the top screen can be reached (lock screen, pitch form, Settings, enlarged picture, app card, app, folder); everything under it is inert. Opening moves focus in, closing returns it to the icon or button you came from (also on Safari, which does not focus a tapped button). Esc closes folders, Settings pages and the enlarged picture; Esc on the picture no longer closes the card behind it too. Settings rows and switches work from the keyboard and the switches say on or off; folders are named; screenshots on cards open from the keyboard; the toast is announced. axe-core: 0 problems on the card, folder, Settings and pitch form (one moderate landmark note left on home). On wide desktop the phone stays usable next to an open card. Tap sizes: everything under 24 px fixed across 69 pages (shared badge 32 px to see, 42 px to tap, on 14 apps; Upcard, Shelf, Nazca, Rookery, SHARP, HARP badges; Rookery help, bird and eBay links; Civic Compass install dismiss; Side Boss Restore; Brew Deck Skip intro; Linux type-it buttons and terminal input; Brick Breaker say hi). Shell: Settings back links, card close, pitch close and the app back button now 44 px to tap. Badge overlap: Pocket Shark's badge moves to the empty top-right corner on the menu held upright (it sat on Install); Production Triangle has room at the bottom so its last line scrolls clear; Star Stuff checked, nothing covered.
- v8.16 Dec 4 (section E): GitHub Actions site check (JS syntax, missing files and app-card files, files over 25 MB, version stamps, em dashes; warns on videos over 20 MB). Its first run found two real problems, fixed: LiftSafe v3.1.2 pointed at icon files that did not exist (now liftsafe-icon-180.png and -192.png, from its home-screen art), and All Thumbs edit-cut v0.4.2 linked to the deleted roughcut/ folder (now the live RoughCut). fitcheck v1.1's first full run found three more, fixed: Backgammon v1.0.1 (Rules and Sound cut off on a 320 px phone) and Gin v1.0.1 (badge cut off sideways) now scroll on short screens; Pigment v1.5.4 daily color name scales on small phones; All Thumbs Linux v3.3.2 terminal text no longer runs past its box.
- v8.15 Dec 4 (section D): all 24 public shelf games carry the shared tap-to-check badge (16 new at v1.0: backgammon, blackjack, checkers, chinese, dominoes, dots, gin, holdem, mancala, oldmaid, poker, shutbox, snakes, solitaire, uttt, war; chess, codebreaker, gofish to v1.1.1); 473 em dashes replaced in the shelf games, Brew Deck v6.2.3 (312), Rookery v1.15.1, Star Stuff v6.1.4; Civic Compass CC 1.4.3 badge shows its date; Dots, Shut the Box, Snakes and War scroll on a sideways phone so the footer is reachable. Dither and the foil pieces are not on the site and are out of scope (Mot, Dec 4).
- v8.14 Dec 4 (section C, this repo): shared "Version check v1" on all 18 All Thumbs pages (hub v1.31.1, chapters bumped a patch, own update bars kept with auto:false and number compares), Pigment v1.5.3, Production Triangle v10.2.1, Star Stuff v6.1.3 (its VERSION constant was stuck at v6.1.1), Paper Wing v0.3.1, Two Cans v0.17.1; The Keep v0.56.3 badge calls KeepUpdate.check() and says newest or offline; Civic Compass CC 1.4.2 number compare; service workers for Nazca v0.20.2, Reframe v1.8.3, Brew Deck v6.2.2, Pocket Shark v1.3.6, Side Boss v0.8.2, Civic Compass and Two Cans let ?vc= / ?nc= / ?cb= / ?_= checks go straight to the network and never store them.
- v8.13 Dec 4 (section B, this repo): SHARP v0.3.3 drill and Listen timers stop when you leave or switch (generation token); Sudoku v2.4 sideways layout (board left at full height, controls right) and in-memory save when storage is blocked; Knight School v1.2.4 sheets scroll on a sideways phone, lesson ticks kept in memory when storage is blocked; Brick Breaker v1.3 and Bloom v1.2 (first badge) keep the game or plant on rotate; Blackjack no double blackjack pay, no cash out mid-hand, em dash gone from "Push"; Poker gives you a turn after the bot checks first; Hold'em best hand counts all 5-card choices on the flop and turn; Rummy, Tonk, Euchre v1.1.1 plus Poker and Hold'em wake sound on the first tap; rules text fixed in Checkers (no levels or pass-and-play promised), Backgammon (no doubling cube or backgammon triple), Snakes (bounce at 100), War (running dry, honest end text at the 200-round cap); shelf.html v0.4 lamp loop sleeps at rest. Go Fish's line lives on the orphan cards.html, left alone.
- v8.12 Dec 4 (section A, found while filming): SHARP v0.3.2 prompt holds two lines so the keyboard stays put; Five Letters v1.2.3 stats bars styled and toast above the sheets; Brew Deck v6.2.1 West Coast IPA glass is gold; Reframe v1.8.2 swaps stay grammatical (articles, a/an, plurals; bilateral, interproximal and periapical now suggest-only; EOB, SEER, MERV, LOF, corrupted, aforementioned, breach, migration, phishing, DNS propagation plains rewritten); Light Scout v0.7.4 sunrise and sunset labels stack instead of overlapping, badge no longer hidden under the dock; Nazca v0.20.1 brush name fits; Civic Compass CC 1.4.1 history rows stay on one line; Checkers no spin vs the computer, pass-and-play spin animates, "Your turn"; All Thumbs Git and Internet chapters v3.3.1 (terminal input wraps, network map fits, terminal text no longer runs past its box); Knight School v1.2.3 badge moves up in lessons, mate lands before the result card; site chess-engine.js repetition table fix. Every touched app now has the tap-to-check badge except Checkers (no badge yet, section D).
- v8.11 Dec 4: background grid stops drawing while an app is open and holds still under Reduce Motion (it ran at full frame rate behind every open app).
- v8.11 Dec 4: apps get only the browser permissions they use. Camera: Pocket Shark, camera.html, lab/dither.html. Microphone: HARP, Two Cans. Clipboard: Five Letters, Light Scout, Reframe, Pigment, The Keep, Civic Compass, Side Boss, Rookery. Everything else: autoplay and fullscreen only.
- v8.11 Dec 4: About page big version number was stuck at 8.05; all four home stamps match again.
- v8.11 Dec 4: All Thumbs card said "10 of 10 chapters"; the hub has 16.
- v8.11 Dec 4: Build Log caught up (Rookery, Knight School moving up, Field Journal, real update checks, trailers, this battery fix); its badge now taps to check.
- Before v8.11 (checked Dec 4): the home sheet footer now says "your app data stays on your device", which is true with GoatCounter on the home page; card statuses for LiftSafe, The Upcard, Field Journal and RoughCut already match their apps.
- v8.03 Dec 1: all 25 Breaks from the Dec 1 sweep.
