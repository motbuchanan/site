# Break report: motbuchanan.com monthly sweep
Tuesday, December 1 2026 · 82 pages tested (site 58, Game Shelf 24) · phone, iPad, storage blocked, landscape, fit check at 320/360/412/landscape

Mot, here is what needs fixing, worst first. Nothing was changed in any repo; this is report only.

> Update, Dec 1 2026 (same day): all 25 Breaks below were fixed in the batch that ships with home v8.01 (site), the Game Shelf fixes (Stick v0.6.1, Daycare v0.5.1, Coloring Book v0.12.1, Haunt Inc v4.11), Spectra v2.4 and RoughCut v0.50. The fix pass also found three more cache wipers the reviewers had cleared (Brew Deck, Gather, Reframe service workers); those are fixed too. Every touched app now has the shared tap-to-check version badge. The Fix and Improve lists are still open.

## Ranked list

### Breaks (someone gets stuck, loses something, or is told something false)
1. Home screen: Settings > Software Update always says "This phone is up to date." It is fixed text and never checks. index.html:721 (rule 4c f).
2. Rookery: its service worker deletes every cache on motbuchanan.com that is not its own, so each Rookery update wipes the offline copies of Brew Deck, Gather, Reframe, Side Boss and the rest. rookery/sw.js:19. Fix: only delete names starting with rookery-.
3. Side Boss: "Update now" (hardRefresh) deletes every cache on the site, same damage as above. sideboss/index.html:955.
4. Spectra: service worker deletes every cache on motbuchanan.github.io, wiping Field Journal, RoughCut and Game Shelf offline copies. spectra/sw.js:19-20.
5. RoughCut: same delete-everything service worker. roughcut/sw.js:59.
6. Stick (Game Shelf): same; each Stick update wipes the shelf's offline copy (gameshelf-v79), Measure Up and Nazca. gameshelf/stick/sw.js:4.
7. HARP: the songs panel has no opening div, so every Full-mode tab tap and every Train "Go" crashes; Listen (mic tuner, Bend Trainer) can never open and the Jam groove keeps playing on other tabs. Song controls also leak into Simple mode. harp.html:353 (missing `<div id="songsPanel" ...>`), crash at :831.
8. Chess (public shelf): with storage blocked (private mode) the board never appears and no button works. Unguarded localStorage at chess.html:421-422 (also :429-439, :731-743).
9. Code Breaker (public shelf): Play solo throws on every tap (render reads P.B.name with no second player) and the game never reaches its result screen or Play again. codebreaker.html:255, :287.
10. The Upcard: the update check never checks r.ok, so a 404 or error page says "You have the newest version". upcard.html:806-808 (rule 4c d).
11. Pocket Shark: the launch version check can finish after a game has started and then silently reloads, losing the game. Also string compare. pocketshark/index.html:3562-3573 (rule 4c e).
12. Daycare (Game Shelf): same launch reload with no time limit; a slow connection can reload in the middle of Day 1 and lose it. gameshelf/daycare.html:1320-1328.
13. RoughCut: ffmpeg-audio.js is loaded at start but missing from the sw.js precache list, so the first offline launch after an install or update fails. roughcut/sw.js precache list, export.js:102.
14. LiftSafe: if the trainee name is left blank, completion says "Saved to this iPad" but archiveRecord() skips it; the record is gone when the next trainee starts. liftsafe.html:384, :1651.
15. Five Letters (site, still open from October): sideways, the guess rows sit on the top key row and cover T Y U I. fiveletters.html:47 (use minmax(0,1fr)) and the landscape rule at :135.
16. Five Letters (site, new): every toast is invisible (JS adds "on", CSS only styles #toast.show), so players never see "The word was X" or why a guess was rejected. fiveletters.html:86 vs :324.
17. Jigsaw (site): rotating the phone or any resize mid-puzzle rebuilds it from scratch and scatters every placed piece. jigsaw.html:588-591.
18. Hearts, Spades, Euchre (public shelf): a quick double tap on the last card of a trick plays a fifth card and breaks the scoring. hearts.html:150, spades.html:132, euchre.html:192.
19. Rummy and Tonk (public shelf): discarding your last card does not end the round, though the rules say it wins. rummy.html:270, tonk.html:282.
20. Tonk (public shelf): in landscape the rules sheet is cut off and "Got it" cannot be reached (the .ov sheet has no overflow-y).
21. Go Fish (public shelf): there is no computer player; a solo player is told "Pass to Computer" and has to play both hands. gofish.html:184.
22. Spectra: with storage blocked, a fixed banner with no close button covers Guide, Import and Export, while telling the user to "Use Export". spectra/index.html:170-172, :566-571.
23. Stick (Game Shelf): Today card 3 "Play it with a song" leaves the Beat menu blank and Play crashes ("reading 'beats'"). stick/index.html:634, :659, :814.
24. Coloring Book (Game Shelf): the Shelf link, "New from photos", "New from camera" and "Open gallery" throw away a coloring in progress with no save or warning. coloringbook.html:153, :1277.
25. Haunt Inc (Game Shelf): in phone landscape the Site/Staff/HQ/Wall tab bar is off screen and HAUNT is cut off. hauntinc/index.html:27, :150, :170.

### Fix
- Version badges: no app passes tap-to-check (0 of 55 badges). 51 only toast, alert or do nothing; Side Boss, All Thumbs, The Upcard and Field Journal are partial. See the Version check section.
- Game Shelf: the Nov 13 "Version check v1" blocks are not in the live repo. The shelf badge says v79 and sw.js is gameshelf-v79, but no file contains "Version check v1" or any ?vc= fetch (later uploads such as Daycare on Nov 21 are there), so the Nov 13 version-check files look like they were never uploaded or got replaced. The badge-number check against the block's regex could not be done.
- Service workers that would answer a ?vc= check from cache when offline (a future check would say "latest" from a stale copy, 4c h): gameshelf/sw.js:47-56, Nazca sw.js:7-9, Two Cans sw.js:20-23, Reframe sw.js:38-40, Brew Deck sw.js:60-75, rpg/sw.js:82-89. Add a network-only path for ?vc= before adding the checks.
- Service workers that save every check URL so the cache grows: Pocket Shark (about 1 MB per launch, sw.js:22-35), Civic Compass (sw.js:11), Side Boss (sw.js:33-40), rpg (sw.js:82-89).
- String compares instead of number compares in existing checks: Light Scout :1701, Civic Compass :2216, All Thumbs :487, Field Journal, Spectra :1212, Side Boss :968, Oops Lab :1568, Daycare, Pocket Shark.
- The Keep: badge tap only toasts even though a working KeepUpdate.check() is already in the page. thekeep/index.html:8346. Oops Lab has the same gap (:764).
- Home card footer says "nothing leaves your device" but GoatCounter (gc.zgo.at) counts views, card opens and shares. index.html:650, :465, :1084. The Privacy page does disclose it; fix the footer wording.
- Google Fonts: Spectra (index.html:17, and sw.js:28-37 caches them); Game Shelf creature-guide.html:15-17 (opened inside Daycare).
- Home card status out of step with the app: LiftSafe says v3.0.5 (app v3.1.0), Upcard v0.7.1 (v0.7.2), Field Journal v5.4 (v5.5), RoughCut v0.32 (v0.49, and its files list names ffmpeg/ffmpeg-core.wasm, which is only there as .gz), All Thumbs "10 of 10 chapters" (hub shows 16), Gather "four themes" (six). Civic Compass, Sudoku, Brick Breaker and the shelf have no version in their status.
- Site and Game Shelf copies have drifted: Jigsaw (site v1.2 · Oct 24, shelf v1.1 · Oct 25), Five Letters (site v1.2.1, shelf v1.2 and no badge), Two Cans (site v0.17, shelf v0.19).
- Em dashes in visible text: Brew Deck (over 300), Rookery (title, :332, :817), Star Stuff (6), RoughCut toasts (4), Two Cans shelf copy (6), and 17 public shelf games (chess 26, shutbox 13, backgammon 10 including the title, and the rest).
- No version badge: all 24 public shelf games, Bloom, Marble Arcade, Game Shelf Five Letters. Badges with no date: Civic Compass, Reframe, family shelf v79, Astro Merge, Pigment (shelf), Jigsaw (shelf), Haunt Inc, Thumb Stack.
- SHARP: drill timers fire after leaving (sharp.html:467), and Listen playback cannot be cancelled, so it keeps lighting keys in the Woodshed and gives away answers (:320-325).
- Sudoku: in phone landscape the board shrinks to about 50px (sudoku.html:35); with storage blocked, solving the Daily throws and "Daily solved!" never shows (:378).
- Knight School: the vs Computer sheet is taller than a landscape phone and cannot scroll (knightschool.html:46); with storage blocked, finished lessons get no checkmark (:1247-1248).
- Brick Breaker and Bloom: rotating mid-game rebuilds the wall (brickbreak.html:359) or wipes the plant (lab/bloom.html:93-94).
- RoughCut: when a new worker takes over off the editor screen, the app reloads without asking (app.js:21-24).
- Card table bugs: blackjack pays a blackjack twice if Stand is tapped in the 500ms window (blackjack.html:198) and Cash out works mid-hand (:175); poker skips your bet when the bot checks first (poker.html:262); Hold'em's "Your best" hand is wrong on flop and turn and the bot plays on it (holdem.html:81); gin gives the bot an extra move if New game is tapped on its turn (gin.html:266); Rummy's bot card row is 34px too wide on a phone (rummy.html:19); Shut the Box's score and Rules row is unreachable in landscape (shutbox.html:10); rules sheets in seven card games cannot scroll.
- Game rules text disagrees with the game: checkers (no pass-and-play or level choice), backgammon (doubling cube), snakes (overshoot), war, Go Fish card on cards.html ("the bot remembers").
- Game Shelf layout: Puff's control bar runs off the bottom of a 412x915 phone (puff/index.html:57); Marble Helpers' picture box collapses in landscape (marble-explainer.html:26-58); Measure Up's Elly button sits over dialogs (measureup/index.html:552) and an unused measureup-sw.js would wipe every cache if ever registered; Astro Merge's hint covers the guide (astromerge.html:128); Bloodstream's coach pill runs off the right edge (bloodstream.html:63, :79); Nazca on the shelf has no Shelf button (nazca/index.html:251-258).
- Family shelf: the "Shelf updated" prompt only fires when sw.js changes, and CACHE is bumped only when the precache list changes, so ordinary index.html edits never prompt an installed copy (gameshelf/sw.js:5-6).
- Build Log's newest entry is Nov 12 while home is at v8.00 · Nov 30.
- Small tap targets throughout (most badges about 18 to 23px tall; Home links on the public games about 30px; Brew Deck SKIP INTRO 74x17; Spectra Skip the tour 82x16; Side Boss Restore a backup 115x20).

### Improve
- The site shelf (shelf.html) runs its lamp animation every frame forever and restyles the whole bookcase while it swings (shelf.html:395-418); stopping the loop at rest would save battery. It froze the test browser (see Could not test).
- Fixed version badges sit over content on phones in several apps (Knight School, Star Stuff, Production Triangle, Pocket Shark's Install button, Measure Up's district bar).
- Sound in Rummy, Tonk, Poker, Hold'em and Euchre is created before any tap and never resumed, so it probably never plays (code read; no audio on the test machine).
- Fit check printed 0 lines on every page; the cut-offs above came from screenshots, because the checker only looks sideways, not off the bottom.

## Version check
55 apps show a version badge. 0 pass tap-to-check, 4 are partial, 51 do not check. Every site app on the Nov 13 auto-checker list still behaves as noted; Pocket Shark's silent reload can now land mid-game (Break 11). Auto-checkers not on that list: All Thumbs, Field Journal, Spectra, RoughCut, Oops Lab, Daycare, the family shelf index and Heroes of Millbrook. The Upcard and All Thumbs now have partial tap-to-check alongside Side Boss.

| App | Badge taps to check | Checks on its own (how) | Tells user how |
|---|---|---|---|
| Home screen (v8.00) | no (taps feed the Developer mode gag; Software Update shows fixed 'up to date') | none | none |
| Light Scout | no (toast) | on load, once (silent buster) | silent reload at launch |
| Rookery | no (info toast) | 2.5 s after load, on return, on reconnect, every 30 min | update bar with button |
| Civic Compass | no (toast) | 3 s after load, on return, every 5 min | toast with Refresh button |
| Pocket Shark | no (toast) | on load (string compare) | silent reload, can land mid-game |
| The Brew Deck | no (toast) | none (new build arrives on next online open) | none |
| Side Boss | partial (Checking card, version.json, string compare) | none | prompt with button, after a tap only |
| Gather | no (toast) | none | none |
| The Keep | no (toast, though KeepUpdate.check() exists) | 30 s after load, every 10 min, on return | prompt with refresh button, saves first |
| Knight School | no (toast) | none | none |
| All Thumbs | partial (live fetch, ?nc=, string compare) | on load | prompt bar |
| Pigment (site) | no (toast) | none | none |
| Reframe | no (toast) | none | none |
| Star Stuff (site) | no (toast) | none | none |
| Production Triangle | no (toast) | none | none |
| LiftSafe | no (toast) | none | none |
| Brick Breaker | no (toast) | none | none |
| SHARP | no (toast) | none | none |
| HARP | no (toast) | none | none |
| Nazca (site) | no (toast) | SW update event | toast 'reopen', no button |
| The Upcard | partial (live fetch, number compare, false 'newest' on a failed response) | none | toast, then reload with no button |
| Sudoku | no (toast) | none | none |
| Game Shelf (site shelf.html) | no (toast) | none | none |
| Jigsaw (site) | no (toast) | none | none |
| Five Letters (site) | no (badge hidden in Settings; toast never shows) | none | none |
| Build Log | no (toast) | none | none |
| Two Cans (site) | no (toast) | SW update event, no prompt | none |
| Paper Wing | no (toast) | SW update event, no prompt | none |
| Card games hub (cards.html) | no (toast) | none | none |
| Board games hub (boardgames.html) | no (toast) | none | none |
| Field Journal | partial (Checking, then latest; newer reloads with no button; string compare) | on load, once per session | silent reload at launch |
| RoughCut | no (toast) | SW update at launch + controllerchange | silent reload on Projects screen, badge prompt in editor |
| Spectra | no (toast) | on load, once per session (string compare; throws with storage blocked) | silent reload at launch |
| Family shelf index (v79) | no (single tap nothing, double tap share QR) | SW update on focus and return (only sees sw.js changes) | prompt with Refresh pill |
| Astro Merge | no (toast) | none | none |
| Bloodstream | no (toast) | none | none |
| Bot Lab | no (toast) | none | none |
| Coloring Book | no (toast) | none | none |
| Critter Garden | no (toast) | none | none |
| Daycare | no (toast) | on load (string compare) | silent reload, can land mid-day |
| Haunt Inc | no (toast) | none | none |
| Jigsaw (shelf) | no (alert) | none | none |
| Marble Helpers | no (alert) | none | none |
| Bag of Marbles | no (alert) | none | none |
| Measure Up | no (toast) | browser sw.js re-check only (cache-first) | none |
| Nazca (shelf) | no (toast) | SW update event | toast 'reopen', no button |
| Noodle | no (toast; hold opens diagnostics) | none | none |
| Oops Lab | no (toast, though a checker exists) | 1.5 s after load, every 5 min, on return (?check=, string compare) | silent reload at launch, then banner with Update now |
| Pigment (shelf) | no (toast) | none | none |
| Puff Collection | no (hint 'loaded') | none | none |
| Star Stuff (shelf) | no (toast) | none | none |
| Stick | no (toast) | none (cache-first SW) | none |
| Thumb Stack | no (tap toggles the date) | none | none |
| Two Cans (shelf) | no (toast) | none | none |
| Heroes of Millbrook (rpg) | no (toast) | SW update event | prompt with button |

## Fixed since last report (Oct 23 2026 sample sweep, 5 apps)
- Knight School: storage-blocked crash fixed (safe LS helper), badge bumped to v1.2.2 · Nov 27, Woodshop label no longer cut off.
- Home screen: version split fixed; footer, Settings badge, About and Software Update all say v8.00.
- Gather: badge and sw.js cache now agree (v0.8.1 · Oct 24).
- Pocket Shark: about.html has no em dashes; sw.js lists all 10 portraits and 6 rooms.
- Google Fonts: gone from every site app. Still in Spectra (another repo) and the shelf's Creature Maker.
- Five Letters: a won daily now survives storage being blocked.
- Still open: Five Letters landscape overlap (Break 15), and its badge exists only inside Settings with an Oct 24 date.
- There was no November report in the repo to compare against.

## Could not test
- site shelf.html and the family shelf index (gameshelf/index.html): random tapping froze the test browser on three tries each (once with navigation blocked), so no tap report. No crash was logged and reviewers found no infinite loop in the code; on a machine with no GPU the nonstop animation is the likely cause. Both pages were reviewed from source and the load screenshot. Worth a quick look on a real phone.
- RoughCut: the test browser has no AAC encoder, so every run stopped at "This browser can't run RoughCut". The editor was reviewed from source only.
- Pocket Shark iPad run: inconclusive at 6.3 seconds per tap (no GPU). Phone and storage-blocked runs counted.
- Landscape inside Hearts, Poker, Old Maid, Build Log and Marble Arcade: the tester had tapped Home first, so those landscape shots show another page.
- Jigsaw puzzle play (both copies): the tester cannot feed it a photo; play logic was read from source.
- Sound, camera, mic and GPU: none on the test machine.
- Not on a home screen tile, so not tested: site/measureup, hiddenboard, camera.html, elly, field-journal-mot, the app/ pages, All Thumbs chapter pages (links checked only), and the roughly 65 Game Shelf games without a version badge.
- Game Shelf pages were tested with all outside network blocked, so Firebase sync could not be exercised (on purpose).

# Per-app reviews

<!-- home -->
## Home break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- Software Update always says "This phone is up to date." It is fixed HTML and no code ever replaces it or fetches the live page, so it would still say this when a newer build is live (contract 4c item f, rated Break). Where: index.html:721 (only other mention is the CSS at :217). Fix: on opening the update page, fetch `index.html?vc=`+Date.now() with cache:'no-store', read the footer or #verNum2 version from the live copy, compare as numbers, then show "You have the latest (v8.00 · Nov 30)", "New version vX is ready" with a Refresh button, or "Can't check right now" on failure.

### Fix (real defect, not blocking)
- Version badges do not check for updates. Tapping #verNum or #verNum2 only counts toward the 7-tap Developer mode gag ("3 steps from Developer mode"). #updBadge opens the update page, which has the fixed line above. Where: index.html:976-982. Fix: keep the gag on #verNum (About) and make #verNum2 (Software Update) run the live check.
- The app card sheet footer says "nothing leaves your device", but every page view and card open is counted by GoatCounter (gc.zgo.at script, motbuchanan.goatcounter.com endpoint). The Privacy page is honest about it; the footer is not. Where: index.html:650 (footer), :465 (script), :1084 and :1088 (card and share events). Fix: change the footer to something like "runs in your browser · no ads, no cookies · anonymous visit counts".
- APPINFO status out of date for LiftSafe: card says "v3.0.5, complete", app badge is v3.1.0 · Nov 3. Where: index.html:1011 (liftsafe.html entry) vs liftsafe.html badge. Fix: set status to "v3.1.0, complete".
- APPINFO status out of date for Upcard: card says "v0.7.1, complete", app badge is v0.7.2 · Nov 28 (the home changelog at :989 even mentions v0.7.2). Where: index.html:1011 (upcard.html entry) vs upcard.html badge. Fix: set status to "v0.7.2, complete".

### Improve (polish or feel)
- If the share sheet and clipboard are both unavailable, "Share it" goes to app/<slug> and leaves the phone, losing your spot. Where: index.html:1091. Fix: show the link in a small box to copy, and don't navigate away.
- APPINFO has a "Build Log" entry (buildlog.html) but there is no tile for it and no app/build-log.html share page. Nothing visible breaks today, but if a tile is ever added its Share link will 404. Where: index.html:1011.

### Not a problem (checked and cleared, one line each)
- Four version places match: footer tagline v8.00 · Nov 30 (:617), #updBadge v8.00 (:672), #verNum 8.00 (:714), #verNum2 v8.00 (:720). Last month's 7.52 vs 7.51 split is fixed.
- The extra "v7.99" and "v0.7.2" the tester picked up are changelog lines (:989), not badges.
- Console error and failed request (404 /app/all-thumbs during "Share it"): the share link has no .html, which the test server does not resolve but GitHub Pages does; app/all-thumbs.html exists. All 30 grid apps with a card have a matching app/ page.
- Fit check: 0 problems across 55 site pages.
- Storage: localStorage is wrapped in try/catch with an in-memory fallback (:816, :847-848); the no-storage run loaded and worked with no errors.
- No em dashes in the page. No Google Fonts link. No horizontal overflow on phone, iPad or landscape. No tiny tap targets.
- No sound on its own: card videos are muted autoplay previews.
- Pull-to-refresh reload (:1336) only happens when the user pulls; no service worker on the home page.
- Spot-checked APPINFO status against each app's own badge, all match: Rookery v1.14, Pocket Shark v1.3.4, Side Boss v0.8, Gather v0.8.1, The Keep v0.56.2, Nazca v0.20, Light Scout v0.7.3, Two Cans v0.17, Paper Wing v0.3, Reframe v1.8, SHARP and HARP v0.3.1, Brewdeck 6.1, Field Journal v5.4.

### Version check
Badge taps to check: no (#verNum and #verNum2 taps count toward the Developer mode gag; #updBadge opens a page with a fixed "up to date" line) / Checks on its own: none / Tells user how: none

### External hosts
- gc.zgo.at (GoatCounter count.js) plus motbuchanan.goatcounter.com (the counts): anonymous visit and event counts (:465). Disclosed on the Privacy page, but the card footer says nothing leaves your device.
- motbuchanan.github.io: Field Journal, RoughCut and Spectra open from that host inside a frame (:505, :527, :528), and their icons and sizes load from there.
- github.com: only through the "See the code" and GitHub links the user taps.

<!-- lightscout -->
## Light Scout break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, no console errors, no sideways scroll in any run. Fit check: 0 problems.

### Fix (real defect, not blocking)
- Tapping the version badge only toasts "v0.7.3 loaded". It never checks for a newer version (4c a/b/d).
  Where: lightscout/index.html:1681
  Fix: on tap show "Checking...", fetch location.pathname + '?vc=' + Date.now() with cache:'no-store', read meta name="build", compare by number, then show "You have the latest (v0.7.3 · Nov 8)", "New version vY is ready" with an Update button, or "Can't check right now" on failure.
- The launch check compares builds with string inequality (m[1] !== BUILD), so an older copy served by a stale CDN edge also triggers the silent reload.
  Where: lightscout/index.html:1701
  Fix: split on dots and reload only when the live number is higher. Use ?vc= instead of ?cb= to match the house pattern.

### Improve (polish or feel)
- The badge is fixed to the bottom right and sits on top of page text on iPad and phone ("sun, 27° up" is covered in the no-storage shot). Give the page bottom padding equal to the badge height. lightscout/index.html:47
- Badge is 110x23 px, small for a tap target once it does something. Pad it to at least 44 px tall.
- Rapid tapping selects the whole page in blue (no-storage-2 screenshot). Add user-select:none on the control bars and time strip.

### Not a problem (checked and cleared, one line each)
- Version agrees everywhere: badge v0.7.3 · Nov 8, meta build 0.7.3, home APPINFO status "v0.7.3".
- No service worker, so no cache name to check and 4c h does not apply.
- Fonts come from ../fonts/fonts.css; Leaflet is local. No Google Fonts.
- localStorage is probed and wrapped (lines 693 to 698); storage-blocked run shows a clear banner and keeps working.
- No em dashes in visible text. Nothing plays sound.
- "Map pictures did not load" message is the blocked tile hosts on the test machine, not a bug.
- 4c e: the only reload is a one-time silent reload at launch (lines 1696 to 1706), guarded by sessionStorage so it cannot loop. Spot and settings are saved to storage and the hash is carried over, so nothing is lost. Allowed.
- gc.zgo.at in the report came from the home page after the test tapped "home", not from Light Scout.

### Version check
Badge taps to check: no (tap toasts "v0.7.3 loaded") / Checks on its own: on load only, one fetch of its own page with ?cb= and no-store / Tells user how: silent reload at launch, no prompt; never checks again on focus or timer.

### External hosts
- tile.openstreetmap.org: street map tiles, loaded on its own as soon as the map shows (line 649).
- server.arcgisonline.com: satellite tiles, loaded on its own when Satellite is on (line 650).
- nominatim.openstreetmap.org: place search, only when the user taps Find (line 1234). The typed place name is sent.
- www.openstreetmap.org, leafletjs.com: attribution and "fix the map" links, only on tap.

<!-- rookery -->
## Rookery break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, no console errors, no sideways scroll. Fit check: 0 problems.

### Fix (real defect, not blocking)
- The service worker deletes every cache on motbuchanan.com that is not its own, including other apps' offline copies (Civic Compass, any other app with a worker).
  Where: rookery/sw.js:19
  Fix: filter to its own prefix, k.indexOf('rookery-') === 0 && k !== CACHE, the way civic-compass/sw.js:5 does.
- Tapping the version badge only toasts "Rookery v1.14 · Beauty of Birds tracker · Nov 10 2026". It does not check (4c a).
  Where: rookery/index.html:896
  Fix: on tap show "Checking...", call the existing check (window.__rookeryCheckForUpdate) and report "You have the latest (v1.14 · Nov 10)", the update bar, or "Can't check right now" when the fetch fails or the browser is offline.
- Em dashes in visible text: the page title "Rookery [em dash] Beauty of Birds Tracker" (tab and saved bookmark name), the "not ornaments" section note (line 332, flagged by the test in all runs), and the Mark sold sheet (line 817).
  Where: rookery/index.html:6, 332, 817
  Fix: replace with a colon, comma or hyphen.

### Improve (polish or feel)
- With storage blocked the app works but says nothing, so a collector can check off birds and lose them on close. Show a one-line notice when saveState falls back to memory (line 429), like Light Scout does.
- With storage blocked the welcome guide never shows, because the guard at line 1009 throws and the catch skips it. Show it when storage is unavailable.
- Badge is 88x18 px and the eBay/sold links are 14 px tall. Pad to at least 44 px tall.
- Rapid tapping selects text across the Money tab (no-storage-2). Add user-select:none on cards and buttons.

### Not a problem (checked and cleared, one line each)
- Version agrees: badge v1.14 · Nov 10, SW cache rookery-v1.14, home APPINFO "v1.14, installable".
- Confirmed Nov 13 note: checks 2.5 s after load, on return to the front (15 s throttle), when the connection comes back, and every 30 minutes (lines 964 to 968), compares numbers properly (newer(), line 935), and shows the update bar.
- 4c e: only reloads when the user taps Update (line 959). State is saved on every change (saveState, line 427), so nothing is lost.
- 4c c: Update calls registration.update() then reloads; the worker skipWaiting()s on install and pages are network-first with no-store, so the reload lands on the new build.
- 4c h: the check fetches './', which the worker sends to network first with no-store (sw.js:32 to 44); cache is only used offline. A ?vc= URL would take the same path. Passes.
- localStorage reads and writes are in try/catch with an in-memory fallback.
- No Google Fonts, no external scripts. Nothing plays sound.
- The "opened a new tab" lines are the bird name, eBay and sold links (target=_blank), expected.

### Version check
Badge taps to check: no (tap shows an info toast) / Checks on its own: on load +2.5 s, on return to front, on reconnect, every 30 min, plus registration.update() / Tells user how: update bar with "Rookery vX is ready. Tap to update" button.

### External hosts
Nothing is contacted on its own. Only on tap:
- www.google.com: bird name lookup link (line 513).
- www.ebay.com: eBay and sold-listing search links (lines 519, 524).

<!-- civic-compass -->
## Civic Compass break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, no console errors, no sideways scroll. Fit check: 0 problems.

### Fix (real defect, not blocking)
- Badge shows "CC 1.4" with no date (Mot's rule: number AND date). The test could not even read it as a version.
  Where: civic-compass/index.html:2235 (strips the date from the meta build)
  Fix: show "CC 1.4 · Nov 3" instead of only the part before the first dot.
- Tapping the badge only toasts "Civic Compass CC 1.4 · Nov 3 2026". It does not check (4c a).
  Where: civic-compass/index.html:777
  Fix: on tap show "Checking...", run checkForUpdate with a callback, and report "You have the latest", the Refresh prompt, or "Can't check right now" on failure.
- The update check compares the whole build string with !== (4c b), so any text change in the meta (date fix, typo) prompts, and an older live copy also prompts.
  Where: civic-compass/index.html:2216
  Fix: pull the number after "CC " and prompt only when the live number is higher.
- The service worker stores every GET it sees, including each update check URL (index.html?_=timestamp). With a check every 5 minutes and on every return, the cache grows without limit.
  Where: civic-compass/sw.js:11
  Fix: skip caching when the URL has a query string (or strip it), and only put same-origin, res.ok responses. Let ?vc= / ?_= requests go to network with no cache write.
- Home screen APPINFO status for this app is "Installable, works offline" with no version, so it cannot agree with the badge.
  Where: index.html APPINFO "civic-compass/" entry
  Fix: make it "CC 1.4, installable, works offline".

### Improve (polish or feel)
- The fixed badge sits over the Election Day card's calendar button on phone (phone-2 screenshot). Move it above the tab bar gap or give the list bottom padding. index.html:319
- The Refresh prompt shares the single #toast element (line 1606), so any other toast within the 60 s replaces it and the prompt is lost until the next check.
- The worker caches nothing at install, so "works offline" only holds after a second visit. Precache ./ and index.html in install.
- Badge 58x23 px, Dismiss 23x20 px, calendar 30x30 px: pad to 44 px.
- Source comment still says CC 1.3 (line 538); harmless but confusing.

### Not a problem (checked and cleared, one line each)
- Confirmed Nov 13 note: toast "Updated info is ready" with a Refresh button, 3 s after load, on every return to front, and every 5 minutes (lines 2223 to 2226).
- 4c e: reload only on Refresh tap; check is skipped while a canvass session is running (line 2217). Entries are saved as they are made.
- 4c h: the worker is network-first for everything, so the ?_= check reaches the network; cache is only the offline fallback.
- SW deletes only civic-compass-* caches and its name civic-compass-cc1.4 matches the badge.
- Storage wrapped with an in-memory fallback (lines 545 to 550); storage-blocked run works.
- Fonts from ../fonts/fonts.css. No em dashes. Nothing plays sound. The confirm and name prompts are user-triggered.
- gc.zgo.at came from the home page after the test tapped "home".

### Version check
Badge taps to check: no (tap toasts the build string) / Checks on its own: 3 s after load, on return to front, every 5 min / Tells user how: toast with Refresh button (60 s).

### External hosts
None are contacted on their own (the no-storage run made zero outside requests). All are plain links opened only when the user taps them: www.akronohio.gov, www.cityofcf.com, www.stowohio.gov, co.summitoh.net, council.summitoh.net, vote.summitoh.net, governor.ohio.gov, ohiosenate.gov, ohiohouse.gov, www.husted.senate.gov, www.moreno.senate.gov, sykes.house.gov (Reps "Website", lines 586 to 626), voterlookup.ohiosos.gov (voting plan, line 1647), www.voteohio.gov and motbuchanan.com (About, lines 2155 to 2157).

<!-- pocketshark -->
## Pocket Shark break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

Note: the iPad tap run was inconclusive (6.3 s per tap on a machine with no GPU; the load screenshot timed out). Phone (3.6 s/tap) and no-storage (3.6 s/tap) runs counted. For the iPad I relied on reading the code and the after-tap screenshot, which looks right. No crashes, console errors, missing files or sideways scroll in any run.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- Tapping the version badge only shows "v1.3.4 loaded". It never checks for a newer version (4a fails). Where: index.html:3410. Fix: on tap, show "Checking...", fetch location.pathname+'?vc='+Date.now() with cache:'no-store', read meta name="build", compare the numbers, then show "You have the latest (v1.3.4 · Oct 25)", "New version vY is ready" with an Update button, or "Can't check right now".
- Every launch's version check adds a full copy of the 0.95 MB page to the offline cache. The ?cb= fetch is not an HTML navigation, so sw.js handles it as an asset, misses the cache, and then stores the response under its one-time URL. Copies keep piling up until the next version bump. Where: index.html:3565, sw.js:22-35. Fix: in sw.js, when url.searchParams has cb or vc, use e.respondWith(fetch(req,{cache:'no-store'})) and never cache it. This also meets 4h.
- The launch reload is not limited to launch. The stale-cache guard calls location.replace() whenever the 0.95 MB fetch finishes. On a slow connection that can be after the player has racked a game, and games in progress are not saved (only cfg, story, career and seenIntro are). It also compares with !== rather than by number. Where: index.html:3562-3573. Fix: reload only while G.phase==='menu' and only when the live number is higher. Otherwise show the Update prompt.
- The fixed version badge sits on top of the right end of the "Install Pocket Shark" button in phone portrait. In landscape it covers Ruth Castellanos's card. Seen in phone-1-load, phone-3-landscape and no-storage screenshots. Where: index.html:161 (.mb-ver position:fixed bottom-right). Fix: give the menu panel bottom padding of about 56px, or put the badge in the menu flow under the Settings/About row.

### Improve (polish or feel)
- No check on return to the front or a few seconds after opening (4g). Add a check on visibilitychange that prompts only when the live version is newer.
- about.html's changelog stops at v1.3.3, and its badge says "updated Oct 24, 2026" while the app is v1.3.4 · Oct 25 (about.html:99, 161). Add the v1.3.4 line.

### Not a problem (checked and cleared, one line each)
- Last month's sw.js offline list was missing four portraits. Fixed: all 10 faces (dot, benny, mari, hank, ruth, silas, charlie, dontae, yuki, vince) and all 6 rooms are now listed (sw.js:4-6).
- Last month's em dashes in about.html are fixed: 0 em dash characters in about.html or index.html.
- Version agrees everywhere: badge, meta build, BUILD const, SW cache pocketshark-v1.3.4, and APPINFO status "v1.3.4, installable".
- Storage: the store wrapper uses try/catch with an in-memory fallback (index.html:1406-1407). The no-storage run played normally, and the sessionStorage use in the guard fails quietly.
- The service worker deletes only pocketshark-* caches other than its own.
- Sound: AudioContext is created only after a shot is played (index.html:1690). Nothing plays on its own.
- Fonts come from ../fonts/fonts.css. No Google Fonts.
- Fit check: site.txt reports 0 problems across 55 pages. Nothing listed for this page.
- Tap targets: none flagged as too small on phone.

### Version check
Badge taps to check: no (a tap toasts "v1.3.4 loaded") / Checks on its own: on load only (stale-cache fetch of ?cb=, string compare) / Tells user how: silent reload (location.replace, once per version per session). Nov 13 note confirmed, but the reload can land mid-game.

### External hosts
None contacted. motbuchanan.com appears only in og/twitter meta tags in about.html, and a three.js docs URL appears only inside a console warning string. Shark Eyes uses the camera on the device only.

<!-- brewdeck -->
## The Brew Deck break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors, missing files or overflow in any run; storage-blocked run still navigates and plays.

### Fix (real defect, not blocking)
- Em dashes all over visible text. The safety article title reads "Brewing Safety [em dash] Real Risks" and the random-tap run caught 5 in one screen. The file has 235 literal em dashes plus 77 written as [em dash].
  Where: brewdeck/index.html:3548 (title), the Academy and help bodies around 4630-4645, and many others.
  Fix: replace every em dash in user-facing strings with a comma, colon or period (a scripted find-and-replace on both forms, then reread the safety text).
- Version badge tap only shows a toast "The Brew Deck v6.1 · OCT 24 2026". No live check, no update path (4c fails).
  Where: brewdeck/index.html:1263 (onclick) and 2460-2466 (showVersionToast).
  Fix: replace showVersionToast with the standard check: fetch location.pathname+'?vc='+Date.now() with cache:'no-store', read APP_VERSION from the live copy, compare numerically, show Checking / latest / Update button / Can't check right now.
- The in-app help promises "Tap the version badge ... to confirm which build you are running", which is all it does; once 4c is added, update that line.
  Where: brewdeck/index.html:4639.
- Service worker answers every same-origin GET cache-first and stores the result. Once a ?vc= check exists, every check URL would be saved into the cache (a new entry per tap), and the check is not explicitly network-only (4h).
  Where: brewdeck/sw.js:60-75.
  Fix: at the top of the fetch handler, `if (url.searchParams.has('vc')) { e.respondWith(fetch(e.request,{cache:'no-store'})); return; }`.
- "SKIP INTRO" on the welcome card is a 74x17px tap target.
  Where: onboarding card built at brewdeck/index.html:2943.
  Fix: give the skip button min-height:44px and padding 12px 20px.

### Improve (polish or feel)
- The version stamp is a decorative SVG with no visible "tap me" cue; once it checks for updates, a small "Tap to check for updates" caption under it would help.

### Not a problem (checked and cleared, one line each)
- Fit check: no lines for this page (0 problems across 55 pages).
- Badge shows number and real date (6.1, OCT 24 2026); APP_VERSION, SW cache brewdeck-v6.1 and home APPINFO "v6.1" all agree.
- localStorage reads and writes are in try/catch with in-memory state (index.html:2235-2251, 2955-2958).
- SW deletes only caches not equal to its own name; cache name matches version.
- Fonts load from ../fonts/fonts.css, no Google Fonts.
- No audio anywhere; nothing plays on its own.
- Abandon run asks for confirmation before losing progress.
- Phone, iPad and landscape screenshots: nothing cut off, no horizontal scroll.

### Version check
Badge taps to check: no (tap shows a "v6.1 · OCT 24 2026" toast) / Checks on its own: none (SW install uses skipWaiting, navigations are network-first, so a new build lands on the next online open) / Tells user how: none

### External hosts
None. No external requests in any run; fonts and icons are local.

<!-- sideboss -->
## Side Boss break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors, missing files or overflow; backup and restore both ask before replacing data.

### Fix (real defect, not blocking)
- Update check compares versions as text, not numbers, and reads a separate file instead of the live page. `j.v!==VER` says "Version X is available" for ANY difference, including an older version.json (if index.html is bumped to 0.9 and version.json is forgotten, every user is offered "Version 0.8 is available"). version.json is a second place to bump that can drift from VER.
  Where: sideboss/index.html:968-970, sideboss/version.json.
  Fix: fetch location.pathname+'?vc='+Date.now() with cache:'no-store', pull `var VER="..."` from the text, and only offer an update when parseFloat-style segment compare says live > VER. Then version.json can go.
- "Update now" (the Refresh button) runs hardRefresh(): it deletes EVERY Cache Storage cache on the origin, then reloads. That wipes the offline copies of every other motbuchanan.com app (Brew Deck, Gather, Reframe, home screen) too. It never calls registration.update(), never tells a waiting worker to skipWaiting, and never waits for controllerchange.
  Where: sideboss/index.html:955.
  Fix: `navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).then(...)`; post skipWaiting to r.waiting, reload on controllerchange; if nothing swaps, delete only keys starting with "sideboss-" and reload; say "close the app fully and reopen" as a fallback.
- No check on its own. An installed copy only learns about updates if the user happens to tap the badge (4g).
  Where: sideboss/index.html:952-976 (no load or visibilitychange hook).
  Fix: run the same check quietly ~4 s after load and on visibilitychange to visible; show the card only when live is newer.
- The service worker caches every version check. version.json?ts=... is a new URL each tap, misses the cache, goes to network (good) but is then stored, so each tap adds a cache entry that is never used (4h partial).
  Where: sideboss/sw.js:33-40.
  Fix: before the stale-while-revalidate branch, `if(url.searchParams.has("vc")||url.searchParams.has("ts")){ e.respondWith(fetch(req,{cache:"no-store"})); return; }`.
- "Restore a backup" link on the title screen is a 115x20px tap target.
  Where: sideboss/index.html:224.
  Fix: give .olink padding 12px 16px and min-height 44px.

### Improve (polish or feel)
- "You are on the latest version." could name the build ("You have the latest (v0.8 · Sep 29 2026)") to match the contract wording; the card already shows v0.8 and the date above it.
- Fast repeated taps select page text (blue highlight in the storage-blocked screenshot). Add user-select:none to buttons and headings.
- Failure text "Update check needs the live site." is honest but "Can't check right now" is the agreed wording.

### Not a problem (checked and cleared, one line each)
- Fit check: no lines for this page (0 problems across 55 pages).
- Badge "v0.8 · Sep 29 2026", VER/BUILD_DATE, SW cache sideboss-v0.8, version.json 0.8 / 2026-09-29 and home APPINFO "v0.8" all agree.
- Failed or slow fetch (2.5 s timeout) never claims up to date; it shows "Update check needs the live site." (4d pass).
- No reload without the user tapping (Update now, or Start over after a confirm); state is saved on every change (4e pass).
- localStorage wrapped in try/catch with in-memory S (index.html:510-511, 978, 987).
- SW deletes only caches not named sideboss-v0.8; no em dashes; no Google Fonts; no sound.

### Version check
Badge taps to check: partial (tap opens a card with "Checking for updates...", then "You are on the latest version." or "Version X is available." with an Update now button; reads version.json with no-store and compares by string inequality; Update now wipes all origin caches and reloads, no registration.update) / Checks on its own: none (SW skipWaiting on install plus no-store network-first page loads a new build on the next online open) / Tells user how: prompt with button, only after a manual tap

### External hosts
None. Only its own version.json is fetched.

<!-- gather -->
## Gather break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors, missing files or overflow; storage-blocked run shows a clear warning with a Save backup button.

### Fix (real defect, not blocking)
- Version badge tap only toasts "v0.8.1 loaded" (seen in the phone screenshot). No live check, no update path (4c fails).
  Where: gather/index.html:1731.
  Fix: replace the toast with the standard check: fetch location.pathname+'?vc='+Date.now() with cache:'no-store', read VERSION from the live copy, compare numerically, show Checking / latest / Update button / Can't check right now.
- Home screen card and the app disagree on themes: APPINFO status says "v0.8.1, four themes, one device", the About sheet says "Six themes", and the code defines six.
  Where: /home/claude/site/index.html:1011 (APPINFO gather/ status) vs gather/index.html:1640.
  Fix: change the APPINFO status to "v0.8.1, six themes, one device".
- Badge date has no year ("v0.8.1 · Oct 24").
  Where: gather/index.html:420 and 432.
  Fix: make VERSION "v0.8.1 · Oct 24 2026" (the badge has room at 10px mono).

### Improve (polish or feel)
- "+ New" (66x30), "About Gather" (81x30) and the occasion chip (146x31) are under 44px tall. Bump min-height to 44px.
- With storage blocked on the web copy itself, "Open the web copy" just opens the same blocked page in a new tab. Show that button only when the page is opened from a file (storageOK true, not hosted).
  Where: gather/index.html:717.
- navigator.serviceWorker.register("sw.js") has no .catch, so a failed register would log an unhandled rejection. Add .catch(function(){}).
  Where: gather/index.html:1740.

### Not a problem (checked and cleared, one line each)
- Fit check: no lines for this page (0 problems across 55 pages).
- VERSION const, badge, SW cache gather-v0.8.1 and home APPINFO "v0.8.1" agree.
- localStorage guarded with a probe, try/catch and in-memory fallback (index.html:570-574, 616); warning banner appears when blocked.
- SW deletes only caches not equal to its own; network-first for everything, so a future ?vc= request already goes to the network first (it is still written to cache; skip caching when the URL has vc).
- Canvas animation pauses when the tab is hidden (index.html:662); honours reduced motion.
- No em dashes, fonts from ../fonts, no sound.
- Landscape phone: badge sits right of content and does not cover controls.

### Version check
Badge taps to check: no (tap toasts "v0.8.1 loaded") / Checks on its own: none (SW skipWaiting on install plus network-first fetch loads a new build on the next online open) / Tells user how: none

### External hosts
None contacted. One outbound link: "Open the web copy" points to https://motbuchanan.com/gather/ (the site's own domain), shown only in the storage warning.

<!-- thekeep -->
## The Keep break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

All three runs moved at normal speed (no slow-tap flag), so the tap test counts. No crashes, console errors, missing files or sideways scroll.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- Tapping the version badge toasts "v0.56.2 · Nov 27 loaded · seed ... " and never checks for a newer version (4a fails), even though a working checker (updCheck) is already in the page. Where: index.html:8346. Fix: on tap, show "Checking...", then call window.KeepUpdate.check(). Show "You have the latest (v0.56.2 · Nov 27)" when it returns false and the nudge when true, and add a "Can't check right now" message when the fetch fails. Today updCheck swallows the failure (index.html:8598).
- The version badge is a tiny tap target: 122x23 px (report.json, phone). Where: index.html:32 (.mb-ver has no min-height). Fix: add min-height:44px (or 32px plus padding) as Pocket Shark does.

### Improve (polish or feel)
- In both phone-2-after and phone-3-landscape the whole HUD is invisible (no compass, journal, menu or badge). This is most likely "hide the buttons" film mode (index.html:8753, CSS line 29), which hides #bar and the menu button too. The toast says the menu is top right, but nothing is visible there. Fix: keep the menu button at low opacity in film mode, or end film mode on a long press anywhere.
- The first automatic check runs 30 s after opening (index.html:8606). 4g asks for "a few seconds". Consider 5 s.
- keep-about.html says "updated Nov 22, 2026" while the build is Nov 27 (keep-about.html:80).

### Not a problem (checked and cleared, one line each)
- Nov 13 note confirmed: it checks the live page 30 s after opening, every 10 min while visible, and on return to the front (index.html:8606-8608). It reads meta keep-version by number (verNum), with a unique ?check= query and cache:'no-store'.
- No mid-session reload without asking. A nudge appears with "refresh" and "not now", waits while a chat or card is open, and saves the journal before location.replace (index.html:8599-8603). The only other reload is after the user loads a backup (index.html:8551).
- The service worker is a deliberate self-removing cleanup. It deletes only /thekeep/ entries from the stray ravenmarrow-* caches, then unregisters. The page itself registers no worker, so there is no cache name to match.
- Version agrees: meta keep-version, VERSION, VER_SHORT, badge, top CHANGELOG entry, and APPINFO "v0.56.2, develops live".
- Storage: every localStorage read and write is inside try/catch, and the no-storage run played normally.
- Sound is off until tapped. It comes back on only if you turned it on last time, and only on your next tap (index.html:8827-8838).
- 0 em dash characters in index.html, keep-about.html, or any render/village js file.
- Fonts come from ../fonts/fonts.css. No Google Fonts. All files the page uses (views/*.jpg, view-deep.jpg, render-*.js) are present.
- Fit check: site.txt reports 0 problems across 55 pages.

### Version check
Badge taps to check: no (a tap toasts "vX loaded" plus seed info) / Checks on its own: 30 s after load, every 10 min, and on return to the front (reads meta keep-version, number compare) / Tells user how: prompt with a refresh button, saving first.

### External hosts
None contacted. motbuchanan.com appears only in meta/link tags.

<!-- knightschool -->
## Knight School break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors or missing files in any run, including storage blocked.

### Fix (real defect, not blocking)
- Phone landscape: the "vs Computer" level sheet is taller than the screen. The title is cut off at the top and the "Two players (off)" button is cut off at the bottom, and the sheet cannot scroll. Picking a level still closes it, so nobody is stuck, but two player mode is unreachable from this sheet in landscape. Where: knightschool.html:46 (.ov is position:fixed, justify-content:center, no overflow). Fix: add `overflow-y:auto` to .ov and use `justify-content:safe center` (or a top margin:auto wrapper) so tall sheets scroll instead of clipping.
- Badge tap only toasts "v1.2.2 loaded". No live check. Where: knightschool.html:1478. Fix: replace with the standard tap-to-check (fetch own URL with ?vc=Date.now(), cache:'no-store', compare by number, "Can't check right now" on failure).
- Storage blocked: finished lessons do not get their checkmark even within the same session, because Learn progress reads and writes localStorage directly with no memory copy. Same for the pass and play pair and game records. Where: knightschool.html:1247-1248 (also 228, 263, 273). Fix: route these through the existing LS wrapper at line 881, which already keeps an in-memory fallback.

### Improve (polish or feel)
- Text inside overlays gets selected (blue highlight) on quick double taps, seen in phone-2 and landscape shots. Fix: `.ov{user-select:none;-webkit-user-select:none}`.
- Version badge is 116x23px, below a comfortable tap size. Add vertical padding or a larger invisible hit area.
- Finish labels (Clean, Satin, Woodshop) are .72rem, about 11.5px. Readable but small for a kid. knightschool.html:1416.

### Not a problem (checked and cleared, one line each)
- Last month's storage crash: FIXED. Every localStorage call is now inside try/catch and the storage blocked run opened Learn and played with zero errors.
- Last month's stale v1.1 Sep 21 badge: FIXED. Badge, toast and the in-code comment all say v1.2.2 · Nov 27; no Sep 21 or v1.1 left in the file.
- Last month's cut-off Woodshop label: FIXED. Finish buttons are now width:auto with min-width 76px (line 68), so "Woodshop" fits.
- Sound: Web Audio only starts on a tap and mute is respected (lines 332-403); nothing plays on its own.
- No em dashes in source or visible text.
- No horizontal overflow at phone, iPad or landscape. Fit check: 0 problems.
- Fonts load from fonts/fonts.css. No Google Fonts.
- No service worker, so no cache rules apply.

### Version check
Badge taps to check: no (tap toasts "v1.2.2 loaded") / Checks on its own: none / Tells user how: none

### External hosts
None. The page contacts no outside host.

<!-- allthumbs -->
## All Thumbs break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors or missing files in any run.

### Fix (real defect, not blocking)
- Version compare uses string inequality, not number. If a cached or stale copy is served, an OLDER live build would be offered as "Newer version is up". Where: allthumbs/index.html:487 (`live !== VERSION`). Fix: parse the numbers out of both strings and only show the bar when live is greater.
- Check fetch uses ?nc= instead of the contract's ?vc=, and a tap shows no "Checking..." state. Where: allthumbs/index.html:485. Fix: rename the param to vc and toast "Checking..." before the fetch.
- No re-check on return to the front. visibilitychange only re-renders progress. Where: allthumbs/index.html:501. Fix: call checkUpdate(false) in that handler too.
- Home screen card is out of date. APPINFO status says "10 of 10 chapters built" and its files list stops at shelf-dissected, but the hub shows 16 chapters plus the editing course. Where: /home/claude/site/index.html:1011 (allthumbs/ entry). Fix: update status to match (for example "16 chapters built") and add the six newer chapter files.

### Improve (polish or feel)
- On phone the fixed version badge sits on top of the chapter card's bottom right corner, next to the Start button (phone-1). Add bottom padding to the page equal to the badge height.
- The "you have the newest" toast overlaps the badge on phone (phone-2). Raise the toast a little.
- The editing course chapter links to ../roughcut/, which is not in this repo. It works only because RoughCut is published under the same domain; the home screen links the github.io address instead. Where: allthumbs/edit-cut.html:265. Consider using one address in both places.

### Not a problem (checked and cleared, one line each)
- All 16 chapter links and edit-cut.html exist; every local href and src in the hub and chapter pages resolves (only ../roughcut/ is outside this repo, see above).
- Storage: progress reads are in try/catch and the hub never writes; storage blocked run showed 0% everywhere with no errors.
- Failed or offline fetch says "could not check right now", never a false up to date.
- Update only happens when the user taps the bar; no silent reload.
- No em dashes. No horizontal overflow. Fit check: 0 problems.
- Fonts from ../fonts/fonts.css. No sound.

### Version check
Badge taps to check: partial (real live fetch with no-store, but ?nc= not ?vc=, no "Checking..." step, string compare) / Checks on its own: on load only / Tells user how: prompt bar with tap to load

### External hosts
None contacted at runtime. The canonical link names motbuchanan.com but is not fetched.

<!-- pigment -->
## Pigment break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors or missing files in any run.

### Fix (real defect, not blocking)
- Badge tap only toasts "v1.5.2 loaded". No live check. Where: pigment.html:1788. Fix: add the standard tap-to-check against the page's own URL with ?vc= and cache:'no-store', comparing by number.

### Improve (polish or feel)
- The fixed version badge covers the right end of "Surprise me" on the Wheel tab and the contrast results on Tools (phone-1, phone-2). Raise it above the tab bar's content or add bottom padding to the scroll area.
- Color blind lens chips scroll sideways with the scrollbar hidden, so "Blue weak" looks cut off on phone (phone-2). Add a fade at the right edge or let the chips wrap. pigment.html:102.
- Badge is 116x23px, a small tap target.
- Storage blocked shows the 4 step intro every launch. Expected, but fine to note.

### Not a problem (checked and cleared, one line each)
- Storage: one in-memory object with guarded load and save (lines 1325-1333); storage blocked run worked.
- Sound is off until the user turns it on (line 1938); speech only on a tap.
- Photo, file save and share failures show a friendly toast instead of throwing.
- No em dashes. No horizontal overflow in any run. Fit check: 0 problems.
- Fonts from fonts/fonts.css. No service worker.
- Badge, VERSION const and toast all agree on v1.5.2 · Oct 24.

### Version check
Badge taps to check: no (tap toasts "v1.5.2 loaded") / Checks on its own: none / Tells user how: none

### External hosts
None.

<!-- reframe -->
## Reframe break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors, missing files or overflow; works with storage blocked.

### Fix (real defect, not blocking)
- Version badge shows only "v1.8", no date. The date appears only inside the tap toast.
  Where: reframe/index.html:151 (badge), 225 (footer "Reframe v1.8").
  Fix: badge text "v1.8 · Nov 10 2026" (or "v1.8 · Nov 10" with the year in the footer).
- Badge tap only toasts "Reframe v1.8 · on-device · Nov 10 2026". No live check, no update path (4c fails).
  Where: reframe/index.html:1262.
  Fix: replace the toast with the standard check: fetch location.pathname+'?vc='+Date.now() with cache:'no-store', read the version from the live copy, compare numerically, show Checking / latest / Update button / Can't check right now.
- Service worker sends non-navigation requests cache-first. A future ?vc= fetch has no text/html accept header, so it falls into that branch; it would miss and go to network only because the URL is unique. Make it explicit (4h).
  Where: reframe/sw.js:38-40.
  Fix: `if(new URL(req.url).searchParams.has('vc')){ e.respondWith(fetch(req,{cache:'no-store'})); return; }` at the top of the fetch handler.
- Small tap targets: "Report it" link 44x12px, help "?" button 26x28px, pack button 57x28px, issues chip 71x32px.
  Where: reframe/index.html:226 (Report it), 151 (header buttons), .badge style at 44.
  Fix: give header chips and the report link min-height:44px and padding to match.

### Improve (polish or feel)
- Tour step 2 ("The instant read") talks about the reading-level chip, but on the storage-blocked phone run the page is scrolled to the review list and the chip is off screen. Scroll the chip into view when that step opens.
- SW comment says "Bump CACHE on every reframe.html change"; the file is index.html. Update the comment.

### Not a problem (checked and cleared, one line each)
- Fit check: no lines for this page (0 problems across 55 pages).
- Badge "v1.8", footer, SW cache reframe-v1_8 and home APPINFO "v1.8" agree on the number.
- localStorage wrapped in a try/catch store helper (index.html:832-833); app runs normally with storage blocked.
- SW deletes only caches not equal to its own; page requests are network-first.
- No em dashes; system fonts only (no Google Fonts, no font files needed); no sound.
- Landscape and iPad layouts: nothing cut off.

### Version check
Badge taps to check: no (tap toasts "Reframe v1.8 · on-device · Nov 10 2026") / Checks on its own: none (SW skipWaiting on install plus network-first pages load a new build on the next online open) / Tells user how: none

### External hosts
None contacted. The "Report it" link and one other link open a mailto: to the builds address (index.html:226, 1284); nothing is sent unless the user sends the email.

<!-- starstuff -->
## Star Stuff break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors or missing files in any run.

### Fix (real defect, not blocking)
- Em dashes in visible text. The storage blocked run caught "Need ★ 1500 to unlock [em dash] you have ★ 0". Six strings use [em dash]: starstuff.html:658 (Summon), 1986 (Nova armed), 1992 (Surge extended), 2385 (Launch help), 2668 and 2684 (Need stars toasts). Fix: replace each with a comma, colon or period.
- VERSION constant is stale and disagrees with the badge: `var VERSION = "v6.1.1 · Sep 21"` while the badge says v6.1.2 · Oct 24. It is unused today but will mislead any version check built on it. Where: starstuff.html:292. Fix: set it to the badge value and have the badge read from it.
- Badge tap only toasts "v6.1.2 loaded". No live check. Where: starstuff.html:2592. Fix: add the standard tap-to-check with ?vc= and cache:'no-store'.

### Improve (polish or feel)
- Menu text gets selected (blue highlight) on quick taps (no-storage-2). Fix: user-select:none on the menu and shop screens.
- On phone the badge sits right against the shop's CLOSE button (phone-2). Give the shop footer room or move the badge while a sheet is open.
- Badge is 116x23px, a small tap target.

### Not a problem (checked and cleared, one line each)
- Storage: sget and sset wrap localStorage in try/catch with an in-memory copy (lines 296-297); storage blocked run played and opened the shop.
- Audio context is only created on a tap; nothing plays before the user interacts.
- No horizontal overflow at phone, iPad or landscape. Fit check: 0 problems.
- Fonts from fonts/fonts.css. No service worker in this copy.

### Version check
Badge taps to check: no (tap toasts "v6.1.2 loaded") / Checks on its own: none / Tells user how: none

### External hosts
None.

<!-- production-triangle -->
## Production Triangle break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors or missing files in any run.

### Fix (real defect, not blocking)
- Badge tap only toasts "v10.2 loaded". No live check. Where: production-triangle.html:682. Fix: add the standard tap-to-check with ?vc= and cache:'no-store', comparing by number.

### Improve (polish or feel)
- Headline and cards get selected (blue highlight) when tapped or dragged near (phone-2, landscape, no-storage-2). Fix: user-select:none on the hero and the readout cards.
- On phone the fixed badge covers the end of the verdict line ("Nothing's great.") and later the section heading (phone-1, no-storage-2). Add bottom padding or shrink the badge.
- Badge is 110x23px, a small tap target.

### Not a problem (checked and cleared, one line each)
- The 28px "Priority balance" puck flagged as tiny is fine: tapping anywhere in the triangle moves the point (line 521), and the puck has keyboard support.
- No localStorage at all, so storage blocked has nothing to break.
- No sound. No em dashes. No horizontal overflow. Fit check: 0 problems.
- Fonts from fonts/fonts.css. No service worker.
- Badge, VERSION const and toast agree on v10.2 · Oct 24; APPINFO status "Complete" is consistent.

### Version check
Badge taps to check: no (tap toasts "v10.2 loaded") / Checks on its own: none / Tells user how: none

### External hosts
None.

<!-- liftsafe -->
## LiftSafe break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None confirmed.

### Fix (real defect, not blocking)
- A trainee who leaves the name blank finishes the course, sees "Training complete. Saved to this iPad", but no record is saved: archiveRecord() quietly returns when there is no name. When the trainer then starts a new trainee, that completion is gone. Where: liftsafe.html:384 (guard), 1651 (toast), 1906 (name taken without a check). Fix: in confirmSelect() require a name (`if(!store.name){toast('Enter your name first');return;}`), or save the record as "Trainee" and only show the toast when it was saved.
- Home card status says "v3.0.5, complete" but the badge says v3.1.0. Where: index.html APPINFO "liftsafe.html". Fix: set status to v3.1.0.
- Version badge only toasts "v3.1.0 loaded". Where: liftsafe.html:1914. Fix: shared tap-to-check block.

### Improve (polish or feel)
- The pallet jack (walkie) quiz still asks "Before you drive a forklift onto a trailer..." (no-storage-2-after.png). Word it per truck or say "truck".
- The fixed version badge sits on top of the Training Deck card title and its DONE tag on phone (phone-2-after.png). Add bottom padding to the page or hide the badge while scrolling.
- iPad quiz: "Next question" sits off to the right in the footer with an empty left half (ipad-2-after.png).
- The "v3.1.0 loaded" toast lands over the hero art and the warning box (phone-2, phone-3).
- Field labels are 14px tall tap rows; fine because the inputs below them are big.

### Not a problem (checked and cleared, one line each)
- Storage load is wrapped in try/catch with a default object; save() in try/catch; no-storage run worked through the quiz.
- No uncaught errors in any run.
- No em dashes in visible text (the "-" in copy is a plain hyphen); fonts from fonts/fonts.css.
- No service worker (registration removed at liftsafe.html:1917); no sound.
- Portrait, landscape and iPad lay out without overflow; fit check 0 problems.
- Only part of this 156KB file was read line by line (storage, setup, completion, version); the rest relied on the three runs.

### Version check
Badge taps to check: no (toasts "v3.1.0 loaded") / Checks on its own: none / Tells user how: none

### External hosts
None.

<!-- brickbreak -->
## Brick Breaker break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None confirmed.

### Fix (real defect, not blocking)
- Turning the phone mid-game rebuilds the whole brick wall and resets the paddle, so any bricks you broke come back and a "wide" power-up is lost. The resize handler calls layout() and makeBricks() every time. Compare phone-2-after.png (wall half cleared) with phone-3-landscape.png (full wall). Where: brickbreak.html:359. Fix: on resize, scale existing bricks and the paddle to the new size instead of rebuilding; only call makeBricks() in reset().
- Home card status is "Playable" with no version to match v1.2. Where: index.html APPINFO "brickbreak.html".
- Version badge only toasts "v1.2 loaded". Where: brickbreak.html:365. Fix: shared tap-to-check block.

### Improve (polish or feel)
- Page title is "Mot Buchanan", not the game name. Where: brickbreak.html:6.
- The "v1.2 loaded" toast appears right over the paddle mid-game (phone-2-after.png). Move it up or out of the play area.
- On phone "say hi" wraps to two lines and crowds the badge (phone-2, no-storage-2). Tap target is 29x23.
- Mute button is 26x28 on phone.
- With storage blocked the game-over text still says "Your best score is saved right on this device".
- No pause when the app goes to the background; the frame cap keeps the ball from jumping, but the game does not wait for you.

### Not a problem (checked and cleared, one line each)
- Best score read/write both in try/catch; no-storage run played fine.
- Sound only after the first tap; mute works.
- No em dashes; no uncaught errors; no overflow in any run; fit check 0 problems.
- No Google Fonts link (uses system fonts).

### Version check
Badge taps to check: no (toasts "v1.2 loaded") / Checks on its own: none / Tells user how: none

### External hosts
None contacted. The "say hi" link is a mailto (brickbreak.html:86) that only opens the mail app when tapped.

<!-- sharp -->
## SHARP break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None confirmed.

### Fix (real defect, not blocking)
- Leaving a Woodshed drill while its answer feedback is still on screen throws "Cannot set properties of null (setting 'locked')". Every feedback step schedules `setTimeout(function(){drill.locked=false;nextRound();},...)`, and tapping Play (or Back) sets `drill=null` before the timer fires. The phone run hit it after a wrong answer in Name That Note and then tapping Play within 1.2 s. A real player will hit this often (wrong answer, then leave), but the error is harmless: the drill is gone, nothing locks, and Play works. One side effect: if they reopen a drill within that window, the old timer unlocks the new drill and skips its first question.
  Where: sharp.html:467 (also 413, 415, 463, 464, 466, 473 to 478); drill cleared at 399 (closeDrill) and 502 (setView play).
  Fix: grab the drill when the timer is set and check it when it fires: `var d=drill; setTimeout(function(){ if(drill!==d)return; d.locked=false; nextRound(); },1200);` (or just `if(!drill)return;` first).
- Listen playback cannot be stopped. listen() runs a 560 ms step chain with no cancel: picking "Free play" mid-song throws (song becomes null, then `song.steps` is read); switching to Woodshed keeps playing notes and lighting keys on the drill keyboard (in key drills that shows the answer); mashing Listen starts several overlapping playbacks (the iPad run mashed it 4x). Where: sharp.html:320 to 325. Fix: keep a `listenRun` counter, bump it in listen(), setFree(), selectSong(), startPractice() and setView(), and have step() return when its counter is stale.
- Version badge only toasts "SHARP v0.3.1 · Oct 24"; no update check. Where: sharp.html:551. Fix: shared tap-to-check block.

### Improve (polish or feel)
- Black keys are 29px wide on phone (A#, C#, D#, F#, G#). That is tight for kids; widen the black keys a little or show fewer keys on narrow screens.
- In phone landscape the keyboard starts below the fold, so you scroll to reach it (phone-3-landscape.png). Shrink the header and cue card when the screen is short.
- iPad: rapid taps leave blue text selection on the hint text (ipad-2-after.png). Add `user-select:none` to the app chrome.

### Not a problem (checked and cleared, one line each)
- lsGet/lsSet in try/catch; no-storage run clean, settings just reset.
- No em dashes; fonts from fonts/fonts.css; no page overflow; fit check 0 problems.
- Audio starts only on a key or button tap.
- Home card status "v0.3.1, songbook growing" matches the badge.

### Version check
Badge taps to check: no (toasts "SHARP v0.3.1 · Oct 24") / Checks on its own: none / Tells user how: none

### External hosts
None.

<!-- harp -->
## HARP break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- In Full mode every tab tap (Train, Jam, Songs, Free, Listen) and every Train path "Go" button throws "Cannot read properties of null (reading 'style')". The page has no element with id songsPanel, so the panel loop dies on the third panel. Results a player hits: the Listen tab never opens (the screen goes empty under the tabs), so the mic tuner, Bend Trainer and "check with my real harp" are unreachable; Go buttons for "One clean note", "First bend", "Cryin' bend" just blank the Train panel; leaving Jam does not stop the backing groove, it keeps playing on other tabs until you go back to Jam and press Stop. Seen in the iPad run (Listen highlighted, no Listen panel, ipad-2-after.png).
  Where: harp.html:353 (the songs block starts with no opening div; its stray closing div is at 362), crash at harp.html:831 (`PANELS[k].style`), PANELS built at 828, songsPanel looked up at 564.
  Fix: add `<div id="songsPanel" class="panel" style="display:none">` right before `<div class="songlist" id="songList">` at line 353. Also guard the loop: `if(PANELS[k]) PANELS[k].style.display=...`.

### Fix (real defect, not blocking)
- Same missing wrapper makes the full song list, tab strip, Play it / Practice / Reset and the mic checkbox show in Simple mode under the beginner panel, so beginners see the advanced controls (phone-1-load.png, ipad-1-load.png). The `body.simple #songsPanel` hide rule at harp.html:225 has nothing to hide. Same one-line fix as above.
- With a saved level of "full", boot calls setLevel('full') which throws in setMode, so the last boot line (wizard check) never runs and state.mode is never set to train. Where: harp.html:1046 and 1126. Fixed by the same change.
- Version badge only toasts "HARP v0.3.1 · Oct 24"; no update check. Where: harp.html:1129. Fix: replace with the shared tap-to-check block (fetch own URL with ?vc=, no-store, compare numbers).

### Improve (polish or feel)
- In phone landscape the walkthrough card covers the whole harp and half the badge (phone-3-landscape.png). Cap its height or dock it to one side in landscape.
- Small targets on phone: bend up/down arrows 27x66, Simple/Full chips 31px tall, the mic checkbox 16px.
- Badge is a div with an inline onclick; make it a button.

### Not a problem (checked and cleared, one line each)
- Storage: gGet/gSet and loadProg/saveProg are in try/catch; no-storage run had no errors, only the walkthrough reappears each visit.
- No em dashes; fonts load from fonts/fonts.css.
- No sound plays on its own; groove and mic start only from buttons.
- No page overflow at 320px or iPad; fit check reports 0 problems for site pages.
- Home card status "v0.3.1, songbook growing" matches the badge.

### Version check
Badge taps to check: no (toasts "HARP v0.3.1 · Oct 24") / Checks on its own: none / Tells user how: none

### External hosts
None.

<!-- nazca -->
## Nazca break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

All runs moved at normal speed (150 taps on phone). No crashes, console errors, missing files or sideways scroll.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- Tapping the version badge only toasts "Nazca v0.20 · Oct 25" and never checks for a newer version (4a fails). Where: index.html:1344. Fix: on tap, show "Checking...", fetch location.pathname+'?vc='+Date.now() with cache:'no-store', pull const VERSION from the text, and compare by number. Then show latest, or "New version is ready" with an Update button that calls reg.update() and reloads on controllerchange, or "Can't check right now".
- The badge is a span, not a button: about 20 px tall, and keyboard and screen readers cannot reach it. Where: index.html:253, CSS line 29. Fix: make it a button with min-height 32 to 44 px.
- sw.js answers every same-origin GET network-first, but when offline it falls back to the cache, and then to index.html. Any future ?vc= check would get the cached old page back and wrongly say "up to date" (4d, 4h). Where: sw.js:8. Fix: when the URL has vc, return fetch(e.request,{cache:'no-store'}) with no cache fallback and no cache.put.

### Improve (polish or feel)
- The "Nazca" title is colored #141a22 (index.html:48), so it disappears on dark paper (ipad-2-after shows only the badge). Use var(--ink) or follow the paper's brightness.
- Top pills are 36 px tall (index.html:43). Bump to 44 px for fingers.
- The tour card text can be selected by a long press or double tap ("Brushes that live" shows highlighted in no-storage-2-after). Add user-select:none to the tour card.
- "Real-world scale" and the hidden-note tool use the browser's prompt() box (index.html:783 and the scale handler). It works, but it looks out of place. Consider an in-app sheet.

### Not a problem (checked and cleared, one line each)
- Nov 13 note confirmed: the only update path is the service worker updatefound event, which shows the toast "Nazca updated. Reopen to get the new version." (index.html:1514). There is no controllerchange reload, so nothing reloads mid-session.
- Version agrees: badge, VERSION const, SW cache nazca-v0.20, and APPINFO "v0.20, one roadmap phase left".
- The service worker deletes only nazca-* caches other than its own.
- Storage: the wrapper uses try/catch with an in-memory fallback (index.html:405-406). IndexedDB is wrapped in try. The no-storage run drew normally.
- No sound code at all.
- 0 em dash characters. System fonts only, so no Google Fonts.
- Portrait, landscape and iPad layouts fit. The toolbar and tour card are fully visible in all screenshots.
- Fit check: site.txt reports 0 problems across 55 pages.

### Version check
Badge taps to check: no (a tap toasts "Nazca v0.20 · Oct 25") / Checks on its own: SW update event only (browser re-checks sw.js on launch) / Tells user how: toast saying to reopen, no button.

### External hosts
None contacted. motbuchanan.com appears only in a meta tag.

<!-- upcard -->
## The Upcard break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None confirmed.

### Fix (real defect, not blocking)
- Tap-to-check can say "You have the newest version" without really knowing. It never checks r.ok, so a 404 or error page (no badge in it) gives an empty live version and falls through to "newest". Where: upcard.html:806 to 808. Fix: `if(!r.ok) throw 0;` and treat a missing live version as "Can't check right now".
- The check uses ?nc= rather than the contract's ?vc=, the "newest" message does not name the version and date, and a newer build reloads right away ("Updating to vX") with no Update button. Where: upcard.html:806 to 807. Fix: show "New version vY is ready" with an Update button, use ?vc=.
- Home card status says "v0.7.1, complete" but the badge says v0.7.2. Where: index.html APPINFO "upcard.html".

### Improve (polish or feel)
- Phone landscape: chips and Deal are below the fold, so every hand needs a scroll (phone-3-landscape.png). Shrink the empty felt area when the screen is short.
- Bankroll ($500) and Cash out sit flush against the table edges with no inner padding (phone-2, ipad-2).
- Version badge is 90x13px on phone. Make the tap area taller.
- Large empty felt area between YOU and the chips on phone and iPad.

### Not a problem (checked and cleared, one line each)
- Storage: window.localStorage access wrapped with an in-memory fallback object (upcard.html:295), lget/lset in try/catch; no-storage run worked.
- "Not enough bankroll" toast correctly blocks over-betting (ipad-2-after.png).
- No uncaught errors in any run; no em dashes; fonts from fonts/fonts.css; fit check 0 problems.
- No service worker; nothing plays sound on its own.

### Version check
Badge taps to check: partial (shows "Checking for an update", fetches own page no-store, compares numbers, then reloads straight to a newer build or says "You have the newest version"; a failed server response gives a false "newest") / Checks on its own: none / Tells user how: toast, then reload with no button

### External hosts
None.

<!-- sudoku -->
## Sudoku break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None confirmed.

### Fix (real defect, not blocking)
- Phone landscape shrinks the board to a tiny 3x2 cell window (phone-3-landscape.png). You cannot play until you turn the phone back. Board size is `min(94vw, calc(100svh - 340px), 460px)`, and on a 390px-tall screen that is about 50px. Where: sudoku.html:35. Fix: add a landscape layout (`@media (orientation:landscape) and (max-height:500px)`) that puts the pad and tools beside the board and sizes the board from height minus the top bar only.
- With storage blocked, finishing the Daily throws and the "Daily solved!" screen never appears. win() reads `load().daily.streak`, and load() returns {} when storage fails. Where: sudoku.html:378. Fix: use the local value: `streakLine=" Daily streak: "+(ds.streak||1)+"."`.
- No in-memory fallback for storage: store() fails silently, so with storage blocked nothing (current game, streak) survives a reload. Where: sudoku.html:209 to 210. Fix: keep a `mem` object that load/store fall back to.
- Version badge only toasts "v2.3 loaded". Where: sudoku.html:398. Fix: shared tap-to-check block.
- Home card status "Rebuilt, playable" has no version number to match v2.3. Where: index.html APPINFO "sudoku.html".

### Improve (polish or feel)
- sudoku.js (an old fixed puzzle list) is not loaded by sudoku.html at all; the rebuilt page makes its own puzzles. It is only listed in the index.html APPINFO "files". Delete it or drop it from that list.
- Rapid taps leave blue text selection on the number pad and tools (phone-2-after.png, phone-3-landscape.png). Add `user-select:none` to #pad, #tools, #msg.
- Large empty bands above and below the board on phone and iPad (phone-2-after.png, ipad-2-after.png). Let the board grow into that space.
- Expert (and Sunday's Daily, which uses Expert) builds the puzzle on the main thread; on slow phones the page may freeze briefly after "Making a puzzle...".
- The timer counts time while the app is in the background.

### Not a problem (checked and cleared, one line each)
- Every load/store is in try/catch; the no-storage run played normally.
- "home" link leaves to index.html on purpose (that is where the report saw gc.zgo.at, see below).
- No em dashes; fonts from fonts/fonts.css; no horizontal overflow; fit check 0 problems.
- Beeps only on taps; nothing plays on its own.

### Version check
Badge taps to check: no (toasts "v2.3 loaded") / Checks on its own: none / Tells user how: none

### External hosts
- Sudoku itself contacts none. The report's gc.zgo.at (GoatCounter analytics) came from index.html:465 after the test tapped "home"; that belongs to the home page, not this app.

<!-- shelf -->
## Game Shelf break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape
Note: the random-tap run hung the test browser for 13 minutes and was killed. No report.json; stdout.txt is empty; only phone-1-load.png exists. Findings are from reading shelf.html and that screenshot.

### Breaks (a real person gets stuck or loses something)
- Likely cause of the hang: the lamp's animation loop never stops and drives very expensive repaints. There is no infinite JS loop (see Not a problem), so the freeze is rendering cost.
  - step() calls requestAnimationFrame forever, and a built-in "breeze" keeps the lamp moving even at rest, so pose() rewrites the transform on #fixture and #beam every frame. Where: shelf.html:409-418 (step) and shelf.html:403-408 (pose).
  - #beam holds a 520x1100px cone with filter:blur(10px) and mix-blend-mode:screen, plus 12 endlessly animated dust motes. A moving blended, blurred layer forces the whole bookcase under it to be re-blended every frame. Where: shelf.html:39-45.
  - During a swing, light() sets --hx, --hy and --gl on #case (and --wx on #room) almost every frame. These are inherited custom properties, so every frame restyles the whole case: 11 boxes with preserve-3d, perspective, blurred back shadows, soft-light noise textures, and about 230KB of inline SVG art. Where: shelf.html:395-402, used at shelf.html:64, 91-92.
  - Random tapping lands on the lamp's grab area and keeps re-kicking the swing (each tap adds 1.25 to the swing speed). On a machine with no GPU each frame takes a very long time, and the test tool waits for frames before every tap and screenshot, so it never catches up. On older phones the same loop means battery drain and janky scrolling.
  - Smallest fix: stop the loop when the lamp is at rest (drop the breeze, or stop when |om|<0.001 and |th|<0.002; restart on push), skip pose() when the angle has not changed, pause on document.hidden, set the light variables on .shadowmap/.warm/.glint directly instead of on #case, and drop the blur and screen blend on the cone (bake the softness into the gradient).

### Fix (real defect, not blocking)
- Version badge only toasts "v0.3 · Sep 23 · loaded". No live check. Where: shelf.html:384. Fix: the shared tap-to-check block (fetch shelf.html?vc=Date.now(), cache:'no-store', read VERSION, compare numbers, "Can't check right now" on failure).
- Home screen app card status for shelf.html is "Playable, box art in progress" with no version, so it cannot be checked against the badge. Where: index.html APPINFO["shelf.html"].status. Fix: add the version to the status.

### Improve (polish or feel)
- The Card Games pile opens a sheet of 13 decks but never links to cards.html, so the hub page and its own badge are only reachable by URL. Either link it or retire it.
- Re-run the break test after the lamp fix so this page gets real phone, iPad, storage-blocked and landscape results.

### Not a problem (checked and cleared, one line each)
- The only while loop (label font fitting) stops after 12 passes. Where: shelf.html:331.
- No recursion, no alert/confirm/prompt, no blocking modal; both sheets close on backdrop, the close button, Escape and pageshow.
- Lamp math is bounded: drag angle clamped to ±0.95, release speed clamped to ±3.2, frame time capped at 33ms, plaque width guarded against 0.
- Box tap navigates after 300ms; the pile only toggles a class and opens the sheet.
- All 11 board game files and all 13 card game files on the shelf exist.
- No storage use, no service worker, no Google Fonts; no em dashes in visible text.
- phone-1-load.png renders cleanly: lamp, plaque, three shelves, Card Games pile and footer all fit.

### Version check
Badge taps to check: no (tap toasts "v0.3 · Sep 23 · loaded") / Checks on its own: none / Tells user how: none. No service worker.

### External hosts
- None (only the SVG xmlns string).

<!-- jigsaw -->
## Jigsaw break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- Turning the phone mid-puzzle wipes the puzzle. Any window resize while playing calls buildPuzzle(), which cuts brand new pieces with new random tab directions, sets placed back to 0 and scatters everything. Rotating a phone, an iPad split view, or a browser bar resize all throw away every placed piece. Where: jigsaw.html:588-591 (resize handler), jigsaw.html:284-285 and :315-316 (new random edges, `S.placed=0`, `scatter()`). The test never got past the file picker, so this comes from reading the code, not from a screenshot. Fix: keep hEdge/vEdge on S and only build them on a new puzzle. On resize, save each piece's placed flag and its x/W, y/H, rebuild at the new size, then put the saved positions back instead of scattering.

### Fix (real defect, not blocking)
- Badge has no tap-to-check: a tap only toasts "v1.2 loaded". Where: jigsaw.html:580. Fix: add the standard version check (fetch jigsaw.html?vc=Date.now() with no-store, read VERSION, compare numbers, "Can't check right now" on failure).
- The badge is a small tap target, 103x23px (report.json). Where: jigsaw.html:29. Fix: add padding so it is at least 44px tall.

### Improve (polish or feel)
- Quit (38px tall) drops the puzzle with one tap and no confirm. Where: jigsaw.html:554. Ask first if any pieces are placed.
- A dragged piece can be dropped past the board edge and disappear behind overflow:hidden until Shuffle. Where: jigsaw.html:369-374. Clamp p.x/p.y to the board in onMove.
- `user-scalable=no` blocks pinch zoom for people who need it. Where: jigsaw.html:5.
- While playing, the badge floats over the bottom right of the board (jigsaw.html:30).

### Not a problem (checked and cleared, one line each)
- Photos go to IndexedDB inside a promise, and any failure shows "Saved pictures are unavailable on this device." (jigsaw.html:186-205, :430). Storage-blocked run loaded fine.
- Portrait, landscape and iPad start screens fit with no sideways scroll (phone-3-landscape.png, ipad-2-after.png).
- No crashes, console errors or missing files; no em dashes; fonts are local; no sound.
- Zero-size board is retried rather than crashing (jigsaw.html:259-260).
- Fit check: no lines for this page.

### Version check
Badge taps to check: no (toast "v1.2 loaded") / Checks on its own: none / Tells user how: none

### External hosts
None from the page. gc.zgo.at appeared only after the test tapped Back home onto index.html.

<!-- fiveletters -->
## Five Letters break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- STILL OPEN from last month: turned sideways, the letter grid still covers the keyboard. phone-3-landscape.png shows the sixth row of tiles sitting on the top key row, so T Y U I are covered, and the typed row covers the Today/Practice buttons. Where: fiveletters.html:47 (`.row` uses `repeat(5,1fr)`, and a 1fr column will not shrink below its letter), fiveletters.html:48 (cell letters stay 28px), fiveletters.html:135 (the landscape rule makes #grid about 98px wide, but once letters are typed the 28px letters push every row out to about 180px wide and 215px tall in a slot about 120px tall). The old 180px floor at :46 no longer applies sideways; the min-width now comes from :47. Fix: change :47 to `repeat(5,minmax(0,1fr))`, add `grid-template-columns:minmax(0,1fr)` to #grid, and in the :135 landscape rule add `.cell{font-size:clamp(11px,4svh,20px)}`. Better: in short landscape put the grid on the left and the keyboard on the right.
- Every toast is invisible, so a player who loses never sees the answer ("The word was ..."), and a rejected guess only shakes with no reason given. Where: fiveletters.html:324 adds class "on" but the CSS at fiveletters.html:86 only styles `#toast.show`. Fix: change `#toast.show` to `#toast.on` at :86 (one word).

### Fix (real defect, not blocking)
- Version badge: partly fixed. A badge now exists (v1.2.1 · Oct 24) but only inside the Settings sheet, so on screen there is still no version (the test found none in every run). Its date, Oct 24, is older than last month's "no badge" finding, so it was not bumped when it was added (or it was always buried there). Tapping it only toasts "loaded", and that toast is invisible (see above). Where: fiveletters.html:199, :219, :518. Fix: show the badge on the main screen (top bar or under the keyboard), bump the version and date, and add the tap-to-check.
- The tutorial sheet does not block the physical keyboard, so typing behind it fills the grid. Where: fiveletters.html:547-548 checks Help, Stats and Settings but not shTut. Fix: add `$("shTut").classList.contains("on")` to that check.

### Improve (polish or feel)
- Fast taps select key letters (blue highlight on Q, W, P in phone-2-after.png and no-storage-2-after.png). Add `user-select:none;-webkit-user-select:none` to `.key` and `.cell`.
- On iPad the grid is capped at 340px and floats in a lot of empty space (ipad-2-after.png). Allow up to about 420px when the screen is tall.

### Not a problem (checked and cleared, one line each)
- STORAGE BLOCKED DROPPING A WON DAILY: FIXED. sset writes to memory first, then tries localStorage (fiveletters.html:222-223), and saveDaily/recordResult go through it, so a daily won with storage blocked stays solved and counted for the session. Losing it after a reload is expected with storage blocked.
- No crashes, console errors or missing files in any run; no sideways scroll; no em dashes.
- Fonts load from fonts/fonts.css, not Google Fonts.
- No sounds anywhere.
- Fit check: no lines for this page.

### Version check
Badge taps to check: no (hidden in Settings; a tap tries to toast "v1.2.1 · Oct 24 loaded", which never appears) / Checks on its own: none / Tells user how: none

### External hosts
None from the page itself. gc.zgo.at (visit counter) appeared only after the test tapped Home and landed on index.html.

<!-- buildlog -->
## Build Log break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- The log is out of date. The page says "updated every time something ships", but the newest entry is Nov 12, while the home screen the test landed on shows v8.00 · Nov 30. Where: buildlog.html:46 (footer claim), buildlog.html:52 (newest entry). Fix: add entries for what shipped Nov 13 to Nov 30, bump the badge and the "log r22" footer.
- Badge has no tap-to-check: a tap only toasts "v1.12 loaded". Where: buildlog.html:122. Fix: add the standard ?vc= version check.
- The badge is a small tap target, 110x23px (report.json). Where: buildlog.html:19. Fix: pad it to at least 44px tall.

### Improve (polish or feel)
- The fixed badge sits on top of card text while scrolling (phone-1-load.png, bottom right). Add about 50px of bottom padding to .wrap or give the badge a solid background.

### Not a problem (checked and cleared, one line each)
- No storage used at all, so the storage-blocked run is the same as normal.
- No crashes, console errors or missing files; no sideways scroll; no em dashes; fonts are local; no sound.
- Entries are static text written into innerHTML; no outside input reaches them.
- Landscape: phone-3-landscape.png shows the home screen, because the test had tapped home before rotating, so this page was not captured sideways. It is a single centered column (max 520px), so landscape is low risk.
- Fit check: no lines for this page.

### Version check
Badge taps to check: no (toast "v1.12 loaded") / Checks on its own: none / Tells user how: none

### External hosts
None from the page. gc.zgo.at appeared only after the test tapped home onto index.html.

<!-- bloom -->
## Bloom break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- No version badge, only plain footer text ("bloom generator v1.1 · Oct 25") that cannot be tapped. Where: lab/bloom.html:85. Fix: add the standard badge button with tap-to-check.
- No way home when opened directly. The "Open" link on app/bloom.html (lines 71 and 76) goes straight to ../lab/bloom.html, which has no home or back link. Inside the home screen's player the player bar covers this. Fix: add the shared "← home" link in .top.
- Turning the phone wipes the plant. resize() fills the canvas black and nothing replants, so landscape shows an empty black box (phone-3-landscape.png) until auto-replant fires, and stays empty if auto-replant is off. Where: lab/bloom.html:93-94 (resize function and listener). Fix: call plant(W()/2,H()*1.02) at the end of resize() when the size really changed.

### Improve (polish or feel)
- Flower shape and placement chips are 31px tall (report.json lists 9). Where: lab/bloom.html:32. Raise the padding to about 12px so they reach 44px.
- Fast taps select button text (blue highlight on cherry and fern in phone-2-after.png). Add `user-select:none` to `.bar button` and the chip buttons.
- The starting spread angle in code (26 degrees, lab/bloom.html:89) does not match the slider (30). Make them the same.

### Not a problem (checked and cleared, one line each)
- No storage used, so the storage-blocked run is the same as normal.
- No crashes, console errors or missing files; no sideways scroll; no em dashes; no web fonts; no sound.
- Save frame is a local download from the canvas; nothing is uploaded.
- Fit check: no lines for this page.

### Version check
No badge (footer text only; tap does nothing).

### External hosts
None.

<!-- twocans -->
## Two Cans break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found. The live copy runs as the practice version (DEMO = true, twocans/index.html:520).

### Fix (real defect, not blocking)
- Badge has no tap-to-check: a tap only toasts "Two Cans v0.17 · Nov 10". Where: twocans/index.html:490. Fix: add the standard version check, and with Update call registration.update(), then reload on controllerchange.
- The service worker would answer a future ?vc= check from cache when offline. Its offline fallback returns the cached index.html for any request, so a version check would read the old copy and say "up to date" instead of "Can't check right now". It also stores every ?vc= response in the cache. Where: twocans/sw.js:20-23. Fix: at the top of the fetch handler, `if (url.searchParams.has('vc')) return;`.
- Storage fallback can read stale data. store.set only writes memory when localStorage throws, and store.get only reads memory when localStorage throws, so if reading works but writing fails (storage full from voice clips), new messages are kept in memory but the next get returns the old saved copy. Where: twocans/index.html:457-458. Fix: always write mem[k] in set, and in get prefer mem[k] when it is set.

### Improve (polish or feel)
- Sideways with the emoji panel open, the conversation shrinks to a thin strip (phone-3-landscape.png). Cap the panel at about 45% of the height in landscape.
- New-message chime is on by default. It needs a tap first and has an off switch (index.html:497-516, :901), but consider defaulting it off for a kid's device.

### Not a problem (checked and cleared, one line each)
- Service worker cache name twocans-v0.17 matches the badge and APPINFO status ("v0.17, practice version"); it deletes only twocans- caches (sw.js:2, :8).
- Storage-blocked run worked: login, chat, emoji, games (no-storage-2-after.png).
- "I could not use the microphone" toast is the test machine having no mic, not a bug.
- No crashes, console errors or missing files; no sideways scroll; no em dashes.
- Fit check: no lines for this page.

### Version check
Badge taps to check: no (toast "Two Cans v0.17 · Nov 10") / Checks on its own: SW update event only (install calls skipWaiting and clients.claim, but the page never reloads or prompts, so the new code arrives on the next full open) / Tells user how: none

### External hosts
None in practice mode. With a real config (DEMO false) it loads the Firebase SDK from www.gstatic.com (index.html:585) and talks to Firebase Auth and Firestore (Google). That is expected for a messenger but should be stated on the app card.

<!-- paperwing -->
## Paper Wing break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Badge has no tap-to-check: a tap only toasts "Paper Wing v0.3 · Nov 8". Where: paperwing.html:217. Fix: add the standard ?vc= check, and on Update call registration.update(), skipWaiting the waiting worker, and reload on controllerchange (or say to close and reopen the installed app).
- The badge is a small tap target, 90x27px (report.json). Where: paperwing.html:32. Fix: raise padding to reach 44px tall.
- The service worker caches the page even when the server returns an error, so a failed load during a deploy becomes the offline copy. Where: paperwing-sw.js:12. Fix: only `c.put` when `res.ok`.

### Improve (polish or feel)
- Fast taps select page text (big blue highlights in phone-3-landscape.png and no-storage-2-after.png). Add `user-select:none` to the tab bar, filter chips and plane cards.
- Icons and the manifest are served cache-first and never refreshed until the cache name changes (paperwing-sw.js:15). Fine while the name is bumped with every change; just keep doing that.

### Not a problem (checked and cleared, one line each)
- Flight log storage: localStorage in try/catch with an in-memory copy (paperwing.html:218-220); storage-blocked run logged and browsed fine.
- Service worker cache paperwing-v0.3 matches the badge and APPINFO ("v0.3, installable"); it deletes only paperwing- caches; a ?vc= request would not match the cache and goes to the network (paperwing-sw.js:15).
- Portrait, landscape and iPad layouts fit; the fixed tab bar stays reachable (phone-3-landscape.png).
- No crashes, console errors or missing files; no em dashes; no web fonts; no sound.
- Fit check: no lines for this page.

### Version check
Badge taps to check: no (toast "Paper Wing v0.3 · Nov 8") / Checks on its own: SW update event only (skipWaiting and clients.claim on install, no prompt or reload) / Tells user how: none

### External hosts
None.

<!-- field-journal -->
## Field Journal break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found in this app. Watch out: the Spectra and RoughCut service workers delete every cache on the shared motbuchanan.github.io origin, including Field Journal's shell and pack caches. After someone opens either of those apps online, an installed Field Journal can open blank with no signal. The fix belongs in those repos (spectra/sw.js:19-20, roughcut/sw.js:59). Field Journal's own worker is correct.

### Fix (real defect, not blocking)
- The home screen app card is out of date. The APPINFO status says "v5.4, installable..." but the app is v5.5. Where: /home/claude/site/index.html:1011 (field-journal entry). Fix: change it to "v5.5, installable. Ohio now, seven more US regions on the way."
- Badge check is partial. A tap shows "Checking for an update..." and then "You have the newest version, v5.5 · Dec 1". When a newer build is live it skips the "New version vY is ready" step with an Update button: it toasts "Updating to..." and reloads 600ms later. It compares by string (m[1] === VERSION) and fetches location.pathname with no ?vc=. Where: index.html:1221-1235. Fix: fetch location.pathname+'?vc='+Date.now() with cache:'no-store', compare the numbers, and show the version plus an Update button. Have Update call reg.update(), post skipWaiting to a waiting worker, and reload on controllerchange.
- There is no automatic check on return to the app. The only automatic check is the once-per-session launch buster (index.html:1248-1255, also a string compare). Fix: also run the quiet check a few seconds after open and on visibilitychange to visible, and prompt only when the live number is higher.

### Improve (polish or feel)
- With storage blocked the app works, but it never says sightings will vanish when the tab closes. Every write goes silently to memory (index.html:730-743). Show a one-line notice like Spectra's, pointing to Export my list.
- The fixed version badge sits on top of the last line of text until you scroll (phone-1-load.png, phone-2-after.png). Body and detail padding let you scroll past it (index.html:282, :244), so nothing is unreachable. The badge is 32px tall (index.html:379-391). Raise min-height to 44px.
- The worker caches every ?v= reload URL as a separate entry in the shell cache (sw.js network-first branch). Harmless, but the cache grows a little with each update. Strip the search before cache.put.

### Not a problem (checked and cleared, one line each)
- Storage: store/recall wrap localStorage in try/catch with a memory fallback (index.html:728-743). No-storage run: 0 errors, Export downloads a backup.
- Photos use IndexedDB with a memory fallback (index.html:830+).
- Fonts are self-hosted woff2 via fonts.css. No Google Fonts.
- The service worker deletes only caches starting with field-journal- (sw.js activate), and its cache version v5.5 matches the badge, the VERSION const and meta build.
- Notes save on every keystroke (index.html:635), so a tap-triggered update reload loses nothing.
- Offline: a tap says "No connection, could not check". A failed fetch says "Could not check right now". Never a false "up to date".
- The em dashes in the source are all in comments. None are visible.
- No sound. No horizontal overflow on phone, iPad or landscape. No tiny tap targets flagged.
- Fit check: 0 problems (ext.txt).

### Version check
Badge taps to check: partial (Checking..., then "You have the newest version, v5.5 · Dec 1". If newer, it reloads straight away with no Update button. String compare, no ?vc=) / Checks on its own: on load, once per session (silent buster), no focus or return check / Tells user how: toast after a tap, silent reload at launch.

### External hosts
- None. All requests stay on the app's own origin. No external hosts were seen in any run.

<!-- roughcut -->
## RoughCut break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

Note: the test browser (headless Linux Chromium) cannot encode AAC, so every run stopped at the "This browser can't run RoughCut" gate. The breaker could only tap the badge. The editor itself was reviewed from source only.

### Breaks (a real person gets stuck or loses something)
- The installed app can open dead offline after a first install or an update. ui.js:27 statically imports export.js, and export.js:102 statically imports ffmpeg-audio.js. But ffmpeg-audio.js is not in the precache list (sw.js CORE). On first visit the page fetches it before the worker controls the page, so it is never cached. After an update the new cache starts without it and the old caches are deleted. If the next launch has no signal, that import fails, the whole module graph fails, and app.js never runs. Fix: add 'ffmpeg-audio.js' to CORE. Also add the ffmpeg/ files if audio muxing should work offline.
- The service worker deletes every other app's cache on the shared origin. Field Journal, Spectra and Game Shelf all live on motbuchanan.github.io, so their offline copies are wiped each time RoughCut's worker activates. Where: sw.js:59 (keys.filter(k => k !== CACHE)). Fix: keys.filter(k => k.startsWith('roughcut-') && k !== CACHE).

### Fix (real defect, not blocking)
- The home screen app card is badly stale. The APPINFO status says "v0.32, installable" but the app is v0.49 · Oct 29. Its files list also links ffmpeg/ffmpeg-core.wasm, which does not exist (the repo ships ffmpeg-core.wasm.gz), so that link 404s. Where: /home/claude/site/index.html:1011 (roughcut entry). Fix: set the status to "v0.49, installable" and change the file link to ffmpeg/ffmpeg-core.wasm.gz.
- Badge has no tap-to-check. Tapping "v0.49 · Oct 29" only toasts "RoughCut v0.49 · Oct 29". Where: ui.js:2023. Fix: on tap, fetch 'index.html?vc='+Date.now() with cache:'no-store', read the VERSION out of the live copy (or add a meta name="build"), compare numbers, and offer Update. Update should call reg.update(), skipWaiting, then reload on controllerchange. Offline should show "Can't check right now".
- The app can reload without asking. When a new worker takes over and the user is not in the editor, it reloads right away (app.js:21-24). The new worker installs several MB of precache after reg.update() at launch, so the reload can land well after launch, for example mid-way through "Open file..." on the Projects screen. Fix: always use the badge "Update ready · tap" path (app.js:25-26), or reload silently only within the first few seconds after launch.
- Em dashes in visible toasts: app.js:55 ("Open from the Pages URL [em dash] file:// ..."), ui.js:1717 ("Failed: name [em dash] ..."), ui.js:1722 ("Imported N files [em dash] tap to add..."), ui.js:1876 ("No audio [em dash] ..."). Fix: use a colon, comma or middle dot.
- The badge tap target is 107 by 31px, and only 11px text in the editor. Where: app.css:71-74, :457. Fix: min-height:44px.

### Improve (polish or feel)
- The gate text says it "needs Chrome or Edge on Android, Windows, or macOS" (media.js checkCapability, ui showCapabilityFail). The home card says it works "on Android and iPhone alike". Make the two agree with what is actually supported.
- Navigation is served cache-first (sw.js navigate branch), so installed users only move to a new build after the worker updates. That is fine with the reg.update() at launch, but it makes a real tap-to-check more important.

### Not a problem (checked and cleared, one line each)
- localStorage goes through a probed wrapper with an in-memory Map fallback (state.js:20-50). No-storage run: 0 errors.
- The worker serves only from the current cache, never caches.match across versions (sw.js comment and fetch handler).
- The cache name roughcut-v49 matches the badge v0.49 and VERSION in app.js:9.
- Fonts (Anton, Bebas Neue, Caveat, Creepster) are self-hosted woff2 and precached. No Google Fonts.
- The capability gate on the test machine is honest and correct for a browser without AAC. It is not a bug.
- No sound on load. No horizontal overflow on phone, iPad or landscape.
- Fit check: 0 problems (ext.txt).

### Version check
Badge taps to check: no (a tap only toasts "RoughCut v0.49 · Oct 29". The badge becomes "Update ready · tap" only after a new worker has already taken over while editing) / Checks on its own: SW update event (reg.update() at launch, then controllerchange). No ?vc= fetch, no focus check / Tells user how: silent reload on the Projects screen, badge "Update ready · tap" in the editor.

### External hosts
- huggingface.co (Whisper caption models) and cdn.jsdelivr.net (onnxruntime-web engine). Both are downloaded only after the user opts in, with the size shown. Where: models.js:13-15. Footage is never uploaded. captions-worker.js:37 sets allowRemoteModels=true as a fallback if a model file is missing from storage.
- Nothing contacted in the test runs (the app never got past the gate).

<!-- spectra -->
## Spectra break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- Storage warning banner covers Guide, Import and Export, and cannot be closed. The banner says "Use Export to save your work", but it sits on top of the Export button (no-storage-2-after.png). Import and Guide are hidden too. Where: index.html:170-172 (#riskBanner is position:fixed, top:0, z-index:200, no close button even though it reserves 40px of right padding for one), shown by probeStorage at index.html:566-571. Fix: push the page down while the banner shows (add body padding-top equal to the banner height, or make it position:sticky inside #app) and add a close button.
- The service worker deletes every other app's offline cache on the domain. All the repos share one origin (motbuchanan.github.io), so when Spectra's worker activates it wipes Field Journal's, RoughCut's and Game Shelf's caches. An installed Field Journal then opens blank with no signal until it is opened online again. Where: sw.js:19-20 (keys.filter(k => k !== CACHE)). Fix: filter on the app's own prefix: keys.filter(k => k.startsWith('spectra-') && k !== CACHE).

### Fix (real defect, not blocking)
- Google Fonts. Fraunces and Hanken Grotesk load from fonts.googleapis.com and fonts.gstatic.com, and the worker caches those responses. Data leaves the device, and on a first offline or blocked load the app falls back to Times (all screenshots show the fallback serif). Where: index.html:17 (@import), sw.js:28-37. Fix: put the woff2 files in the repo with local @font-face rules, add them to SHELL, and delete the googleapis branch in sw.js.
- 2 uncaught errors with storage blocked are one bug, reported twice by the test harness (pageerror plus its unhandledrejection hook). checkForUpdate reads sessionStorage outside its try block, so the async function rejects and boot never catches it. Where: index.html:1211 (and 1214), called without await at index.html:1230. Effect: only the launch version check is skipped. The app still works: the banner shows, capture, chips and Play note all respond, and sessions stay in memory (no-storage-2-after.png). Fix: wrap lines 1211 and 1214 in try/catch, or move the getItem inside the existing try.
- Small tap targets. Guide, Import and Export are 55 to 58 by 30px, and "Skip the tour" is 82 by 16px. Where: index.html:41-42 (.iconbtn padding 7px 10px, font 11px), index.html:207 (.ob-skip). Fix: min-height:44px on .iconbtn and padding:12px 16px on .ob-skip.
- Badge has no tap-to-check. Tapping "Spectra v2.3 · Aug 9" only shows a toast with the same text. Where: index.html:1206. Fix: run a real check on tap (fetch './?vc='+Date.now() with cache:'no-store', compare build numbers, show "Checking...", then "latest", "New version ready" with an Update button, or "Can't check right now").
- The launch check compares versions by string and fetches without ?vc=. Where: index.html:1212-1214. Fix: fetch './index.html?vc='+Date.now(), parse the number out of the build string, and reload only when the live number is greater.

### Improve (polish or feel)
- First tour slide: Next sits right of center because Back is visibility:hidden and still takes its space (phone-1-load.png). index.html:1140. Use display:none instead.
- A random swipe selected all the page text in blue (phone-2-after.png, phone-3-landscape.png). Add user-select:none to header, nav and buttons.
- no-storage-2-after.png shows "Play note" pushed to the right edge of the preview and clipped, even though .playbtn is centered in CSS (index.html:87). I could not find the cause in source. Check it on a real phone after Save & next.
- The badge text is 10px at 55% opacity (index.html:174), which is hard to see and hard to hit.

### Not a problem (checked and cleared, one line each)
- localStorage reads and writes go through try/catch helpers with in-memory fallback (index.html:551-552).
- Finishing a session with storage blocked auto-exports a file so work is kept (index.html:718).
- The "Leave this session?" confirm on iPad guards an unsaved capture. That is intended.
- Notes play only after Start, Save & next or Play note taps. Nothing plays on load.
- No visible em dashes. No horizontal overflow on phone, iPad or landscape.
- SW cache name spectra-v2-3 matches the badge v2.3 and the home card status "Live, v2.3".
- Fit check: 0 problems (ext.txt).

### Version check
Badge taps to check: no (a tap only toasts "Spectra v2.3 · Aug 9") / Checks on its own: on load only, once per session, fetches ./index.html with no-store but no ?vc=, string compare, skipped and throws with storage blocked / Tells user how: silent reload at launch (location.replace), no prompt.

### External hosts
- fonts.googleapis.com (CSS) and fonts.gstatic.com (font files), on every load. index.html:17. Remove by self-hosting.

<!-- pub-cards -->
## Card Games hub break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Go Fish card promises a bot that does not exist. The card says "Got any threes? The bot remembers what you ask for." but gofish.html has no computer player (see pub-gofish review). Where: cards.html:75. Fix: change the copy to "Pass and play. Got any threes?" or add a bot to Go Fish.
- Version badge only toasts "v1.2 loaded". No live check. Where: cards.html:100. Fix: replace with the shared tap-to-check block (fetch cards.html?vc=Date.now() with cache:'no-store', read the badge, compare numbers, show "You have the latest" / "New version ready" / "Can't check right now").
- Badge is a small tap target (103x23px). Where: cards.html:19 (.mb-ver padding 4px 9px). Fix: padding 10px 14px or a min-height of 40px.

### Improve (polish or feel)
- The fixed badge sits on top of the bottom-right game card while scrolling (phone-1 shows it over the Go Fish card). Fix: give .wrap padding-bottom of about 60px so the last row clears it, or move the badge into the top bar.
- Unused CSS for a "coming soon" section (.sec, .soonwrap, .chip) can go. Where: cards.html:35-39.
- Cards hub is not listed in index.html APPINFO, so the home screen has no status for it. Fine if it is only reached from the shelf; otherwise add it.

### Not a problem (checked and cleared, one line each)
- No sideways overflow on phone, iPad or landscape (overflowX 0 everywhere); fit check clean.
- No console errors, crashes or missing files in any run.
- No storage use at all, so storage-blocked run behaves the same.
- No em dashes in this page (the em dash in the no-storage run came from gin.html after the tester tapped through).
- Fonts load from fonts/fonts.css, not Google Fonts.
- No sound.

### Version check
Badge taps to check: no (tap toasts "v1.2 loaded") / Checks on its own: none / Tells user how: none. No service worker.

### External hosts
- None from this page. gc.zgo.at (GoatCounter) showed up only after the tester tapped "home" into index.html.

<!-- pub-boardgames -->
## Board Games break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None on this page. The 12 uncaught errors in the storage-blocked run happened after tapping the Chess card, on chess.html, which crashes at chess.html:421 when storage is blocked (see pub-chess/review.md). A player who picks Chess in a private window lands on a dead chess page.

### Fix (real defect, not blocking)
- Version badge tap only flashes "v1.2 loaded"; it never checks for a newer version. Where: boardgames.html:83. Fix: replace with the tap-to-check block (fetch boardgames.html?vc=Date.now() with cache:'no-store', read the version, compare numbers, show "Checking...", latest, new-version or "Can't check right now").
- Badge is 103x23px, a small tap target. Where: boardgames.html:20 `.mb-ver{...padding:4px 9px}`. Fix: padding 10px 14px or min-height:44px.

### Improve (polish or feel)
- Nothing links to this page: shelf.html and index.html go straight to chess.html and checkers.html. Either link it or retire it.
- Copy says "Play the computer or pass the phone", but Checkers has no pass-and-play option (see pub-checkers/review.md).

### Not a problem (checked and cleared, one line each)
- 0 errors on phone and iPad, no overflow, landscape fits.
- Fonts come from fonts/fonts.css (local), no Google Fonts.
- No storage use, no sound, no em dashes on this page.

### Version check
Badge taps to check: no (tap toasts "v1.2 loaded") / Checks on its own: none / Tells user how: none

### External hosts
None from boardgames.html (gc.zgo.at came from navigating to index.html).

<!-- pub-backgammon -->
## Backgammon break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found. The no-moves case passes the turn on its own (backgammon.html:265-267).

### Fix (real defect, not blocking)
- Rules describe a doubling cube and a triple-value backgammon, but the game has neither: no cube button, and only a gammon is detected. Where: backgammon.html:479-481 (Rules), :293 (end of game). Fix: remove those two Rules sections, or build the features.
- Em dashes in visible text: the opening message "Player 2 won the flip, opening roll" (:205), "doubles!" (:262), "no moves" (:265), the Rules, and the page title (:6). Shared defect, see summary.
- Home link is 69x30px. Fix: min-height:44px on #bar a.
- No version badge (Mot's rule).

### Improve (polish or feel)
- Dice are drawn very small in the middle of the board on phone (phone-1-load.png); make them bigger.

### Not a problem (checked and cleared, one line each)
- Storage blocked: 0 errors, Store and TVMODE reads guarded (:179-181).
- Board fits on phone and iPad, no overflow.
- Sound only on Roll and moves.

### Version check
no badge

### External hosts
None from backgammon.html (gc.zgo.at came from navigating to index.html).

<!-- pub-blackjack -->
## Blackjack break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- A blackjack hand can be paid twice. When either side is dealt blackjack, the code waits 500ms before settling but leaves phase="player", so Hit and Stand are still live; tapping Stand in that window runs the dealer and settles a second time (chips and hand count added twice). Where: blackjack.html:198. Fix: set phase="dealer" (or busy=true) before the setTimeout.
- Cash out works mid-hand. The button is enabled whenever a hand has been played, so cashing out after a bet is placed records the run without that bet, and the pending settle then puts the table back into betting under the results sheet. Where: blackjack.html:175. Fix: enable Cash out only when phase==="bet".
- Em dashes in visible text: "Push [em dash] bet returned." and the rules ("11 or 1 [em dash] whichever helps", "a dealer 6 [em dash] a classic double", "natural blackjack [em dash] it pays 3:2"). Where: blackjack.html:231, 272, 275, 277. Shared with the other cardintro games.
- Session records have no memory fallback with storage blocked. Where: blackjack.html:104-105. Shared shim.
- Home pill is 78x31. Where: blackjack.html:13. Shared.

### Improve (polish or feel)
- No split or insurance; fine, but the rules could say so.
- Deck-box intro plays on every open (cardintro.js:10).
- No version badge.

### Not a problem (checked and cleared, one line each)
- No overflow, crashes, console errors or missing files.
- Soft ace math, 3:2 payout and dealer stands on 17 read correctly.
- Shoe rebuilds when under 15 cards.
- Sound is opt-in and unlocks on tap.

### Version check
no badge

### External hosts
- None from the game. gc.zgo.at appeared only after the tester tapped Home into index.html.

<!-- pub-checkers -->
## Checkers break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Turn badge and message read "You's turn" and "You's move". Where: checkers.html:177 and :180 add "'s" to the seat name "You" from the shim (:51). Fix: use "Your turn" / "Your move" when the name is You.
- The game is always against the computer at Medium. There is no pass-and-play and no level choice, but the Rules (:339 "Easy blunders generously, Medium..., Hard...") and boardgames.html ("or pass the phone") promise both. Where: shim matchStart at :51 always returns You vs Computer at 'medium'. Fix: use the newer shim with the "Who is playing?" picker (as in mancala.html) and add a level choice, or cut the Rules text to match.
- Em dashes in the Rules text (7, e.g. Goal, Jumping, Kings). Shared defect, see summary.
- Home link is 74x30px. Where: checkers.html:14. Fix: min-height:44px.
- No version badge (Mot's rule).

### Improve (polish or feel)
- Home always goes to index.html (or parent back in the iframe), not back to the shelf, unlike the other shelf games that use history.back.

### Not a problem (checked and cleared, one line each)
- Storage-blocked run: 0 errors; Store and TVMODE reads are wrapped with an in-memory fallback (:98-100).
- Board fits on phone, iPad and landscape; no overflow.
- Computer moves make sound only after the player has moved.

### Version check
no badge

### External hosts
None from checkers.html (gc.zgo.at came from navigating to index.html).

<!-- pub-chess -->
## Chess break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- With storage blocked (private mode, blocked site data) the game never starts: no board, and New game, vs Computer, Coach and Theme do nothing. The 12 uncaught errors in the no-storage run (and the 12 logged under Board Games, which were this page after tapping Chess) are all this one crash. Screenshot no-storage-1-load.png shows the empty page.
  Where: chess.html:421 `let themeB=localStorage.getItem(...)` runs bare at the top of the main script, so the throw stops everything after it (buildBoard, the button listeners, newGame at :792). Same unguarded calls at :422, :429, :434, :435, :439, :731, :737, :743.
  Fix: add `const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};` above :421 and route those nine calls through it (same pattern as lsGet/lsSet in cardintro.js:14-15).

### Fix (real defect, not blocking)
- Opening message reads "You has White, your move." Where: chess.html:770 uses the shim name "You" (chess.html:132). Fix: say "You have White" when the name is You, or name the seat "White".
- In two-player mode (vs Computer: Off, the default) Black is still labelled "Computer" in the turn badge and win screen. Where: chess.html:132 always hands back a seat named Computer; :766 copies it. Fix: name Black "Black" (or "Player 2") when botLevel is 0.
- Em dashes in visible text: opening message, coach lines, level picker text and every Rules section (26 in the file, e.g. :112, :115, :698, :770, :774-786). Shared with the other games, see summary. Fix: swap for commas, periods or colons.
- Home link is 78x31px, under the 44px minimum. Where: chess.html:9 `#bar a{...padding:6px 12px}`. Fix: padding 11px 14px or min-height:44px.
- No version badge (Mot's rule). Fix: add the shared mb-ver badge with tap-to-check.

### Improve (polish or feel)
- Coach warning uses the native confirm() box (OK/Cancel); the code that relabels its buttons looks for #gnConf, which does not exist. Where: chess.html:623-627, shim :136. Fix: drop the dead relabel or build a small in-page dialog.
- Home goes to index.html rather than back to the shelf when chess was opened from shelf.html outside the home iframe (other games use history.back on same-origin referrer). Where: chess.html:160-163.
- Rules overlay only has a Close button at the very bottom; add one at the top.

### Not a problem (checked and cleared, one line each)
- Phone, iPad and landscape runs: 0 errors, no horizontal overflow, board fits.
- No sound on load; sounds only follow taps or the computer's reply.
- No external hosts from this page (gc.zgo.at in the report came from navigating to index.html).
- chess-engine.js and sfx.js load fine; sfx.js storage is already guarded.

### Version check
no badge

### External hosts
None from chess.html itself.

<!-- pub-chinese -->
## Chinese Checkers break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Em dashes in visible text ("Player 1 starts, tap a marble", Rules). Shared defect, see summary.
- Home link is 69x30px. Fix: min-height:44px on #bar a.
- No version badge (Mot's rule).

### Improve (polish or feel)
- On a phone the holes are about 25px apart, and the tap radius is 4 to 4.5 percent of the board (chinese.html:274-276), roughly 34px across. Raising it to about 6 percent would make small fingers miss less.

### Not a problem (checked and cleared, one line each)
- Storage blocked: 0 errors, Store and TVMODE guarded (:183-185).
- Board fits on phone and iPad, no overflow.
- No sound on load.

### Version check
no badge

### External hosts
None from chinese.html (gc.zgo.at came from navigating to index.html).

<!-- pub-codebreaker -->
## Code Breaker break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- Every Play solo game throws on every tap, and the game never ends properly. Cracking the code or using all 10 guesses shows a one-line message, then the board just freezes: no result screen, no confetti, no Play again. The player has to find New game. This is all 20 (phone) and 48 (iPad) uncaught errors; the storage-blocked run picked Pass and play, so it logged none.
  Where: codebreaker.html:214 sets `P={A:...}` with no B in solo, then render() reads `P.B.name` at :255 (and :254 once a record exists). render() is called after every tap, and endRound() calls render() at :287 before it schedules finishGame(), so the throw cancels the ending.
  Fix: in render(), when solo, show just the solo line (as shutbox.html:236-238 already does), e.g. `if(solo){score.textContent=P.A.name+" vs the code";}else{...existing lines...}`.

### Fix (real defect, not blocking)
- Em dashes in visible text (curtain text :225, :229, messages :284, :295, Rules :320-326). Shared defect, see summary.
- Home link is 72x31px. Where: codebreaker.html:13 `#bar a{...padding:6px 12px}`. Fix: min-height:44px.
- No version badge (Mot's rule).

### Improve (polish or feel)
- In solo, when the code holds, the secret code is never revealed. Show it on the result screen.
- Palette pegs are 38px and slots 40px (:28, :34). 44px would be easier for kids.

### Not a problem (checked and cleared, one line each)
- Pass and play works with storage blocked: 0 errors, the shim's storage calls are in try/catch.
- No overflow on phone, iPad or landscape; the mode picker fits in landscape.
- No sound on load.

### Version check
no badge

### External hosts
None from codebreaker.html (gc.zgo.at came from navigating to index.html).

<!-- pub-dominoes -->
## Dominoes break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Em dashes in visible text ("Player 1 won the flip, opens with any bone", Rules). Shared defect, see summary.
- Home link is 69x30px. Fix: min-height:44px on #bar a.
- No version badge (Mot's rule).

### Improve (polish or feel)
- The "Rules: Draw" toggle chip is small next to the other buttons; make it the same size as New game.

### Not a problem (checked and cleared, one line each)
- Storage blocked: 0 errors, records guarded (:192-193).
- Hands and play area fit on phone and iPad, no overflow. The phone-2 and landscape shots show the home page because the tester tapped Shelf; not a game fault.
- No sound on load.

### Version check
no badge

### External hosts
None from dominoes.html (gc.zgo.at came from navigating to index.html).

<!-- pub-dots -->
## Dots and Boxes break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Em dashes in visible text ("Player 1, your line", "won the flip, tap between two dots", Rules). Shared defect, see summary.
- Home link is 72x31px. Fix: min-height:44px on #bar a.
- No version badge (Mot's rule).

### Improve (polish or feel)
- The score shows twice, at the top and in the footer (ipad-2-after.png). Keep one.
- On iPad the board uses well under half the screen; let it grow.

### Not a problem (checked and cleared, one line each)
- Storage blocked: 0 errors; only the guarded shim helpers touch storage.
- Taps snap to the nearest line (dots.html:224-230), so small lines are still easy to hit.
- If bot.js fails to load the game says so (:324).

### Version check
no badge

### External hosts
None from dots.html (gc.zgo.at came from navigating to index.html).

<!-- pub-euchre -->
## Euchre break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- Double tap when you play the last card of a trick plays two cards, same as hearts and spades. Where: euchre.html:192 (turn not advanced while the trick waits 750ms) and onCard at euchre.html:282. Fix: in onCard return when trick.length>=need.

### Fix (real defect, not blocking)
- Wrong card named when you are dealer and pick up: "You picked up the 0♠" (it passes the suit number into rankStr). Where: euchre.html:131. Fix: rankStr(upcard.r).
- In landscape the trick cards cover the seat labels, so you lose "(called)" and the trick counts (phone-3-landscape shows "N...0✓" and "C...d)"). Fix: keep trick cards clear of the seat labels.
- Sound probably never plays: the first bot bid beeps 700ms after load, before any tap, creating a suspended AudioContext that is never resumed. Where: euchre.html:60 and passBid. Fix: AC.resume() in beep(). Shared with rummy, tonk, poker, holdem.
- Rules sheet cannot scroll (.ov). Where: euchre.html:37. Shared.
- Home and Rules pills are 74x30 and 61x30. Where: euchre.html:13. Shared.

### Improve (polish or feel)
- iPad table is mostly empty: opponents are text only (ipad-2 from the hub run). Small card-back fans would help.
- No sound toggle, no version badge.

### Not a problem (checked and cleared, one line each)
- No overflow, crashes, console errors or missing files.
- No storage used; storage-blocked run identical.
- No em dashes.
- Stick-the-dealer, bowers, going alone and sit-out turn order read correctly.

### Version check
no badge

### External hosts
- None from the game. gc.zgo.at appeared only after the tester tapped Home into index.html.

<!-- pub-gin -->
## Gin Rummy break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Em dashes in visible text: "Your turn [em dash] draw a card." and the rules ("deadwood” [em dash] face cards", "Gin [em dash] a 25-point bonus"), plus "Hand done [em dash] 12 : 30". Where: gin.html:201, 309, 313, 336, 365, 367. Fix: swap for a period, comma or colon. Same rule broken in gofish, oldmaid, war, solitaire, blackjack.
- New game during the bot's turn gives the bot an extra move. "New game" is always shown, and the pending setTimeout(botTurn) still fires on the new hand; botTurn never checks turn==="B", so the bot draws and discards on your turn (or twice in a row if it goes first). Where: gin.html:266 (button) and gin.html:288 (botTurn). Fix: keep a hand counter and have botTurn return if it changed, or return when turn!=="B".
- Match history is lost with storage blocked. recordGame/readGames are wrapped in try/catch but have no in-memory fallback. Where: gin.html:96-97. Fix: keep a mem object and read/write it when localStorage throws. Same shim in gofish, oldmaid, war, solitaire, blackjack.
- Home pill is 78x31. Where: gin.html:13. Fix: 44px tall. Same in the other cardintro games.

### Improve (polish or feel)
- The deck-box intro (cardintro.js) plays on every open, about 4.5 seconds (PLAY_MODE "always"). The phone-1 screenshot is the intro, not the game. Fix: set PLAY_MODE to "daily" in cardintro.js:10; it already has guarded storage for that.
- Knock does not let the other side lay off before counting; fine as a house rule, but the rules could say so.
- No version badge.

### Not a problem (checked and cleared, one line each)
- No overflow on phone, iPad or landscape; fit check clean.
- No crashes, console errors or missing files.
- Rules overlay scrolls and closes in landscape.
- Sound is off until the player turns it on, mute is stored safely (sfx.js try/catch), and the context unlocks on tap.
- window.confirm in the shim (gin.html:98) is never called.

### Version check
no badge

### External hosts
- None from the game. gc.zgo.at appeared only after the tester tapped Home into index.html.

<!-- pub-gofish -->
## Go Fish break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- There is no computer player. A solo player is told "Pass to Computer" and then has to play the Computer's hand themselves, face up (ipad-2 and no-storage-2 show the curtain; no-storage-2 shows "Computer" as the current player). The hub card promises "The bot remembers what you ask for." Cause: newGame calls GN.matchStart without opts, so the shim's bot is null, and gofish.html has no bot code at all. Where: gofish.html:184 (matchStart call) and gofish.html:83 (shim). Fix: add a simple bot turn (ask for a rank it holds, prefer ranks the player asked for, as the hub promises), or rename the second seat to "Player 2" and change the hub copy at cards.html:75 to pass-and-play.

### Fix (real defect, not blocking)
- Em dashes in visible text: "Computer [em dash] 7 cards", "Go Fish [em dash] You draws a card.", "Books so far [em dash] ...", the curtain and all rules sections. Where: gofish.html:162, 191-192, 200, 206, 209, 213, 222, 232-233, 247, 257-263. Fix: use a colon or period. Shared with the other cardintro games.
- Grammar: "Go Fish [em dash] You draws a card." Where: gofish.html:209. Fix: use "draw" when the name is "You".
- Match history has no memory fallback with storage blocked. Where: gofish.html:85-86. Shared shim.
- Home pill is 78x31. Where: gofish.html:9. Shared.

### Improve (polish or feel)
- Deck-box intro plays on every open (cardintro.js:10 PLAY_MODE "always").
- No version badge.

### Not a problem (checked and cleared, one line each)
- No overflow, crashes, console errors or missing files.
- Books, empty-hand refill and end-of-game logic read correctly.
- Sound is opt-in and unlocks on tap.

### Version check
no badge

### External hosts
- None from the game. gc.zgo.at appeared only after the tester tapped Home into index.html.

<!-- pub-hearts -->
## Hearts break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- A double tap on your card when you play last in a trick plays two cards. After the 4th card, turn stays on you for 700ms while the trick waits to resolve, and your hand is still tappable, so a second tap pushes a 5th card into the trick. The trick resolves with 5 cards, the bots get scheduled again, and your hand runs out a trick early, ending the hand with wrong points. Where: hearts.html:150 (no turn change or lock when trick.length===4) and onCard. Fix: in onCard return when trick.length>=4 (or set a busy flag until resolveTrick runs). Same defect in spades.html:132 and euchre.html:192.

### Fix (real defect, not blocking)
- Rules sheet cannot scroll (.ov has no overflow), so on short landscape phones "Got it" can fall off screen. Where: hearts.html:38. Fix: overflow-y:auto and flex-start. Shared with the rummy family.
- Home and Rules pills are 74x30 and 61x30. Where: hearts.html:13. Fix: 44px tall. Shared.

### Improve (polish or feel)
- Landscape not really checked: phone-3-landscape shows the site home screen because the tester had tapped Home. Seat labels in the spades/euchre landscape shots are covered by trick cards; the same trick layout is used here.
- Opponents are only text ("West · 13"); small card-back fans would read better on iPad, where the table is mostly empty.
- No sound toggle, no version badge.

### Not a problem (checked and cleared, one line each)
- No overflow, crashes, console errors or missing files.
- No storage used; storage-blocked run identical.
- No em dashes.
- Sound starts only after your first tap (first hand is a pass hand), so the audio context unlocks.
- 2 of clubs lead, follow suit, hearts-broken and shoot-the-moon logic read correctly.

### Version check
no badge

### External hosts
- None from the game. gc.zgo.at appeared only after the tester tapped Home into index.html.

<!-- pub-holdem -->
## Texas Hold'em break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape
Note: the test did not finish for this page. Only phone-1-load.png exists; no report.json, stdout is empty. iPad, storage-blocked and landscape runs are missing. Findings below are from source and that one screenshot. Fit check: site.txt reports 0 problems across 55 pages.

### Breaks (a real person gets stuck or loses something)
- None found in source.

### Fix (real defect, not blocking)
- "Your best" hand is wrong on the flop and turn, and the bot plays on the same wrong reading. best7 always removes two cards, so with 5 cards it scores 3-card hands and with 6 cards 4-card hands. eval5 then calls any 3 suited cards a "Flush" and misses pairs (patterns like "21" match nothing). Only the river is right. Where: holdem.html:81 (best7), used at holdem.html:119 and holdem.html:159. Fix: if cards.length===5 return eval5(cards); if 6, try each 5-card subset by removing one card; if 7, remove two.
- "Bot · in 0" while both players have already posted 10. Where: holdem.html:113 with deal() at holdem.html:32 not adding blinds to youChipsIn/botChipsIn. Fix: add the 10 to both chipsIn counters or label it "this street".
- Sound probably never plays: deal() beeps at load before any tap; AudioContext never resumed. Where: holdem.html:72 and holdem.html:34. Fix: AC.resume() in beep(). Shared.
- Rules sheet cannot scroll (.ov). Where: holdem.html:37. Shared.
- Home and Rules pills are about 74x30 and 61x30. Where: holdem.html:13. Shared.

### Improve (polish or feel)
- An all-in bot with 0 chips folds when you bet (callOK && botChips>0). Let it check through instead.
- Re-run the break test for this page once the machine is free.

### Not a problem (checked and cleared, one line each)
- Load screenshot is clean: cards, pot, Check/Bet buttons all visible.
- No storage used.
- No em dashes in source.

### Version check
no badge

### External hosts
- None in source.

<!-- pub-mancala -->
## Mancala break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Em dashes in visible text (opening message "sows first (Kalah rules), tap one of your pits", Rules). Shared defect, see summary.
- Home link is 69x30px. Fix: min-height:44px on #bar a.
- No version badge (Mot's rule).

### Improve (polish or feel)
- Rules say "your store (the big bowl on your right)" (mancala.html:367), but the board is vertical with the stores at top and bottom. Say "the big bowl at your end".

### Not a problem (checked and cleared, one line each)
- Storage blocked: 0 errors, mode and records guarded (:177-178, :215-216).
- If bot.js fails to load the game says so instead of hanging (:293).
- Board fits on phone and iPad; mode picker readable.

### Version check
no badge

### External hosts
None from mancala.html (gc.zgo.at came from navigating to index.html).

<!-- pub-oldmaid -->
## Old Maid break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Em dashes in visible text: "Your turn [em dash] draw a card from Rival.", "Rival drew 9♣ [em dash] made a pair!", end text and rules. Where: oldmaid.html:160, 208, 237, 249, 252. Fix: use a period or comma. Shared with the other cardintro games.
- Header says "You’s turn" (no-storage-2). Where: oldmaid.html:194. Fix: show "Your turn" when it is the player.
- Match history has no memory fallback with storage blocked. Where: oldmaid.html:87-88. Shared shim.
- Home pill is 78x31. Where: oldmaid.html:13. Shared.

### Improve (polish or feel)
- New game while the bot is about to draw can let the bot draw twice on a new deal where it goes first (old timer plus new one both pass the phase/turn check in botTurn). Low odds; a game counter checked in botTurn fixes it.
- Deck-box intro plays on every open (cardintro.js:10).
- Landscape not really checked: phone-3-landscape shows the site home screen because the tester had tapped Home.
- No version badge.

### Not a problem (checked and cleared, one line each)
- No overflow, crashes, console errors or missing files.
- Real bot plays the Rival seat; game ends when one card is left.
- Sound is opt-in and unlocks on tap.

### Version check
no badge

### External hosts
- None from the game. gc.zgo.at appeared only after the tester tapped Home into index.html.

<!-- pub-poker -->
## Poker break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- When the bot acts first and checks, the hand goes straight to showdown; you never get your check-or-bet turn. Where: poker.html:262 (botBet check branch calls showdown) with phase set at poker.html:213. Fix: if the bot checks first, set phase="bet-you" and let you act; only show down after both have checked or a bet is called.
- Sound probably never plays: deal() beeps at load before any tap and the AudioContext is never resumed. Where: poker.html:89 and deal() at poker.html:299. Fix: AC.resume() in beep(). Shared.
- Rules sheet cannot scroll (.ov). Where: poker.html:43. Shared with the rummy family.
- Home and Rules pills are 74x30 and 61x30. Where: poker.html:14. Shared.

### Improve (polish or feel)
- Landscape not really checked: phone-3-landscape shows the site home screen because the tester had tapped Home.
- matchEnd() is an empty function; harmless today because award() handles the end, but delete it or wire it.
- No sound toggle, no version badge.

### Not a problem (checked and cleared, one line each)
- No overflow, crashes, console errors or missing files.
- No storage used; storage-blocked run identical.
- No em dashes.
- Hand evaluator handles the A-2-3-4-5 wheel and tie breaks.
- Draw limited to 3 with a toast; buttons re-render so double taps do nothing.

### Version check
no badge

### External hosts
- None from the game. gc.zgo.at appeared only after the tester tapped Home into index.html.

<!-- pub-rummy -->
## Rummy break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- Going out the normal way does not end the round. The rules say "Go out by melding every card and discarding your last one", but discarding your last card just passes the turn and leaves you with an empty hand; the round drags on until the stock runs out. The bot has the same hole. Where: rummy.html:270-274 (playerDiscard calls endTurn with no empty-hand check) and rummy.html:324-325 (bot discard). Fix: after the discard, if hands[0].length===0 call goOut(YOU) (and goOut(BOT) for the bot) before passing the turn. Same defect in tonk.html.

### Fix (real defect, not blocking)
- Bot card row runs off the screen at load on phones (the 34px overflow). The row is a non-wrapping centered flex line: a "Bot: 10 cards" label plus 10 card backs (34px each) is wider than a 360px phone, so the label is pushed off the left edge (phone-1 shows only card backs, no label) and cards touch the right edge. It clears once the bot has fewer cards. Where: rummy.html:19 (#oppRow) and rummy.html:199-201. Fix: add flex-wrap:wrap or overlap the backs (margin-left:-18px on .card.mini.back after the first), and let the label sit on its own line.
- Rules sheet cannot scroll. .ov is a fixed, centered flex box with no overflow, so on a short landscape phone or a 320px phone the title and "Got it" can fall off screen with no other way to close. Where: rummy.html:52. Fix: add overflow-y:auto and justify-content:flex-start (or safe center), and let a tap on the dark backdrop close it. Same CSS in tonk, hearts, spades, euchre, poker, holdem.
- Sound probably never plays. The AudioContext is created by beep("deal") at page load, before any tap, so browsers start it suspended, and the code never calls resume(). Where: rummy.html:103 and the deal() call at rummy.html:367. Fix: in beep(), if(AC.state==="suspended")AC.resume(); and skip the load-time deal beep. Same in tonk, poker, holdem, euchre.
- Home and Rules pills are small (74x30 and 61x30). Where: rummy.html:15. Fix: padding 11px 14px for a 44px tall target. Same in tonk, hearts, spades, euchre, poker, holdem.

### Improve (polish or feel)
- Fast taps select text on the rules sheet (no-storage-2 shows the whole card highlighted blue). Fix: user-select:none on body or .ov.
- No sound toggle, unlike the gin-family games.
- Bot beeps "meld" every turn it keeps cards, even when it melded nothing. Where: rummy.html:315.
- No version badge.

### Not a problem (checked and cleared, one line each)
- No crashes, console errors or missing files in any run.
- Uses no storage, so the storage-blocked run plays the same.
- No em dashes; landscape fits.
- Stock running out ends the round by count, no soft lock.

### Version check
no badge

### External hosts
- None from the game. gc.zgo.at appeared only after the tester tapped Home into index.html.

<!-- pub-shutbox -->
## Shut the Box break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- In solo the header reads "You's round". Where: shutbox.html:226 adds "'s round" to the solo name "You". Fix: "Your round" when solo.
- In phone landscape the second footer row (score, Rules, Sound) is below the bottom edge and cannot be scrolled to, because body has overflow:hidden (shutbox.html:10). See phone-3-landscape.png. New game and Roll are still visible. Fix: let the page scroll in landscape (overflow-y:auto), or put the footer in one row when the screen is short.
- Rules "One die" says "the button appears" (:322), but there is no button: one die is rolled automatically once 7, 8 and 9 are down (:262). Fix the text.
- Em dashes in visible text ("Rolled 8, tap tiles", "Lowest leftover wins, go for zero.", Rules). Shared defect, see summary.
- Home link is 72x31px. Fix: min-height:44px on #bar a.
- No version badge (Mot's rule).

### Improve (polish or feel)
- Roll plays the dice sound before checking whether a roll is allowed (:259).

### Not a problem (checked and cleared, one line each)
- Solo mode handles the missing second player correctly (:236-238), unlike Code Breaker.
- Storage blocked: 0 errors.
- Tiles are big and easy to tap on phone.

### Version check
no badge

### External hosts
None from shutbox.html (gc.zgo.at came from navigating to index.html).

<!-- pub-snakes -->
## Snakes & Ladders break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Rules say "Roll too many and you don't move at all this turn" (snakes.html:320), but the game bounces you back from 100 (:255-257, message "too far, bounce back!" at :266). Fix: change the Rules text to describe the bounce, or change the code to stay put.
- Em dashes in visible text ("Player 1, your roll.", "too far, bounce back", Rules). Shared defect, see summary.
- Home link is 72x31px. Fix: min-height:44px on #bar a.
- No version badge (Mot's rule).

### Improve (polish or feel)
- On iPad the die sits in the far top-right corner, away from the board, and touches the screen edge (ipad-2-after.png). Where: #dieHost at :37 is placed against boardWrap's right edge, not the board's. Put it next to the board or above the Roll button.
- Roll plays the dice sound before checking whether a roll is allowed (:261), so mashing Roll during a move rattles each time.

### Not a problem (checked and cleared, one line each)
- Storage blocked: 0 errors.
- Six-rolls-again and the computer's turn both work (:279-282).
- Board fits on phone and iPad.

### Version check
no badge

### External hosts
None from snakes.html (gc.zgo.at came from navigating to index.html).

<!-- pub-solitaire -->
## Solitaire break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Em dashes in the rules ("alternating colours [em dash] a red six", "double-tap it [em dash] it flies") and in the stats fallback value. Where: solitaire.html:319, 322, 326-327. Fix: use a period or comma, and "none" for empty stats. Shared with the other cardintro games.
- Win records have no memory fallback with storage blocked. Where: solitaire.html:91-92. Shared shim.
- Home pill is 78x31. Where: solitaire.html:13. Shared.

### Improve (polish or feel)
- No undo and no "no more moves" hint; a stuck deal just sits there until New deal.
- The timer starts while the deck-box intro is still playing, so the first 4 to 5 seconds count against you. Start GS.start after the intro finishes or on the first move.
- Deck-box intro plays on every open (cardintro.js:10).
- No version badge.

### Not a problem (checked and cleared, one line each)
- No overflow, crashes, console errors or missing files.
- Rules overlay scrolls and closes in landscape and on iPad.
- Stock recycle uses a bounded while loop over the waste; no soft lock.
- Sound is opt-in and unlocks on tap.

### Version check
no badge

### External hosts
- None from the game. gc.zgo.at appeared only after the tester tapped Home into index.html.

<!-- pub-spades -->
## Spades break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- Double tap when you play the 4th card of a trick plays two cards (turn stays on you for 750ms before the trick resolves). The hand then ends a trick early with wrong scores. Where: spades.html:132 and onCard at spades.html:222. Fix: in onCard return when trick.length>=4. Same as hearts and euchre.

### Fix (real defect, not blocking)
- botPlay declares a local "var over" for its spade list, which hides the global over flag, so the "if(over)return" at the top of botPlay never fires. Where: spades.html:157 (shadows the check at spades.html:136). Fix: rename the local to "overs".
- In landscape the trick cards sit on top of the seat labels, hiding "North · 12 · 0/2" and the West/East bids (phone-3-landscape). Where: trick position map in render(). Fix: offset trick cards inward from the seat labels or move labels outside the trick area.
- Rules sheet cannot scroll (.ov). Where: spades.html:35. Shared with the rummy family.
- Home and Rules pills are 74x30 and 61x30. Where: spades.html:13. Shared.

### Improve (polish or feel)
- Fast taps select page text (landscape shot shows header text highlighted). Fix: user-select:none.
- No nil bid; bots bid by a simple estimate. Fine, but the rules could say so.
- No sound toggle, no version badge.

### Not a problem (checked and cleared, one line each)
- No overflow, crashes, console errors or missing files.
- No storage used; storage-blocked run identical.
- No em dashes.
- Bid plus/minus and Confirm are big enough (phone-1).
- Audio starts after the Confirm tap, so it unlocks.

### Version check
no badge

### External hosts
- None from the game. gc.zgo.at appeared only after the tester tapped Home into index.html.

<!-- pub-tonk -->
## Tonk break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- Emptying your hand by discarding your last card does not win. The rules say "Empty your hand to win the round", but playerDiscard just passes the turn; you sit at zero cards until you Drop or the stock runs out. Bot has the same hole. Where: tonk.html:282-286 (playerDiscard then endTurn) and the bot discard near tonk.html:330. Fix: after the discard, if the hand is empty call goOut for that player. Same defect as rummy.html.
- Rules sheet is cut off in landscape: phone-3-landscape shows the title gone off the top and "Got it" half off the bottom, and the sheet cannot scroll. On a shorter phone the only close button is unreachable. Where: tonk.html:52 (.ov has no overflow). Fix: overflow-y:auto, justify-content:flex-start, and close on backdrop tap. Shared with rummy, hearts, spades, euchre, poker, holdem.

### Fix (real defect, not blocking)
- Sound probably never plays: AudioContext is created by the deal beep at load, before any tap, and never resumed. Where: tonk.html:104 and deal() at tonk.html:405. Fix: call AC.resume() inside beep() when suspended. Shared with rummy, poker, holdem, euchre.
- Home and Rules pills are 74x30 and 61x30. Where: tonk.html:15. Fix: 44px tall padding. Shared.

### Improve (polish or feel)
- Tie on a count goes to you (y<=b) every time. Fine as a house rule, but say so in the rules.
- Fast taps select text in overlays; add user-select:none.
- No sound toggle, no version badge.

### Not a problem (checked and cleared, one line each)
- No overflow on phone, iPad or landscape table; fit check clean.
- No crashes, console errors or missing files.
- No storage used; storage-blocked run identical.
- No em dashes.
- Bot row is only 5 cards, so the rummy overflow does not happen here.
- Instant Tonk and double Tonk redeal paths end cleanly.

### Version check
no badge

### External hosts
- None from the game. gc.zgo.at appeared only after the tester tapped Home into index.html.

<!-- pub-uttt -->
## Ultimate Tic-Tac-Toe break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found. The forced-board highlight matched the last move in every screenshot.

### Fix (real defect, not blocking)
- Em dashes in visible text ("Player 2, board 6 awaits.", "won the flip, play anywhere", Rules). Shared defect, see summary.
- Home link is 72x31px. Fix: min-height:44px on #bar a.
- No version badge (Mot's rule).

### Improve (polish or feel)
- "Board 6 awaits" uses numbers that appear nowhere on the board. The green outline already shows the board; say "the outlined board".

### Not a problem (checked and cleared, one line each)
- Storage blocked: 0 errors.
- Board fits on phone and iPad, no overflow; cells about 30px on phone, acceptable for a 9x9 grid.
- No sound on load.

### Version check
no badge

### External hosts
None from uttt.html (gc.zgo.at came from navigating to index.html).

<!-- pub-war -->
## War break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Em dashes in visible text: "You won the flip [em dash] tap Battle!...", "WAR! ... [em dash] three down", "[em dash] won the war!" and every rules section. Where: war.html:150, 175, 184, 207-212. Fix: use a period or colon. Shared with the other cardintro games.
- The win/loss score line in the footer never moves with storage blocked: it is rebuilt from GN.readGames, which returns [] when storage throws, and recordGame has no memory fallback. Where: war.html:97-98 and refresh() at war.html:156. Fix: in-memory fallback in the shim. Shared shim.
- End text claims "All 52 cards in N rounds" even when the game stopped at the 200-round cap with both players still holding cards. Where: war.html:186 and war.html:196. Fix: if rounds>=MAXR say "Round limit reached. X leads 30 to 22."
- Rules say you lose if you cannot fund a war, but the code just burns what you have and fights on. Where: war.html:177 (burn) vs war.html:211 (rule). Fix: change the rule text or end the game there.
- Home pill is 78x31. Where: war.html:13. Shared.

### Improve (polish or feel)
- New game during a war animation: the pending fight() timers keep running on the fresh decks and push old table cards into them. Ignore New game while busy.
- Deck-box intro plays on every open (cardintro.js:10).
- No version badge.

### Not a problem (checked and cleared, one line each)
- No overflow, crashes, console errors or missing files.
- Battle button ignores taps while a round is resolving (busy flag).
- Sound is opt-in and unlocks on tap.

### Version check
no badge

### External hosts
- None from the game. gc.zgo.at appeared only after the tester tapped Home into index.html.

<!-- gs-index -->
## Game Shelf (family shelf, index.html) break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

Test run note: the random-tap run froze the test browser three times. The only evidence is phone-1-load.png (the "Who owns this device?" first-launch screen, which draws fine). There is no report.json, so iPad, storage-blocked and landscape are untested. Everything below is from source.

Freeze verdict: inconclusive, most likely a test artifact. I found nothing in index.html or gamenight.js that can lock the page:
- No unbounded loops. The only while loop (gamenight.js:409) is a digit sum that always ends.
- Per-frame work: the gamepad poll uses requestAnimationFrame only after a controller connects (gamenight.js:1589-1600). The one CSS infinite animation is a small LED pulse on the single "last played" box (index.html:374-376), and it is off under reduced motion.
- Filters: six small drop-shadow or blur(2px) rules on box art (index.html:78, 107, 138, 246, 292, 311). No backdrop-filter. About 56 inline SVGs. That is heavy on a GPU-less machine but not a lock.
- Dialogs (sync prompt, confirm, alert at :871-873) are auto-accepted by the runner.
Likely cause: almost every tap target on this page is a link into another game (about 70, including rpg/ with three.js plus cannon-es, hauntinc/ and marble-arcade). The runner's page.evaluate calls have no timeout and the time budget is only checked between taps (break.py:170-200), so one heavy child game can hang the run. First load also starts a 12.9 MB service worker precache (below). Re-run with in-app links blocked to test the shelf alone.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Tapping the badge does not check for updates. A single tap does nothing; a double tap opens the v59 "Share the Game Shelf" QR card. Where: index.html:1063-1067. Fix: single tap runs the 4c check (fetch index.html?vc=Date.now() with cache:'no-store', read the live badge or a meta build tag, compare numbers, show Checking / latest / Update). Keep the QR on double tap or move it to its own button.
- Badge has a number but no date ("v79"). Where: index.html:403. Fix: "v79 · Nov 30" (real build date), bumped with every change.
- Badge is a tiny tap target, about 19px tall (11px text, 3px padding). Where: index.html:403. Fix: min-height:36px and more padding once it becomes the update button.
- The service worker answers a ?vc= check from cache when offline. The fetch handler strips the query and falls back to the cached copy, so a future version check would read the old badge and could say "up to date". Where: sw.js:47-56. Fix: at the top of the fetch handler, `if(u.searchParams.has('vc'))return;` so it always goes to the network and fails cleanly offline.
- The automatic update prompt only fires when sw.js itself changes. The file comment says CACHE is bumped only when the precache list changes, so an ordinary index.html edit never shows "Shelf updated". An installed copy left open keeps the old page until it is closed. Where: sw.js:5-6, index.html:863. Fix: bump CACHE with the badge on every deploy, or add the live ?vc= check on open and on focus.

### Improve (polish or feel)
- First visit precaches 150 files, about 12.9 MB, in the background (sw.js:10-33, 35). On a phone with no wifi that is a big silent download. Consider a smaller core list, with the rest cached as they are played (the network-first handler already does that).
- Offline, a missing script or image is answered with index.html (sw.js:55). That turns into a confusing parse error instead of a clean failure. Fall back to index.html only for navigations (req.mode==='navigate').
- The "Shelf updated" pill appears after the new worker has already taken over (skipWaiting plus clients.claim, sw.js:35, 44), so r.waiting is never set and the waiting branch at index.html:863 is dead code. The wording is fine; the dead branch can go.

### Not a problem (checked and cleared, one line each)
- controllerchange does not reload. It only shows the "Shelf updated" pill with a Refresh button (index.html:862-863). No mid-session reload without asking.
- Focus and visibilitychange call chk(), which only runs registration.update() (index.html:863). No reload.
- The other reloads are user-driven: sync passcode (:873) and confirmed Erase stats (:894).
- SW cache name gameshelf-v79 matches the badge, and activate deletes only old gameshelf-* caches (sw.js:9, 40).
- All 150 precache files exist, so install will not fail.
- Storage reads and writes in index.html are inside try/catch (:640, :886-893, :906). setOwner falls back to memory (gamenight.js:511).
- No em dashes found in index.html. No Google Fonts (fonts come from /fonts/ via sw.js:30-32).
- Nothing plays sound on load.
- No "Version check v1" block and no ?vc= fetch anywhere in the repo (grep). The Nov 13 reference implementation never landed here.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for this page.
- Home screen APPINFO has no card for this family shelf ("shelf.html" is the public shelf), so there is no status to match.

### Version check
Badge taps to check: no (single tap does nothing; double tap opens the share QR) / Checks on its own: SW registration.update() on focus and on return to the front, plus the browser's own check at load; it only notices sw.js changes / Tells user how: prompt with a Refresh button ("Shelf updated")

### External hosts
- www.gstatic.com (Firebase SDK) plus Google's Firebase servers, only after the user turns on Household sync or uses online rooms (gamenight.js:1288-1304). Off by default.
- motbuchanan.com/thekeep: a link only, contacted when tapped (index.html:595).
- motbuchanan.github.io/gameshelf: the QR and share text only, no request (index.html:1036).

<!-- gs-astromerge -->
## AstroMerge Realms break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. 0 crashes, 0 console errors, 0 overflow in all three runs.

### Fix (real defect, not blocking)
- Tutorial hint sits on top of the guide window. Reopening the guide with "?" while the "Tap Spawn Egg" hint is up puts the gold hint over the guide text; in phone landscape it covers the middle of the guide copy (phone-3-landscape.png). Where: astromerge.html:128-130 (#hint z-index 55, overlays are z-index 50 at :102). Fix: give #hint a z-index below 50, or hide it while any .overlay has .show.
- Badge shows no date. It reads "v0.6" only because the code keeps just the first word of CONFIG.version. Where: astromerge.html:2058 (and the stale "v0.1" placeholder at :179). Fix: show the full "v0.6 · Oct 25" (drop the "(leaf)" note) and put the real text in the HTML.
- Badge tap only toasts "AstroMerge Realms v0.6 · Oct 25 (leaf)". It does not check anything (4c fail, Fix). Where: astromerge.html:2059.

### Improve (polish or feel)
- Daily quests "View" button is 50x25px on phone. The whole quest bar also opens the list (:2004), so nobody is stuck, but the button itself should be 44px tall. Where: astromerge.html:58, :1981.
- The "Tap Spawn Egg" hint shows while the welcome guide covers the Spawn Egg button (phone-2-after.png). Show it only after the guide closes.

### Not a problem (checked and cleared, one line each)
- Storage: load and write are in try/catch with an in-memory copy (astromerge.html:385-406); the storage-blocked run played normally.
- Saves on hide and before unload (:2105-2106).
- Sound waits for a tap (Play button unlocks audio, :2069) and has a mute toggle.
- No em dashes, no Google Fonts, no external requests.
- iPad and phone portrait layouts fit; landscape has no horizontal scroll.
- Shelf sw.js (gameshelf-v79) precaches astromerge.html and deletes only old gameshelf-* caches (sw.js:39). Its cache name is a shelf-wide list counter, not this app's version.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for this page.

### Version check
Badge taps to check: no (tap toasts the version text) / Checks on its own: none / Tells user how: none

### External hosts
None. The app makes no network calls of its own.

<!-- gs-bloodstream -->
## Bloodstream break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. 0 crashes, 0 console errors, 0 overflow in all three runs.

### Fix (real defect, not blocking)
- "Tap a glowing organ to travel" coach pill is pushed off the right edge on phone (no-storage-2-after.png shows "Tap a glowing orga"). The bob animation replaces the pill's translateX(-50%) centering with translateY only, so the pill starts at the middle and runs off screen. Where: bloodstream.html:63 (@keyframes bob) used by .coach at :79. Fix: make the keyframes translate(-50%,0) and translate(-50%,-4px), or center .coach with left:0;right:0;margin:auto;width:max-content.
- Badge tap only toasts the version. Where: bloodstream.html:397. Fix: add the tap-to-check flow (4c a to d).

### Improve (polish or feel)
- "New journal card" toast lands on top of the Journal button for a moment (no-storage-2-after.png). Move toasts below the header or to the bottom.
- Body Report date shows as "2026-12-1". Zero-pad or show "Dec 1". Where: bloodstream.html:505.

### Not a problem (checked and cleared, one line each)
- Storage: load/save in try/catch with an in-memory fallback (bloodstream.html:184-185); the storage-blocked run played normally.
- Version agrees everywhere: meta build, badge text and VERSION const all read "v0.9 · Nov 12, 2026" (:7, :160, :179).
- Sound is silent until a tap and has a Sound on/off button (:373-388).
- No em dashes, no Google Fonts. Layout fits phone, iPad and landscape with no horizontal scroll.
- Loads gamenight.js, which registers the shared sw.js (gamenight.js:1313). Firebase only loads after the household Sync opt-in and every call is wrapped (gamenight.js:1294-1307, :1432-1452), so offline cannot crash it.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for this page.

### Version check
Badge taps to check: no (tap toasts "v0.9 · Nov 12, 2026") / Checks on its own: none (the shared SW update is not surfaced) / Tells user how: none

### External hosts
None by default. Only if this device has turned on household Sync (via gamenight.js): www.gstatic.com (Firebase SDK) and the Firebase/Google APIs it calls (firestore.googleapis.com, identitytoolkit.googleapis.com, securetoken.googleapis.com).

<!-- gs-botlab -->
## Bot Lab break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. 0 crashes, 0 console errors, 0 overflow in all three runs.

### Fix (real defect, not blocking)
- Badge tap only toasts "Bot Lab v18.3 · Oct 25". Where: botlab.html:1365. The version is also typed twice (:152 and :1365) with no VERSION const, so the two can drift. Fix: one VERSION const that writes the badge, plus the 4c tap-to-check flow.

### Improve (polish or feel)
- No save when the app is hidden or closed. The world saves every 5 seconds while running (:1210) and on edits, so up to 5 seconds of training is lost. Add save() on visibilitychange (hidden) and pagehide.
- With storage blocked, save() fails silently (:674-682). The game keeps running from memory, so this is fine for the session, but the 11-step guide reopens on every launch (:1627). Acceptable; noting it.
- Screenshots end on the welcome guide in every run because random taps rarely hit Next or Skip. The guide is clear and Skip is easy to reach.

### Not a problem (checked and cleared, one line each)
- Storage reads and writes are all in try/catch (:674-712, :1411, :1627).
- Guide fits phone portrait, iPad and phone landscape (phone-3-landscape.png).
- Confirm dialogs guard every wipe or reset action (:1344-1352, :1575).
- No em dashes, no Google Fonts, no external requests, no sound on its own.
- The standalone SW was removed (:1660); the shelf sw.js precaches botlab.html.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for this page.

### Version check
Badge taps to check: no (tap toasts the version text) / Checks on its own: none / Tells user how: none

### External hosts
None.

<!-- gs-coloringbook -->
## Coloring Book break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- One tap on "Shelf" throws away a coloring. The Shelf link stays in the header while coloring (ipad-2-after.png). It is a plain link with no unsaved-work check, and the page has no autosave, so a child's work is gone. The menu's "New from photos", "New from camera" and "Open gallery" also replace the page without asking. Where: coloringbook.html:153 (link), :1277 onward (menu items). Only the explicit Save to gallery keeps work (:1176). Fix: track a dirty flag on each stroke. If it is set, Shelf and the New/Open items ask "Save this first?" (or auto-save to the gallery). Also save a draft on pagehide.

### Fix (real defect, not blocking)
- Badge tap only toasts "v0.12 · Oct 25". Where: coloringbook.html:1227. Fix: add the 4c tap-to-check flow.

### Improve (polish or feel)
- Fast taps on the How it works sheet select its text in blue (no-storage-2-after.png). Add user-select:none to the overlay sheets.
- store.get only uses the memory copy when reading throws (:332). If storage reads work but writes fail (quota full), "seen help" flags never stick. Read mem first when it holds the key.

### Not a problem (checked and cleared, one line each)
- Storage blocked: flags fall back to memory (:332-333) and the gallery's IndexedDB failure returns empty lists instead of crashing (:1136-1166).
- Version const and badge agree: VERSION "v0.12 · Oct 25" writes the badge (:322, :1228).
- No em dashes, no Google Fonts, no external requests, no sound.
- Help sheet and toolbars fit phone portrait, landscape and iPad.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for this page.

### Version check
Badge taps to check: no (tap toasts the version text) / Checks on its own: none / Tells user how: none

### External hosts
None. Photos stay on the device (file input and canvas only).

<!-- gs-critter-garden -->
## Cozy Critter Garden break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. 0 crashes, 0 console errors, 0 overflow in all three runs.

### Fix (real defect, not blocking)
- The version badge is a tiny faint label (0.6em, 75% opacity) tucked in the top-right corner above the coin pill (phone-1-load.png). It is hard to read and too small to tap. Where: critter-garden.html:395-399, :619. Fix: make it a real button at least 32px tall at a readable size, out of the way of the coin pill.
- Badge tap only toasts "v0.8.2 · Oct 25". Where: critter-garden.html:1740. Fix: add the 4c tap-to-check flow.

### Improve (polish or feel)
- The merge toast ("seeds grew into a sprout! +28") sits over the bottom nav and hides My Garden and Match while it shows (no-storage-2-after.png, ipad-2-after.png). Taps still pass through (pointer-events:none, :383-393), but raise it above the nav (bottom: nav height plus 12px).

### Not a problem (checked and cleared, one line each)
- Storage: save and load in try/catch with a memory fallback (critter-garden.html:1053-1061); the storage-blocked run played to Task 2.
- Fonts come from the site's /fonts/fonts.css (:10), not Google.
- Registers the shared ./sw.js only on https (:1744-1748); the shelf sw.js precaches this page and deletes only old gameshelf-* caches.
- Name modal, board and My Garden fit phone, landscape and iPad.
- No em dashes; sound only after taps.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for this page.

### Version check
Badge taps to check: no (tap toasts the version text) / Checks on its own: none (registers the SW but ignores its update events) / Tells user how: none

### External hosts
None.

<!-- gs-daycare -->
## Creature Daycare break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- The launch version check can reload in the middle of play. On load the page fetches its own URL (cache no-store), and if the meta build text differs it calls location.replace (daycare.html:1320-1328). The fetch is async with no deadline, so on a slow connection the reload can land after the player has tapped Start Monday, and the in-progress day is lost. It also compares by string inequality, so it would "update" to an older build too. Fix: only reload if the answer arrives within about 2 seconds and the title screen is still showing; otherwise show "New version ready" with an Update button. Compare version numbers, not strings.
- Badge tap only toasts "Creature Daycare v0.5 · Nov 21 2026". Where: daycare.html:1266. Fix: point the existing fetch logic at a tap-to-check flow (Checking..., latest, Update button, Can't check).
- Badge is 96x17px with 10px text (tester flagged it). Where: daycare.html:118. Fix: at least 32px tall, 13px text.
- The Creature Maker (creature-guide.html, opened in the daycare's iframe) loads Google Fonts. This caused the "ERR_FAILED" console error each time Creature Maker opened. Where: creature-guide.html:15-17. Fix: use /fonts/fonts.css (Nunito is already in the site set; add Baloo 2 to /fonts or swap it).

### Improve (polish or feel)
- In the Creature Maker, the sticky "Add to guide" bar covers the bottom row of chips. Taps aimed at Smile or Wobbly hit Save instead and pop a native alert, "Give your creature at least a name first." (10 alerts in the phone run). Where: creature-guide.html:212 (.save-bar sticky), :1245 (alert). Fix: add bottom padding to the form equal to the bar height, and use an in-page message instead of alert().

### Not a problem (checked and cleared, one line each)
- Storage: store get/set fall back to memory (daycare.html:645-648); readGuide is wrapped (:727-735). The storage-blocked run played.
- With storage blocked, the version buster skips its reload because sessionStorage throws (:1325), so it never loops.
- Meta build, BUILD const and badge text agree: "v0.5 · Nov 21 2026" (:6, :643, :1330).
- Sign-in sheet and creature card fit phone, landscape and iPad. No em dashes.
- The no-storage run ended on the shelf index because the tester tapped "Shelf". That is expected.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for this page.

### Version check
Badge taps to check: no (tap toasts the version text) / Checks on its own: on load only (fetches own page, silent reload if the build text differs) / Tells user how: silent reload, no prompt

### External hosts
fonts.googleapis.com and fonts.gstatic.com (from creature-guide.html inside the Creature Maker). The daycare page itself contacts nothing outside.

<!-- gs-fiveletters -->
## Five Letters break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. 0 crashes, 0 console errors, 0 overflow in all three runs.

### Fix (real defect, not blocking)
- No version badge. A VERSION const "v1.2 · Oct 25" exists but nothing shows it (fiveletters.html:148, not referenced anywhere else). Fix: add a badge in #top that VERSION writes, with the 4c tap-to-check flow.
- Two copies have drifted. The motbuchanan.com copy (/home/claude/site/fiveletters.html:219, :518) is "v1.2.1 · Oct 24" with a badge. This shelf copy says v1.2 but carries a later date (Oct 25) and has no badge. Fix: pick one source of truth, give it one version number, and copy it to both repos.

### Improve (polish or feel)
- Tapping Today or Practice mid-game starts over with no warning: a Practice game in progress is discarded (:402-403, newGame at :254). Today is safe because it replays saved rows (:264-266). Ask first when a Practice game has guesses.

### Not a problem (checked and cleared, one line each)
- Storage: sGet/sSet fall back to memory (fiveletters.html:192-193); the storage-blocked run typed and played.
- Grid sizes itself to the space above the keyboard: phone, iPad and phone landscape all fit with keys fully visible (phone-3-landscape.png).
- Keys are large (about 40x55px on phone). No em dashes, no Google Fonts, no external requests, no sound.
- Shelf sw.js precaches fiveletters.html and words.js.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for this page.

### Version check
no badge (VERSION const exists but is not shown)

### External hosts
None.

<!-- gs-hauntinc -->
## Haunt Inc. break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

Run: 153 phone taps, 52 iPad, 38 storage blocked. Zero uncaught errors, zero console errors, no horizontal overflow, no slow taps.

### Breaks (a real person gets stuck or loses something)
- Phone landscape hides the tab bar and half the HAUNT button. The header and the bottom dock are both fixed-height inside a 100dvh box with overflow hidden. On a phone turned sideways (about 360px tall) they need more room than the screen has, so the room map gets no space, HAUNT is cut off and the Site / Staff / HQ / Wall tabs are off screen with no way to scroll to them (phone-3-landscape.png). Where: hauntinc/index.html:27 (#app height:100dvh; overflow:hidden), :150 (#dock), :170 (.tabs). Fix: add `@media (max-height:500px){#app{height:auto;min-height:100dvh;overflow:visible}}` so the page scrolls in landscape, or hide .pills, .promolabel and #banner at that height so the dock fits.

### Fix (real defect, not blocking)
- Badge shows no date. It reads "v4.10" only; the date lives in Settings ("v4.10 · Oct 25 2026", :270). Where: hauntinc/index.html:209. Fix: badge text "v4.10 · Oct 25".
- Badge tap only toasts "Haunt Inc. v4.10 · Oct 25 2026". The version is typed in three places with no const (:209, :270, :890). Where: hauntinc/index.html:890. Fix: one VERSION const that writes all three, plus the 4c tap-to-check flow.

- The room "Manage" button is a tiny tap target: the runner measured 172x25px on the phone. Where: hauntinc/index.html:182 (min-height:24px, padding 5px 2px). Fix: min-height:36px.

### Improve (polish or feel)
- The room panel's dark backdrop lets the room grid show through behind the upgrade list, so faint "Kitchen", "Parlor" and "Bedroom" labels sit under the text (ipad-2-after.png, no-storage-2-after.png). Where: hauntinc/index.html:185 (background rgba(10,7,14,.96)). Make it fully opaque.
- Backups rotate on every 3-second autosave (:441-443, :945). b1 to b3 end up only seconds apart, so they protect against a bad write but not against a bad play session. Rotate at most once an hour or once per launch.

### Not a problem (checked and cleared, one line each)
- Storage: every read and write is in try/catch (:406-444). With storage blocked it plays from memory, and the save guard never overwrites a healthier disk save (:424-435).
- The only reload is the user-confirmed Franchise action, which saves first (:532). Nothing reloads by itself.
- Audio starts only on pointerdown (:887) and has a sound toggle (:897).
- Phone portrait and iPad fit (phone-1/2, ipad-1/2 PNGs; overflowX 0). No em dashes, no Google Fonts.
- Storage-blocked run played normally: rooms, upgrade panel and "Not enough fear" toast all work (no-storage-2-after.png).
- "Restore from a code" uses prompt(). The runner accepted it with empty text and nothing broke.
- The "Shelf" button failures (/gameshelf/, chrome-error page) are a test machine artifact. gameshelf/index.html exists.
- Subfolder app with no sw.js of its own; the shelf sw.js precaches hauntinc/index.html and all its images.
- The vscan "reload / uptodate / cantcheck" hints are false positives: no version check text exists in the file.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for this page.

### Version check
Badge taps to check: no (tap toasts the version text) / Checks on its own: none / Tells user how: none

### External hosts
None.

<!-- gs-jigsaw -->
## Jigsaw break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

Run: 174 phone taps, 58 iPad, 41 storage blocked. Zero uncaught errors, zero console errors, no overflow in any size. The robot cannot feed a photo to "Choose a photo" or "Take a picture", so every run stayed on the start screen. Puzzle play itself is still checked from source only.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- The badge shows a number but no date. The page shows "v1.1" only, because the date half of VERSION is cut off. Where: jigsaw.html:171. Fix: show the whole VERSION string, for example `$("ver").textContent=VERSION;`.
- The version badge is a tiny tap target. The runner measured it at 37x26px on the phone. Where: jigsaw.html:22-23. Fix: add min-height:36px and more padding, the way marbles.html .tbtn does it.
- The badge has no tap-to-check. A tap only pops an alert, "Jigsaw v1.1 · Oct 25 / Pictures and puzzles stay on this device." The runner hit it on every run. Where: jigsaw.html:572. Fix: add a 4c check (the Nov 13 "Version check v1" block is not in the repo, so write it here): fetch jigsaw.html?vc=, cache:'no-store', compare the numbers, offer Update.
- The shelf copy and the site copy have split apart. The site's jigsaw.html is v1.2 · Oct 24, but this shelf copy is v1.1 · Oct 25: a lower number with a later date. Where: jigsaw.html:170 vs /home/claude/site/jigsaw.html:179. Fix: pick one source of truth and copy it over, or give the shelf copy its own number that is higher than every earlier one.

### Improve (polish or feel)
- If you pick "Draw it" and never draw, the chip shows a straight line but the puzzle cuts Classic pieces, because profileFor falls back to classic. Where: jigsaw.html:218-219 vs 510. Fix: fall back to PROFILES.simple in profileFor too, or disable Start until a shape is set.
- Fast taps on the badge stack native alerts: the 4x mash produced four alerts in a row, each one blocking the page until dismissed (report.json dialogs). Once the badge runs a real check, show the result in an in-page toast or card, not alert().
- Two buttons have almost the same name and do different things: "Save picture" keeps it in the app library, "Save the picture" downloads it. Rename one, for example "Keep in library" vs "Download".

### Not a problem (checked and cleared, one line each)
- Storage: photos go in IndexedDB, and every call has a .catch with a friendly message (jigsaw.html:176-199, 423, 432).
- No localStorage use, so there is nothing to guard.
- No sound at all.
- No em dashes in visible text.
- No Google Fonts. It uses system fonts.
- Rotating mid-puzzle rescales the pieces and keeps progress (jigsaw.html:581-607).
- Quit asks first when a puzzle is part done (jigsaw.html:546).
- Phone portrait, phone landscape and iPad all fit with big buttons (phone-1/2, phone-3-landscape, ipad-1/2 PNGs; overflowX 0).
- Storage blocked: the start screen and the empty Saved Pictures list still load (no-storage-1-load.png).
- The "Back to the Game Shelf" failures (/gameshelf/index.html, chrome-error page) are a test machine artifact. The link is index.html (jigsaw.html:97) and the file exists. The blank no-storage-2-after.png and its dead_screen flag are that error page, not the app.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for jigsaw.html.

### Version check
Badge taps to check: no (a tap shows an alert "Jigsaw v1.1 · Oct 25"). Checks on its own: none (the page never registers a service worker. The shelf sw.js gameshelf-v79 is network-first and only controls the page if another shelf page registered it). Tells user how: none.

### External hosts
None. Everything stays on the device.

<!-- gs-marble-arcade -->
## Marble Arcade break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None confirmed. There were 0 crashes, console errors, missing files or overflow in any run.

### Fix (real defect, not blocking)
- No version badge on screen. VERSION="v1.8 · Oct 25" is set but nothing reads it, and all three runs report versions: []. Where: marble-arcade.html:295 (the top bar at 140-144 has only Shelf, wordmark and coins). Fix: add a badge button in #top that shows VERSION and taps through to the shared version check.

### Improve (polish or feel)
- Fast tapping on the collection screen selects text: blue highlight over the marble names and Bench/Play buttons (no-storage-2-after.png). Fix: add `user-select:none;-webkit-user-select:none` to body or .cGrid.
- The phone portrait and landscape "after" shots show the shelf index, not the app, because the robot kept tapping the Shelf link. So landscape inside the app was not captured. The title-screen layout is all flex/absolute and looks safe in code, but check it by hand.
- The "tap a marble and pull back" line on the title screen sits under the drifting marbles and is hard to read (phone-1-load.png, ipad-1-load.png). Fix: give #titleCard a soft dark backdrop or keep the marbles out of that band.
- Design note: Bag of Marbles (marbles.html) shares marbles_bag_v1 and lets you add any marble for free with +, which gets around the coin economy here.

### Not a problem (checked and cleared, one line each)
- Every localStorage read and write is in try/catch, and the app ran fine with storage blocked (marble-arcade.html:370-383, 892-893, 974-975).
- No sound. The page has no audio code, and gamenight.js does not autoplay.
- The tilt sensor asks permission only on a tap (Set level) (marble-arcade.html:1056-1060).
- No em dashes in visible text.
- No Google Fonts.
- Tap targets: the robot found none too small.
- Back to the Game Shelf works and goes to index.html.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for marble-arcade.html.

### Version check
No badge. The VERSION const v1.8 exists but is never shown. Checks on its own: none on the page (gamenight.js:1313 registers the shelf sw.js, which is network-first with skipWaiting and has no update prompt). Tells user how: none.

### External hosts
None in the test. Through gamenight.js the page can load www.gstatic.com (the Firebase SDK, gamenight.js:1290) and then talk to the Firebase/Google sign-in and Firestore services for project buchanan-gameshelf, but only on a device where household sync was turned on with a passcode.

<!-- gs-marble-explainer -->
## Marble Helpers break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- The picture box collapses in phone landscape, and the meter shrinks to a hairline. phone-3-landscape.png shows no green stage at all, just a line between the text rows. In phone portrait the stage is squashed too: about 179px tall where its 1.1 aspect asks for about 330px (phone-1-load.png vs ipad-1-load.png). Cause: .stage has overflow:hidden inside a flex column (.screen), so its minimum height becomes 0 and it shrinks to fit. Where: marble-explainer.html:26-28 (.screen) and 38-40 (.stage), 58 (.meter). Fix: add `.screen>*{flex-shrink:0}`. The screen already scrolls (overflow-y:auto).
- The badge has no tap-to-check. A tap only pops an alert with the version and a blurb. Where: marble-explainer.html:146. Fix: add the shared "Version check v1" block.
- The version badge is a small tap target: 47x31px according to the robot. Where: marble-explainer.html:22-23. Fix: min-height:40px and padding 10px 14px.

### Improve (polish or feel)
- "1 high-fives" is bad grammar on the 2 marbles rung (all screenshots). Where: marble-explainer.html (drawLadder, about line 209). Fix: use "high-five" when the count is 1.
- The page can't be reached. Nothing in the repo links to marble-explainer.html, and it shows up only in the sw.js precache list. Fix: link it from Marble Arcade (for example from the help "?" or the 18-marble cap message).
- The badge shows only "v1.1". The date appears only after a tap. Show "v1.1 · Oct 25" on the badge itself.

### Not a problem (checked and cleared, one line each)
- No storage use at all, and the no-storage run matched the normal run.
- No sound.
- No em dashes in visible text.
- No Google Fonts.
- No crashes, console errors or missing files in any run.
- The Shelf link works.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for marble-explainer.html (but see the landscape collapse above, found from the screenshots).

### Version check
Badge taps to check: no (a tap shows an alert "Marble Helpers v1.1 · Oct 25"). Checks on its own: none (there is no registration on the page. The shelf sw.js gameshelf-v79 network-first worker applies only if another page installed it). Tells user how: none.

### External hosts
None.

<!-- gs-marbles -->
## Bag of Marbles break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- The badge has no tap-to-check. A tap only pops an alert with the version and the marble count. Where: marbles.html:493. Fix: add the shared "Version check v1" block.
- The markup still says v1.0 but the app is v1.5. The button text is hard-coded "v1.0" (marbles.html:79) and the script swaps in "v1.5" from VERSION (marbles.html:118-119). Every run shows v1.5, so v1.5 is what people see, but v1.0 can flash before the script runs, and a live-version check that reads the badge text from the fetched HTML would read v1.0. Fix: set the markup to v1.5 (or leave it empty) and add `<meta name="build" content="v1.5">`.

### Improve (polish or feel)
- If you remove every marble, the next launch quietly gives you the 14-marble starter bag again, because loadBag treats an empty list as "never saved". Where: marbles.html:217-223. Fix: save a flag once a bag has existed, and only seed when nothing was ever stored.
- Fast tapping on Collection selects text in blue (phone-2-after.png, phone-3-landscape.png). Fix: `user-select:none` on .cGrid or body.
- The badge shows only "v1.5". Show "v1.5 · Oct 25" on the badge itself.
- Free + here adds marbles to the same marbles_bag_v1 that Marble Arcade sells for coins. Decide if that is intended.

### Not a problem (checked and cleared, one line each)
- localStorage reads and writes are wrapped in try/catch, the bag lives in memory, and the no-storage run worked (marbles.html:217, 225).
- No sound.
- No em dashes in visible text.
- No Google Fonts.
- The collection list scrolls in landscape (#collectWrap overflow-y:auto, marbles.html:58).
- Controls wrap on narrow phones (flex-wrap, marbles.html:47).
- The +/- buttons are 36px and the robot flagged no tiny targets.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for marbles.html.

### Version check
Badge taps to check: no (a tap shows an alert "Bag of Marbles v1.5 · Oct 25 / N marbles in your bag"). Visible badge: v1.5, which matches VERSION. The v1.0 in the markup is overwritten at load. Checks on its own: none. Tells user how: none.

### External hosts
None.

<!-- gs-measureup -->
## Measure Up break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- The floating Elly button sits on top of open dialogs and covers their text. In phone-2-after.png it hides the end of "Call the vote" in the How the City works box. Cause: #ellyBtn and #homeBtn are z-index:150 but .modal is z-index:50. Where: measureup/index.html:552, 557 vs 173. Fix: hide #ellyBtn and #homeBtn while .modal is open, or raise .modal to z-index:200.
- The version badge covers the bottom district bar and other content: it overlaps "HEALTH RO..." and "Roadhouse Night" (ipad-2-after.png, no-storage-2-after.png). Where: measureup/index.html:184-187. Fix: lift it above the bar on map screens, or move it into the top chrome.
- The badge has no tap-to-check. A tap only toasts the version. Where: measureup/index.html:1272. Fix: add the shared "Version check v1" block.
- The service worker is cache-first, so a new upload stays invisible until the browser re-fetches sw.js. Then the new worker takes over silently and the open copy stays old with no message. Where: measureup/sw.js:11-19. Fix: switch to network-first for navigations (like the shelf and Nazca), and let ?vc= requests skip the cache and the cache.put.

### Improve (polish or feel)
- An old service worker file, measureup-sw.js, is still in the folder. Its activate step deletes EVERY cache on the origin except its own (`k!==CACHE`), including gameshelf-v79 and Nazca's cache. Nothing registers it today. Where: measureup/measureup-sw.js:7. Fix: delete the file so it can never be registered by mistake.
- The badge is a div, not a button, and about 25px tall, so it is hard to hit and screen readers can't reach it (measureup/index.html:931).

### Not a problem (checked and cleared, one line each)
- Save data: load() and save() are in try/catch, S stays in memory, and the no-storage run worked (measureup/index.html:960-981).
- Badge, VERSION and SW cache name agree: v1.67 · Nov 4 = 'v1.67 · Nov 4' = measureup-v1-67 (index.html:931, 938, sw.js:1).
- The SW deletes only its own old measureup-* caches (sw.js:8).
- All 40 em dashes are in code comments, not visible text.
- No Google Fonts.
- No crashes, console errors or missing files in any run.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for measureup/index.html.

### Version check
Badge taps to check: no (a tap toasts "v1.67 · Nov 4 · Measure Up"). Checks on its own: only the browser's normal sw.js re-check on navigation (measureup/sw.js is cache-first with skipWaiting and clients.claim, registered at index.html:4709-4710 on https or localhost). Tells user how: none (no updatefound or controllerchange handler, no prompt).

### External hosts
None. The www.w3.org string is an SVG namespace and is never fetched.

<!-- gs-nazca -->
## Nazca break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None confirmed. See the first Fix: in an installed shelf on iPhone it can come close to stranding the player.

### Fix (real defect, not blocking)
- There is no way back to the Game Shelf. Every other shelf app has a Shelf button, but Nazca's top bar has only the title, version, depth, Fit and File. Opened from the installed shelf (gameshelf/index.html:627), a home-screen player on iPhone has no browser back button. Where: nazca/index.html:251-258. Fix: add the standard gsShelfBtn link to ../index.html at the start of #top (it needs pointer-events:auto, since #top is pointer-events:none).
- The version badge is a span about 18px tall, which is hard to tap. Where: nazca/index.html:29, 253. Fix: make it a button with min-height:36px.
- The badge has no tap-to-check. A tap only toasts "Nazca v0.20 · Oct 25". Where: nazca/index.html:1344. Fix: add the shared "Version check v1" block.
- When the worker updates, the toast says to reopen but offers no button. Offline, a future ?vc= request would get the cached index.html back and could report "up to date". Where: nazca/index.html:1514, nazca/sw.js:7-9. Fix: in sw.js, let URLs with vc= go to the network only. Turn the toast into a prompt with an Update button that reloads.

### Improve (polish or feel)
- The "Nazca" title is dark ink (#141a22) and vanishes once the canvas is dark (ipad-2-after.png, after the robot used Fill). Where: nazca/index.html:48. Fix: add a light text-shadow or a pill background like #ver has.
- When the robot tapped fast, the intro card title got selected in blue (no-storage-2-after.png). Fix: user-select:none on the intro card.
- A failed autosave only logs to the console. Fix: toast "Could not save on this device" once when autosave fails (nazca/index.html:1261).

### Not a problem (checked and cleared, one line each)
- Settings use a localStorage wrapper with an in-memory fallback (nazca/index.html:405-406). Drawings go in IndexedDB inside try/catch.
- Badge, VERSION and SW cache agree: v0.20 · Oct 25 = shelfnazca-v0.20 (index.html:253, 395, sw.js:2).
- The SW deletes only shelfnazca-* and the old nazca-v0.19 caches.
- No sound on its own.
- No em dashes.
- No Google Fonts.
- Prompts for notes, layer names and scale run only on a tap (the iPad run caught the scale prompt).
- No crashes or overflow in any run.
- The shelf copy is byte-for-byte the same as the site copy, and the home APPINFO status "v0.20" matches.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for nazca/index.html.

### Version check
Badge taps to check: no (a tap toasts "Nazca v0.20 · Oct 25"). Checks on its own: SW updatefound event on https only, when the browser re-checks sw.js on navigation. Tells user how: toast "Nazca updated. Reopen to get the new version." with no button.

### External hosts
None at runtime. The og:image meta tag points to motbuchanan.com, but only link-preview services read it.

<!-- gs-noodle -->
## Noodle break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- The "Simple" level button is a small tap target: 90x31px according to the robot. Where: noodle.html:118-120 (.pill padding 7px 13px), button at 554. Fix: give .pill min-height:40px, or at least .pill.lvl.
- The badge has no tap-to-check. A tap toasts "Noodle build v12.4 · Oct 25 · hold for diagnostics", and holding it opens diagnostics. Where: noodle.html:2872-2880. Fix: keep the hold-for-diagnostics, and make a short tap run the shared "Version check v1" block.

### Improve (polish or feel)
- The install manifest is built at runtime as a blob: URL with start_url '.'. Relative URLs in a blob manifest don't resolve against the page, so "Add to Home Screen" may open the wrong address or not offer install at all. It also pins orientation:'portrait', even though the app works in landscape (phone-3-landscape.png). Where: noodle.html:2860-2866. Fix: ship a real noodle.webmanifest file with an absolute start_url and orientation "any".
- On the Write tab, the 16-step piano grid runs past the right edge on a phone (phone-2-after.png, last column clipped). Check that it scrolls sideways on purpose, or fit the cells to the width.

### Not a problem (checked and cleared, one line each)
- Every localStorage call is in try/catch with defaults (noodle.html:1360, 1509-1510, 1607, 1835, 1841, 1930). The no-storage run made beats normally.
- Audio starts only on a tap: startAudio is called from user handlers, never at boot (noodle.html:1884). No autoplay.
- The work autosaves when the page is hidden (noodle.html:2995), and Shelf stops the audio before leaving (shelfbtn handler).
- Fonts come from the site's /fonts/fonts.css, not Google (noodle.html:11).
- No em dashes in visible text.
- No crashes, console errors or missing files in any run.
- Landscape fits with no overflow.
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for noodle.html.

### Version check
Badge taps to check: no (a tap toasts "Noodle build v12.4 · Oct 25 · hold for diagnostics", and holding opens diagnostics). The visible badge v12.4 · Oct 25 matches BUILD (noodle.html:905). Checks on its own: none (no service worker registration on the page, only the visibilitychange autosave). Tells user how: none.

### External hosts
None. The www.w3.org string is an SVG namespace.

<!-- gs-oopslab -->
## Oops Lab break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Badge tap only toasts "Oops Lab v0.9 · Nov 13"; it does not check for an update, even though the page already has a working checker. Where: oopslab.html:764. Fix: make the tap call the existing checkUpdate with a visible "Checking...", "You have the latest (v0.9 · Nov 13)", or "Can't check right now" result.
- The existing checker compares builds with string inequality and swallows failures silently (no "Can't check right now"). Where: oopslab.html:1568, 1574. Fix: compare parseFloat values and only prompt when live is higher; show a message on catch when the user asked.

### Improve (polish or feel)
- Version badge is small (85x27 on phone). Where: oopslab.html badge #ver. Fix: min-height 44px.
- The page font is written as one quoted name "Trebuchet MS, Verdana, sans-serif", which matches no font, so it falls back to Verdana while the canvas uses Trebuchet. Where: oopslab.html:13. Fix: `font-family:"Trebuchet MS",Verdana,system-ui,sans-serif`.

### Not a problem (checked and cleared, one line each)
- Storage blocked: load/save in try/catch with in-memory copy (oopslab.html:263-264); sessionStorage use inside the checker is inside a promise with .catch, so it cannot crash.
- No uncaught errors or console errors in any run.
- No sideways overflow on phone, iPad or landscape; landscape header and Today's Experiments fit.
- No em dash characters in visible text.
- No sound on its own.
- Badge "v0.9 · Nov 13" matches meta build 0.9 (oopslab.html:6) and VERSION/VDATE (oopslab.html:257).
- Uses the shelf worker (gameshelf-v79), which only deletes gameshelf-* caches. Not on the home screen APPINFO list.
- Fit check: shelf.txt reports 0 problems across 24 pages; no line for this page.

### Version check
Badge taps to check: no (tap toasts "Oops Lab v0.9 · Nov 13") / Checks on its own: yes, 1.5 s after load, every 5 minutes, and on return to the front, by fetching its own page with ?check= and cache:'no-store' and reading meta build (oopslab.html:1566-1577) / Tells user how: a one-time silent reload at launch onto a newer build, then a banner with an "Update now" button.
This is not the "Version check v1" block (none exists in the repo). It uses ?check= rather than ?vc=, no registration.update() (the shelf worker is network-first, so the reload still gets the new file), and the shelf worker answers it from cache when offline (sw.js:55), which here just means no prompt.

### External hosts
None (only its own page for the version check, which is allowed).

<!-- gs-pigment -->
## Pigment break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- The badge shows "v1.2" with no date. VERSION holds "v1.2 · Oct 25" but the boot code keeps only the first word. Where: pigment.html:1634. Fix: `$("ver").textContent=VERSION;` (the badge has room, or shorten to "v1.2 · Oct 25" at 12px).
- Badge tap toasts "Pigment v1.2 · 463 named colors" and does not check for updates. Where: pigment.html:1633. Fix: add the tap-to-check flow (see Version check).

### Improve (polish or feel)
- The no-storage run stayed on the first "Find a color" walkthrough card; the code is fine (pigment.html:1773-1777 advances and hides it), random taps just missed Next. Nothing to fix.

### Not a problem (checked and cleared, one line each)
- Storage blocked: store wrapper in try/catch with in-memory `mem` (pigment.html:1200-1207); app works, no errors.
- No sideways overflow on phone, iPad or landscape; landscape color card modal fits.
- No em dash characters in visible text.
- Sound starts off (setSound(!!mem.sound), pigment.html:1783); blips only after the user turns it on.
- Fonts are system stacks; no Google Fonts link.
- Uses the shelf worker (gameshelf-v79), which only deletes gameshelf-* caches.
- Home screen APPINFO status is "Complete, ideas queued" (site/index.html:1011), no version number to compare.
- Fit check: shelf.txt reports 0 problems across 24 pages; no line for this page.

### Version check
Badge taps to check: no (tap toasts "Pigment v1.2 · 463 named colors") / Checks on its own: none / Tells user how: none.
No "Version check v1" block, no meta build, no ?vc= fetch. Badge text "v1.2" agrees with the number in VERSION but drops its date.

### External hosts
None.

<!-- gs-puff -->
## Puff Collection break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- On a 412x915 phone in portrait the control bar runs off the bottom of the screen. The middle column (GUARD, DROP, Map, Book, Pause, Shelf, version badge) stacks one per line and is taller than the bar, so the grid row grows and the page clips it: the JUMP button's lower edge, the down arrow, the Shelf button and the version badge are cut off or hidden (phone-1-load and the no-storage shots). JUMP is still tappable and Pause still has "Back to shelf", so nobody is stuck, but the badge cannot be reached on a phone.
  Where: puff/index.html:57 (portrait bar height 27vh), puff/index.html:168-178 (.mid holds two rows of buttons), puff/index.html:45 (.meta wraps).
  Fix: in the portrait rule put the five small buttons in one wrapping row (`.meta{flex-wrap:wrap;max-width:100%}` with smaller padding) or move Map/Book/Shelf/version into the Pause menu, and give #bar `grid-template-rows:100%` so it can never grow past the screen.

### Improve (polish or feel)
- Badge tap only shows "Puff Collection v1.2.2 loaded, Oct 25 2026" as a hint line. Fine as a label, but see Version check.

### Not a problem (checked and cleared, one line each)
- Storage blocked: settings read/write in try/catch, in-memory defaults kept (puff/index.html:254-257); no errors.
- No sideways overflow on any run; landscape fits, World Map scrolls.
- No em dash characters in visible text.
- Fonts come from /fonts/fonts.css (puff/index.html:15), not Google Fonts.
- No sound on its own (no audio code at load).
- Badge "v1.2.2 · Oct 25" matches VERSION "v1.2.2" and STAMP "Oct 25 2026" (puff/index.html:246) and the loaded hint.
- No own service worker; the shelf worker (gameshelf-v79) precaches puff/ and only deletes gameshelf-* caches.
- Fit check: shelf.txt reports 0 problems across 24 pages; no line for this page (that check only looks sideways, it missed the bottom clipping).

### Version check
Badge taps to check: no (tap shows a "v1.2.2 loaded" hint, puff/index.html:2343) / Checks on its own: none (the visibilitychange listener only clears held keys) / Tells user how: none.
No "Version check v1" block and no ?vc= fetch. The shelf worker is network-first, but when offline it answers any URL from cache with the query stripped (sw.js:55), so a future ?vc= check offline would get the cached copy instead of failing; h needs a `if(u.searchParams.has('vc'))return;` line in sw.js.

### External hosts
None.

<!-- gs-starstuff -->
## Star Stuff break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Badge tap toasts "Star Stuff v6.3 · Oct 25" and does not check for updates. Where: starstuff.html:2591. Fix: add the tap-to-check flow (see Version check).

### Improve (polish or feel)
- The version badge is a 10px pill with 3px padding, about 18px tall, in the bottom right corner. Where: starstuff.html:142. Fix: raise padding so the tap area is at least 44px tall (it can stay visually small).
- On the phone menu the skin row runs past the right edge; it is a sideways scroller and the page itself does not overflow, but there is no hint that more skins are there. Where: menu skin row. Fix: a fade on the right edge.

### Not a problem (checked and cleared, one line each)
- Storage blocked: sget/sset in try/catch with an in-memory map (starstuff.html:295-296); no errors.
- No sideways page overflow on phone, iPad or landscape; landscape Star Shop fits with Close visible.
- No em dash characters in visible text.
- No sound on its own.
- Badge "v6.3 · Oct 25" (starstuff.html:285) matches VERSION (starstuff.html:291).
- Uses the shelf worker (gameshelf-v79), which only deletes gameshelf-* caches.
- Home screen APPINFO status is "Playable, still growing" (site/index.html:1011), no version number to compare.
- Fit check: shelf.txt reports 0 problems across 24 pages; no line for this page.

### Version check
Badge taps to check: no (tap toasts "Star Stuff v6.3 · Oct 25") / Checks on its own: none / Tells user how: none.
No "Version check v1" block, no meta build, no ?vc= fetch.

### External hosts
None.

<!-- gs-stick -->
## Stick break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- Today step 3 "Play it with a song" leads to a Play button that does nothing. Tapping the card opens Play-Along with the Beat menu blank, and Play then throws "Cannot read properties of undefined (reading 'beats')" (seen twice in the phone run; the phone screenshot shows the empty Beat menu). Today always picks a book beat (Drum Beat 1 to 6, group "sheet"), but the Play-Along Beat menu only lists the "beats" group, so setting it to t7..t12 leaves it empty. The kid gets no message and the daily practice can never finish this way.
  Where: stick/index.html:634 (fillSongPats lists only g==='beats'), stick/index.html:814 (sets songPat to beat.id), stick/index.html:659 (uses pat without a check), stick/index.html:811 (pickToday picks sheet tracks 7 to 12).
  Fix: list the book beats too: `BEATS.filter(p=>p.g==='beats'||p.g==='sheet')` in fillSongPats, and at the top of the Play handler add `if(!pat){toast('Pick a beat first');return;}`.

### Fix (real defect, not blocking)
- Stick's service worker deletes every other cache on the site when it activates, including the shelf's gameshelf-v79 offline copy, Measure Up, Nazca and the rest. Each Stick update wipes offline play for the whole shelf. The site changelog says apps were changed to stop doing this; Stick still does.
  Where: stick/sw.js:4 (`ks.filter(k=>k!==CACHE)`).
  Fix: `ks.filter(k=>k.startsWith('stick-')&&k!==CACHE)`.
- The service worker is cache-first, so a new index.html never reaches anyone unless sw.js is also changed, and even then the first open after an update still shows the old copy (no reload or prompt).
  Where: stick/sw.js:5.
  Fix: make the page request network-first like the shelf and Two Cans workers, keeping the cache as the offline fallback.

### Improve (polish or feel)
- Tempo box and its label are small on phones (about 64x31 and 109x31). Where: stick/index.html Tempo field in the top bar. Fix: min-height 44px.
- The shelf worker precaches stick/ but not the five count-*.wav files; Stick's own worker covers them, so this only matters if Stick's worker never installs. Where: sw.js:28.

### Not a problem (checked and cleared, one line each)
- Storage blocked: load/save are in try/catch with an in-memory copy (stick/index.html:309-311); no errors in that run.
- No sideways overflow on phone, iPad or landscape; landscape Play-Along fits.
- No em dash characters in visible text.
- Sound only starts from taps; leaving the app stops everything (stick/index.html:837).
- Fit check: shelf.txt reports 0 problems across 24 pages; no line for this page.
- Badge "v0.6 · Nov 12" matches VER (stick/index.html:303) and the cache name stick-v0-6.

### Version check
Badge taps to check: no (tap toasts "STICK v0.6 · Nov 12", stick/index.html:306) / Checks on its own: none (only a cache-first SW install) / Tells user how: none.
No "Version check v1" block and no ?vc= fetch. Stick's cache-first worker would not answer a ?vc= URL from cache (query differs), so h would hold once a check exists.

### External hosts
None. Everything is local (wav files, speech voices, inline icons).

<!-- gs-thumbstack -->
## Thumbstack break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- The badge shows only "v1.9"; the date appears only after you tap it, and tapping again hides it. Mot's rule is number and date on the badge. Where: thumbstack.html:176 and thumbstack.html:969-971. Fix: start the badge as "v1.9 · Oct 25" and drop the toggle.
- Badge tap toggles the label and does not check for updates. Where: thumbstack.html:969. Fix: add the tap-to-check flow (see Version check).

### Improve (polish or feel)
- The player chip in the top bar is an empty button about 15x8 until a player is picked. Where: thumbstack.html:176 (#who), filled at thumbstack.html:1019. Fix: hide it until it has a name, or give it a min size.
- "Shelf" link is 72x31 on phone. Fix: min-height 44px.
- Bought palettes and pucks are not kept in memory when storage is blocked (they reset to the defaults if cosLoad runs again); coins do have a memory copy. Where: thumbstack.html:518-530. Minor.

### Not a problem (checked and cleared, one line each)
- Storage blocked: every read and write is in try/catch (thumbstack.html:518-530, 657-658); no errors.
- No sideways overflow on phone, iPad or landscape; landscape How to play scrolls.
- No em dash characters in visible text.
- No sound on its own; Sound is a button.
- The iPad run ended on the Game Shelf welcome screen because a tap followed the Shelf link, as expected.
- Uses the shelf worker (gameshelf-v79), which only deletes gameshelf-* caches.
- Fit check: shelf.txt reports 0 problems across 24 pages; no line for this page.

### Version check
Badge taps to check: no (tap toggles "v1.9" and "v1.9 · Oct 25 2026") / Checks on its own: none / Tells user how: none.
No "Version check v1" block, no VERSION const, no meta build, no ?vc= fetch.

### External hosts
None by default. The shared gamenight.js can load the Firebase SDK from www.gstatic.com and talk to the buchanan-gameshelf Firebase project (firestore.googleapis.com, identitytoolkit.googleapis.com, securetoken.googleapis.com), but only after a family turns on household sync or online play (gamenight.js:1285-1306). The test runs contacted nothing.

<!-- gs-twocans -->
## Two Cans break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None confirmed. (The "Could not reach the message service" screen is the blocked Firebase host on the test machine.)

### Fix (real defect, not blocking)
- Em dash characters (U+2014) in visible game text: the Guess Who win line, the Checkmate win lines, the checkers and chess "You play ... tap a piece" hints, the Guess Who confirm button, the wrong-guess chat message, and the "in check" hint.
  Where: twocans/index.html:1408, 1411, 1604, 1774, 1783, 1980.
  Fix: replace each with a colon, comma or period (for example "Checkmate! You win!").
- The home screen card status says "v0.17, practice version" but the app is v0.19. Where: site/index.html:1011 (APPINFO "twocans/" status). Fix: change it to v0.19.
- When the message service cannot load, the only way forward is "Try the practice version", a 16px text link about 22px tall. Where: twocans/index.html:312 with .link at twocans/index.html:47. Fix: make it a full button at least 44px tall.
- Badge tap toasts "Two Cans v0.19 · Oct 27 2026" and does not check for updates. Where: twocans/index.html:491. Fix: add the tap-to-check flow (see Version check).

### Improve (polish or feel)
- The error screen footer prints raw debug text ("last: import-app · stopped: Failed to fetch dynamically imported module: https://www.gst..."), cut off mid-word. Fine for Mot, confusing for a kid. Where: showDiag, twocans/index.html:472-479. Fix: show only the version, and the details behind a tap.
- In phone landscape the drawing area is only about 135px tall. Fix: shrink the tool rows or put them beside the canvas in landscape.

### Not a problem (checked and cleared, one line each)
- Storage blocked: store.get/set in try/catch with an in-memory map (twocans/index.html:458-459); no errors beyond the blocked SDK.
- No sideways overflow on phone, iPad or landscape.
- No sound on its own (voice notes play from taps, twocans/index.html:791).
- Service worker cache twocans-v0.19 matches the badge, deletes only twocans-* caches and leaves other hosts alone (twocans/sw.js).
- Badge "v0.19 · Oct 27" matches VERSION and VDATE (twocans/index.html:450-451).
- Fit check: shelf.txt reports 0 problems across 24 pages; no line for this page.

### Version check
Badge taps to check: no (tap toasts "Two Cans v0.19 · Oct 27 2026") / Checks on its own: none (the service worker registers and installs, but the page never listens for updates; the visibilitychange listener only marks messages seen) / Tells user how: none.
No "Version check v1" block, no ?vc= fetch. Its worker is network-first and would let a ?vc= request through online, but answers it from cache when offline (twocans/sw.js:23).

### External hosts
- www.gstatic.com: the Firebase SDK (app, auth, firestore modules), twocans/index.html:587-590. This was the blocked request in every run.
- Firebase for project two-cans-7f3a5 once the SDK loads: identitytoolkit.googleapis.com and securetoken.googleapis.com (login), firestore.googleapis.com (messages), config in twocans/config.js. This is the app's purpose (a messenger), but it is the one app in this set that sends data off the device.

<!-- gs-rpg -->
## Heroes of Millbrook (rpg/) break report
Tested Dec 1 2026 · phone, iPad, storage blocked, landscape

The run is conclusive: 80 phone taps, 40 iPad, 30 storage blocked. seconds_per_tap_if_slow is null in all three runs, so nothing hit the time budget. Zero uncaught errors, zero console errors, zero failed requests, no overflow, no dead screen. The three.js dice tray drew and rolled on the GPU-less machine (no-storage-2-after.png shows a d100 roll and the "Fail" card).

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- Tapping the badge only toasts "Heroes of Millbrook v1.7.0, built Nov 12 2026" (seen in phone-2-after.png and phone-3-landscape.png). It never checks for a newer version. Where: rpg/ui.js:262. Fix: replace it with the 4c flow: fetch index.html?vc=Date.now() with cache:'no-store', read VERSION from the live config.js or a meta build tag, compare numbers, show Checking / "You have the latest (v1.7.0 · Nov 12 2026)" / "New version vY is ready" with Update, and "Can't check right now" on failure.
- No check on its own beyond the browser's update of sw.js at load. Nothing runs on focus or return to the front. Where: rpg/ui.js:329-337. Fix: on visibilitychange (visible) and a few seconds after load, call registration.update() and run the same live check.
- Offline, the service worker answers a ?vc= request from cache (ignoreSearch:true), which would make a future check report the cached version as "latest". Online, every ?vc= response is also stored under its own URL, so the cache grows by one entry per check. Where: rpg/sw.js:82-89. Fix: at the top of the fetch handler, return early (no respondWith) when the URL has a vc parameter.

### Improve (polish or feel)
- The update pill reloads straight away (rpg/ui.js:283). Story progress is saved at checkpoints (story.js has 13 save.write() calls), but combat.js and board.js never save, so tapping the pill mid-fight drops that fight. Call save.write() first, and hide or delay the pill while the battle screen is showing.
- The SW "version" message is compared with string inequality (rpg/ui.js:334). Compare numbers so a downgrade or a reordered string never prompts.

### Not a problem (checked and cleared, one line each)
- Badge has number and real date ("v1.7.0 · Nov 12 2026"), written from config.js VERSION and BUILD_DATE (ui.js:342). It matches sw.js VERSION 1.7.0 and cache rpg-v1.7.0.
- SW activate deletes only old rpg-v* caches (sw.js:71-73). All 55 precache files exist and every .js file is listed.
- No reload without asking: controllerchange only shows the "New version ready. Tap to refresh." pill (ui.js:332).
- Storage: config.js store wraps every read and write in try/catch with an in-memory map. The storage-blocked run played normally.
- Sound uses Web Audio and only unlocks on a press (ui.js:265-270). Nothing plays on its own, and there is a sound toggle.
- Badge tap target is 32px min-height (game.css:40). The tiny-target list is empty.
- Phone portrait, phone landscape and iPad all fit (overflowX 0 everywhere). In landscape the nav moves into the header row.
- No em dashes in index.html, the CSS or any game script. Fonts are system stacks (game.css:14-15), not Google Fonts.
- three.module.min.js and cannon-es.js ship locally, not from a CDN.
- The family shelf links here as "Heroes of Millbrook" (gameshelf/index.html:632).
- Fit check: shelf.txt reports 0 problems across 24 pages and has no line for this page.

### Version check
Badge taps to check: no (tap toasts "Heroes of Millbrook v1.7.0, built Nov 12 2026") / Checks on its own: SW update event only (browser checks sw.js at load; nothing on focus or a timer) / Tells user how: prompt with a button ("New version ready. Tap to refresh." on controllerchange or a SW version message)

### External hosts
None. The report lists no external requests, and the source has no remote URLs outside the bundled libraries.
