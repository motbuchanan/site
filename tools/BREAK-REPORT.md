# Break report: motbuchanan.com monthly sweep
Friday, January 1 2027 · 93 pages tested (site 57, other repos 3, Game Shelf 33) · phone, iPad, storage blocked, landscape, fit check at 320/360/412/landscape, version badge tapped online and offline

Mot, here is what needs fixing, worst first. Nothing was changed in any repo and nothing was committed or pushed. This is a report only.

> Update, Jan 1 2027 (same day): all 8 Breaks below are fixed in the batch that ships with home v8.34 (site: Knight School v1.2.7; RoughCut v0.51 in its own repo; Game Shelf: Bloodstream v1.2, Creature Home v0.4.1, Creature Lab v1.0.1, Clump 1.2.1, Smash 0.3.2, Dollhouse v0.1.1 with autosave). The fix review also found the same Pass and Play bug in the Game Shelf copy of Knight School; that is fixed too. Each fix was checked directly (Pass and Play stays two people; the four shelf badges say "Could not check" offline with the shelf worker installed; Bloodstream shows an Update prompt instead of reloading; a Dollhouse edit survives leaving by the Shelf link). The Fix and Improve lists are still open.

The December fix batch held. All 25 Breaks from Dec 1 are fixed, random tapping logged 0 crashes on all 93 pages, the fit check printed 0 lines, and the version badge tap-to-check went from 0 of 55 badges to 62 of 91. What is left is mostly in the family Game Shelf, plus one real game bug in Knight School.

## Ranked list

### Breaks (someone gets stuck, loses something, or is told something false)
1. Knight School: Pass and Play turns into a game against the computer once a computer level has ever been picked (this session or a past one). Player 2 never gets a turn and the message says "Computer holds Black (L4)". start() writes ks_bot_level "0" to storage but never resets the live botLevel. knightschool.html:280-281 (botLevel read once at :920). Fix: call `window.__chess.level(0); LS.set("ks_bot_level",0);` in start(). Proof: knightschool-passplay-vs-computer.png.
2. RoughCut: when a new service worker takes over while you are off the editor screen, the app reloads without asking. The worker precaches several MB first, so the reload can land well after launch, for example in the middle of Open file or naming a project. app.js:21-24. Fix: always use the "Update ready · tap" path the editor already has (app.js:25-26). Was a Fix last month; it is a Break under the mid-session reload rule.
3. Dollhouse (Game Shelf, Kathy's game): a household is only kept when the save icon is tapped. The Shelf link, closing the app or a reload throws away everything since the last save, with no warning. dollhouse.html:177, :780-789 (saveCurrent only runs from #saveBtn at :931). Fix: save quietly on every change, or at least on pagehide/visibilitychange and before the Shelf link.
4. Bloodstream (Game Shelf): tapping the version badge reloads the page 0.9 s after it sees any different build text. No Update button, text compare (it would "update" to an older copy), and the current trip is never saved, so oxygen, coins and position are lost. bloodstream.html:1396-1413. Fix: swap in the shared Version check v1 block with a save hook.
5. Creature Home (Game Shelf): offline, the badge says "You have the newest version" without checking. It fetches the page with no ?vc=, so the shelf's service worker answers from its cache with the same build. creature-home.html:735-740, gameshelf/sw.js:52-57. Fix: fetch location.pathname+'?vc='+Date.now(), or use the v1 block.
6. Creature Lab (Game Shelf): same false "newest" offline. creature-lab.html:1133-1138.
7. Clump (Game Shelf): same false "newest" offline; its check uses ?_= and the shelf worker only passes ?vc= through. clump.html:4576. Fix: change "?_=" to "?vc=".
8. Smash (Game Shelf, rageroom/): same false "newest" offline; fetches location.pathname with no ?vc=. rageroom/index.html:309-328 (fetch at :312).

Spot-checked myself: Break 1 in a browser (screenshot in the zip), and the gameshelf/sw.js fetch handler behind Breaks 5 to 8 (network first, falls back to the cached page offline, only ?vc= skips it).

### Fix
Version checking
- 20 badges still do not check when tapped (toast, alert, or nothing): site cards.html and boardgames.html hubs, and on the Game Shelf the shelf index, Astro Merge, Bot Lab, Buzz, Critter Garden, Jigsaw, Marble Helpers, Bag of Marbles, Measure Up, Nazca, Noodle, Oops Lab (has a checker, badge only toasts), Pigment, Puff, Heroes of Millbrook, RPS, Star Stuff, Thumb Stack. Shelf Dollhouse and Five Letters have no badge at all.
- Own checkers that reload by themselves with no Update button and compare text: Weather (weather.html:2520-2526), Camera (camera.html:1691-1705), Field Journal (index.html:1225-1235), The Watch (watch.html:2188-2210), Creature Home and Creature Lab (launch reload has no time limit or save). Each also fetches without ?vc=. Smallest fix for all of them: the shared v1 block.
- Smash and The Watch: the launch reload has no state or time guard, so a slow connection can reload mid-round. rageroom/index.html:296-309, watch.html:2201-2210. Clump: tapping the menu version mid-room reloads at once (clump.html:4576).
- No save hook on Update, so tapping Update when the auto prompt appears mid-game loses it: Pocket Shark (index.html:4420), Brew Deck brew run (index.html:2262-2264, 5671), Star Stuff (:2816), Knight School (:1498), Spectra capture (index.html:1240), Daycare day (daycare.html:1339), Coloring Book (:1297), and the public shelf board and card games. Add VC_CFG.save where the app has state worth keeping.
- The Keep: if a refresh did not land, a badge tap says "You have the newest" though the live page is newer (the `v===updTried()` check). thekeep/index.html:8601, :8351.
- Checks only at load, never on return to the front: Light Scout (auto:false, own launch check is a text compare with ?cb=, lightscout/index.html:1719-1731), All Thumbs hub and all 17 chapters (auto:false), Weather, Field Journal.
- Shelf index: the "Shelf updated" prompt still only fires when sw.js changes (gameshelf/index.html:957, sw.js:5-6). Shelf badge single tap does nothing (:1157-1160).
- Service workers that would answer a check from cache: Measure Up shelf sw.js is cache-first with no ?vc= pass-through (sw.js:10-18); shelf Nazca (nazca/sw.js:6-9); Heroes of Millbrook stores every ?vc= response and answers offline with ignoreSearch (rpg/sw.js:77-95); Stick is cache-first for the page, so after Update the next launch can reopen the old page (stick/sw.js:6).
- The Version check v1 reference block (Nov 13) is in only 5 Game Shelf apps (Coloring Book, Daycare, Haunt Inc, Stick, Two Cans). The shelf itself is at v88 · Dec 24, past v79, but the other badge apps never got the block.

Game logic (public shelf games on the site)
- Win tally always 0 · 0: reads "checkers_games" but writes "gnl_checkers_games". Same key mismatch in Chinese Checkers, Mancala, Backgammon, Dominoes (checkers.html:195 vs :328, chinese.html:225 vs :304, mancala.html:224 vs :314, backgammon.html:443 vs :308, dominoes.html:227 vs :292). Likely shared by other games using the same shim.
- New game tapped during a pending timer leaks the old move into the new game: Code Breaker ("Cracked in null!", :299-302), Mancala (50 stones, :252-262), Snakes (starts on square 6, :248), Shut the Box (:282), Gin (bot moves on new hand, :300), Old Maid (:220-230), War (:188-198), Backgammon (:278-279, and a null error every frame at :295), Dominoes (:280).
- Chess: after a drag move the next tap is swallowed (chess.html:511, :602); two-player mode calls Black "Computer" (:143, :779).
- Chinese Checkers can never end if the opponent leaves a marble in its home point (chinese.html:298).
- Hold'em: a fast double tap on Check/Call also checks the next street (holdem.html:155, :189); a 0-chip bot folds; Rules sheet cannot scroll (:38). Poker: double tap on Draw lands on Check (:223); calling a short bot bet still costs 10 (:259); Rules sheet cut off in landscape (:44).
- Spades: "Bid 0 (nil)" is scored as a plain zero bid (spades.html:229, :196); a shadowed `var over` disables the game-over guard (:170).
- Euchre says "You picked up the 2♦" (rankStr(upcard.s) should be .r, euchre.html:144). Grammar: "You has White" (chess :783), "You's round" (shutbox :238), "You keeps jumping" (checkers :318), "You draws" (gofish :236), "You’s turn" (oldmaid :204).
- Ultimate Tic Tac Toe: in phone landscape the cells shrink to about 7px (uttt.html:212); rules say a full board is a draw, code gives it to whoever took more boards (:282 vs :253).
- Dominoes pass and play shows the next hand face up while the other player still holds the phone (:245-247). Rummy's bot row still runs 34px off a phone (rummy.html:20). Trick cards cover seat labels in Hearts, Spades, Euchre.
- Version badge only inside the Rules sheet in Euchre, Hearts, Hold'em, Poker, Rummy, Spades, Tonk.

Other apps
- Home card Reframe says v1.8.4; the app is v1.8.3 · Dec 4 everywhere and no v1.8.4 exists (index.html:1006). Either the Reframe upload is missing or the card was bumped by mistake. 13 of 32 cards still show no version (Civic Compass, Knight School, All Thumbs, Pigment, Star Stuff, Production Triangle, Brick Breaker, Sudoku, Game Shelf, Jigsaw, Five Letters, Build Log, Bloom).
- Paper Wing: service worker cache is paperwing-v0.3.1, app is v0.3.2 · Dec 9 (paperwing-sw.js:1-2); it still caches error responses as the offline page (:12).
- Google Fonts: Spectra (index.html:17, cached by sw.js:31-40) and the shelf Creature Maker inside Daycare (creature-guide.html:15-17).
- Buzz and RPS (Game Shelf, new, not linked from the shelf) connect to a separate Firebase project, buzz-836cf, not buchanan-gameshelf. Buzz offline: Join does nothing and says nothing; landscape cuts off the title and scores; "reset game" wipes both seats with no confirm.
- Two Cans (shelf) loads push-key.js, which is not in the repo: 404 on every load, and offline the worker answers it with index.html (twocans/index.html:511). Site copy v0.22 is behind the shelf's v0.23.
- Drifted copies (site newer than shelf, or numbers running backwards): Jigsaw (site v1.2.3, shelf v1.1), Five Letters (v1.2.4 vs v1.2), Pigment (v1.5.5 vs v1.2), Nazca (v0.20.4 vs v0.20), Star Stuff (site v6.1.6 Dec 9, shelf v6.3 Oct 25: a number compare would call the older shelf copy newer).
- SHARP: "Show me" has no lock guard, so a quick second tap replaces the next question (sharp.html:487). HARP: switching to Simple leaves the mic on with no Stop button (harp.html:1057-1062). Bloom: auto-replant timer wipes a plant started by hand within 2.6 s (lab/bloom.html:273). Jigsaw: Quit drops a half-done puzzle with no confirm (:581).
- Rookery and War: with storage blocked, data silently vanishes on close (rookery/index.html:440-443; war.html:170). Knight School: Pass and Play names and Stats have no in-memory copy.
- Dollhouse: no version badge, Add a pet sheet cuts off Bunny in landscape (:829), sheets have no Close button. Puff: control bar still clipped on a 412x915 phone, Shelf button unreachable (puff/index.html:57). Marble Helpers: picture box collapses to 2px in landscape (marble-explainer.html:31-40). Astro Merge: hint sits over dialogs (:128). Bloodstream: coach pill still runs off the right edge (:63, :79). Measure Up: Elly and Home buttons over dialogs (:552, :557). Shelf Nazca: still no Shelf button.
- The public shelf bookcase (shelf.html) animates 12 dust specks in a blurred beam forever, so the page repaints every frame (shelf.html:40-46, :468-475). Likely why it froze the test browser again.
- RoughCut: home card files list links ffmpeg/ffmpeg-core.wasm, only the .gz exists; 4 em dashes in toasts (app.js:55, ui.js:1717, :1722, :1876); badge fallback text says v0.49 · Oct 29 (index.html:20).
- Upcard: dead `var VER="0.7.1 · Oct 24"` and a badge toast handler still in the page (upcard.html:300, :702).
- Tap targets under 44px: most badges are 24 to 36px tall (Brick Breaker, Sudoku, Bloom at 24; public shelf games 36, the Dec 9 size pass skipped .vbadge); Reframe "Report it" 44x12 and "?" 26x28; Spectra Skip the tour 82x16 and badge 107x12; Civic Compass calendar button 30x30; Brick Breaker mute 26 wide; Code Breaker color buttons 38px; shelf index badge 96x22; Haunt Inc Manage 172x25; Dollhouse Shelf link 31px.

### Improve
- The card-game deck-box intro still plays on every open (cardintro.js:10 set to "always").
- Fixed badges still sit over content on phones in Light Scout (covers "midnight" in landscape), Pigment, Production Triangle, Build Log, Pocket Shark (Ruth's card in landscape), Measure Up.
- Dead "vX loaded" badge handlers with old numbers left behind in Pigment (:1794), Star Stuff (:2605), Production Triangle (:695).
- Fit check printed 0 lines on all 93 pages; the layout items above came from screenshots and direct renders, because the checker only reads the page as it loads.

## Version check
91 apps show a version badge (or, for home, a Software Update page). 62 pass tap-to-check, 9 partly check, 20 do not check. Home Settings > Software Update does a real live check with a number compare (rule f passes). Changes since Nov 13: Rookery, The Keep and Civic Compass keep their own auto checkers and now also tap to check; Pocket Shark's launch reload is now guarded so it cannot land mid-game; Light Scout still reloads silently at launch only; Nazca moved onto the v1 block with its old reopen toast left in; Side Boss moved onto the v1 block. Every v1 block's regex reads the same number the badge shows (no mismatches found).

| App | Badge taps to check | Checks on its own (how) | Tells user how |
|---|---|---|---|
| Home screen (v8.33) | yes (Software Update page and big number) | 4 s after open, on return | prompt with Update |
| Weather | partial (text compare, reloads by itself) | once at launch | toast, then silent reload |
| Light Scout | yes | once at launch only (text compare) | silent reload at launch |
| Rookery | yes | 2.5 s after load, on return, on reconnect, every 30 min | update bar with button |
| Civic Compass | yes | 3 s after open, on return, every 5 min | toast with Refresh |
| Pocket Shark | yes | at launch (guarded), 4 s after open, on return | prompt with Update, guarded launch reload |
| The Brew Deck | yes | 4 s after open, on return | prompt with Update |
| Side Boss | yes | 4 s after open, on return | prompt with Update |
| Gather | yes | 4 s after open, on return | prompt with Update |
| The Keep | yes (own checker) | 30 s after open, every 10 min, on return | refresh card, saves first |
| Knight School | yes | 4 s after open, on return | prompt with Update |
| All Thumbs (hub + 17 chapters) | yes | once at load | bar to tap |
| Pigment | yes | 4 s after open, on return | prompt with Update |
| Reframe | yes | 4 s after open, on return | prompt with Update |
| Star Stuff | yes | 4 s after open, on return | prompt with Update |
| Production Triangle | yes | 4 s after open, on return | prompt with Update |
| LiftSafe | yes | 4 s after open, on return | prompt with Update |
| Brick Breaker | yes | 4 s after open, on return | prompt with Update |
| SHARP | yes | 4 s after open, on return | prompt with Update |
| HARP | yes | 4 s after open, on return | prompt with Update |
| Nazca | yes | 4 s after open, on return, SW update | prompt with Update (plus old reopen toast) |
| The Upcard | yes | 4 s after open, on return | prompt with Update |
| Sudoku | yes | 4 s after open, on return | prompt with Update |
| Game Shelf (shelf.html) | yes | 4 s after open, on return | prompt with Update |
| Jigsaw | yes | 4 s after open, on return | prompt with Update |
| Five Letters | yes (badge only inside Settings) | 4 s after open, on return | prompt with Update |
| Build Log | yes | 4 s after open, on return | prompt with Update |
| Bloom | yes | 4 s after open, on return | prompt with Update |
| Two Cans (site) | yes | 4 s after open, on return | prompt with Update |
| Paper Wing | yes | 4 s after open, on return | prompt with Update |
| Camera | partial (text compare, reloads by itself) | once at launch | toast, then silent reload |
| The Brief | yes | 4 s after open, on return | prompt with Update, saves draft |
| The Department | yes | 4 s after open, on return | prompt with Update |
| The Watch | partial (text compare, reloads by itself) | once at launch, no guard | toast, then silent reload |
| Card games hub (cards.html) | no (toast) | none | none |
| Board games hub (boardgames.html) | no (toast) | none | none |
| 24 public shelf games (backgammon to war) | yes (7 card games only from inside Rules) | 4 s after open, on return | prompt with Update |
| Field Journal | partial (text compare, reloads by itself) | once per session at launch | toast, silent reload |
| Spectra | yes | 4 s after open, on return, guarded launch reload | prompt with Update |
| RoughCut | yes | 4 s after open, on return, SW update at launch | prompt; silent reload on Projects screen (Break 2) |
| Family shelf index (v88) | no (tap nothing, double tap QR) | SW update on focus and return (sees sw.js changes only) | "Shelf updated" pill |
| Astro Merge | no (toast) | none | none |
| Bloodstream | partial (reloads by itself, Break 4) | none | toast, then reload |
| Bot Lab | no (toast) | none | none |
| Buzz | no (status line) | none | none |
| Clump | partial (false latest offline, Break 7) | at launch, guarded | toast or silent reload at launch |
| Coloring Book | yes | 4 s after open, on return | prompt with Update |
| Creature Home | partial (false latest offline, Break 5) | once at launch | toast, silent reload |
| Creature Lab | partial (false latest offline, Break 6) | once at launch | toast, silent reload |
| Critter Garden | no (toast) | none | none |
| Daycare | yes | 4 s after open, on return, guarded launch reload | prompt with Update |
| Haunt Inc | yes (saves first) | 4 s after open, on return | prompt with Update |
| Jigsaw (shelf) | no (alert) | none | none |
| Marble Helpers | no (alert) | none | none |
| Bag of Marbles | no (alert) | none | none |
| Measure Up | no (toast) | browser sw.js re-check only (cache-first) | none |
| Nazca (shelf) | no (toast) | SW updatefound | toast "reopen", no button |
| Noodle | no (toast; hold opens diagnostics) | none | none |
| Oops Lab | no (toast, though a checker exists) | 1.5 s after load, every 5 min, on return (?check=, text compare) | silent reload at launch, then Update now banner |
| Pigment (shelf) | no (toast) | none | none |
| Puff Collection | no (hint line) | none | none |
| Smash (rageroom) | partial (false latest offline, Break 8) | at launch, no guard | toast, then silent reload |
| Heroes of Millbrook (rpg) | no (toast) | SW update at load | prompt pill |
| RPS | no (hidden status line) | none | none |
| Star Stuff (shelf) | no (toast) | none | none |
| Stick | yes | 4 s after open, on return | prompt with Update |
| Thumb Stack | no (toggles date) | none | none |
| Two Cans (shelf) | yes | 4 s after open, on return | prompt with Update |
| Dollhouse, Five Letters (shelf) | no badge | none | none |

## Fixed since last report (Dec 1 2026)
- All 25 Breaks from Dec 1: Software Update now really checks; the five cache wipers (Rookery, Side Boss, Spectra, RoughCut, Stick) only delete their own caches; HARP's missing songs panel; Chess in private mode; solo Code Breaker; Upcard's false "newest"; Pocket Shark and Daycare mid-game reloads; RoughCut precaches ffmpeg-audio.js; LiftSafe requires a name; Five Letters landscape and toasts; Jigsaw keeps pieces on rotate; Hearts/Spades/Euchre double tap; Rummy and Tonk go out on discard; Tonk rules in landscape; Go Fish has a computer player; Spectra's storage banner closes; Stick's Today card 3; Coloring Book keeps work; Haunt Inc landscape.
- Version badges: 62 now tap to check (was 0). Every site app except Weather, Camera, The Watch and the two hubs runs the v1 block, and every site service worker passes ?vc= straight to the network.
- Em dashes gone from Brew Deck, Rookery, Star Stuff, the 24 public shelf games and Two Cans shelf; Home and Rules pills 44px; Side Boss restore link 44px.
- Home card statuses now match LiftSafe, Upcard, Field Journal, RoughCut, Gather (six themes), Two Cans. Build Log is current through Dec 31.
- Also fixed: Sudoku landscape and storage-blocked Daily; Knight School landscape sheet and storage-blocked checkmarks; Brick Breaker and Bloom keep their state on rotate; SHARP timers and Listen cancel; Blackjack double pay and mid-hand Cash out; Shut the Box landscape footer; Snakes overshoot rules text.
- Still open from Dec 1: the Fix items above marked with the same files (Spectra Google Fonts, Creature Maker Google Fonts, shelf prompt only on sw.js changes, drifted copies, chess "Computer" for Black, grammar lines, Puff control bar, Marble Helpers landscape, Astro Merge hint, Bloodstream coach pill, shelf Nazca Shelf button, Measure Up overlaps, small badges).

## Could not test
- Tester froze partway on this machine (idle browser, no error, no loop found in the code; reviewers re-ran the same taps by hand with no hang): Civic Compass and All Thumbs first runs, Brief, site shelf, site home (both retries), cards hub, War and Hearts storage-blocked runs, Game Shelf index, Coloring Book, Creature Home, Creature Lab, Dollhouse, Five Letters, Marble Helpers, Oops Lab, Puff, RPS, Thumb Stack. Those sessions were covered by code reads and short direct Playwright checks instead.
- No GPU, so tap tests inconclusive: Pocket Shark (phone 5.0 s per tap, iPad 29.8; storage-blocked run did not finish), The Department (5.1 and 10.7), The Watch (8 to 10). Reviewed from code and screenshots.
- RoughCut editor: the test browser has no AAC encoder, so the editor was reviewed from code only.
- Jigsaw puzzle play and LiftSafe course: the tester cannot load a photo or type a name; reviewers drove both by script.
- Breaks 3 to 8 are from code reads, not a live run with the shelf worker installed; the sw.js behaviour behind 5 to 8 was checked line by line.
- Sound, camera, mic and GPU: none on the test machine. Game Shelf pages ran with all outside network blocked, so Firebase sync was not exercised (on purpose).
- Not on a home tile, so not tested: site measureup/, hiddenboard/, elly/, field-journal-mot/, lab/ pieces other than Bloom, the app/ pages, All Thumbs chapter pages (badges and links checked only), the Game Shelf's Arcade proof page, and roughly 55 Game Shelf games with no version badge.

# Per-app reviews

## Home break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape
Note: the tap test hung twice and a first run stopped when a random tap opened a trailer full screen (phone-2-after.png shows the RoughCut trailer in full screen). Only phone-1 and phone-2 exist, no report.json. Findings come from reading index.html plus those shots.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- Reframe card says a version the app does not have. APPINFO status is "v1.8.4, eight packs"; the app's badge, meta build and VC_CFG all say v1.8.3 · Dec 4, and no v1.8.4 file exists anywhere. Where: index.html:1006 (reframe/ entry) vs reframe/index.html:5. Fix: set the status to "v1.8.3, eight packs", or upload the v1.8.4 build if it exists.
- 13 of 32 cards still have no version in their status, so they cannot be checked against the badge: Civic Compass (CC 1.4.4), Knight School (v1.2.6), All Thumbs (v1.31.3), Pigment (v1.5.5), Star Stuff (v6.1.6), Production Triangle (v10.2.3), Brick Breaker (v1.3.2), Sudoku (v2.4.2), Game Shelf (v0.4.2), Jigsaw (v1.2.3), Five Letters (v1.2.4), Build Log (v1.26), Bloom (v1.2.1). Where: index.html:1006. Fix: put the badge number at the front of each status, like the other 19 cards.

### Improve (polish or feel)
- APPINFO still has a Build Log entry with no tile and no app/build-log.html share page. Nothing breaks today; a tile added later would get a 404 Share link. Where: index.html:1006.
- The Two Cans card says v0.22 (matches the site copy), but the Game Shelf copy is v0.23 · Dec 29, so the two copies have drifted again.
- A tall trailer opens straight into full screen on Play (index.html:1044). That is on purpose, but the card has no hint that it will go full screen.

### Not a problem (checked and cleared, one line each)
- Four version places match: footer v8.33 · Dec 31 (:614), #updBadge v8.33 (:670), About 8.33 (:712), Software Update v8.33 (:718); meta build (:5) and VC_CFG (:1599) say v8.33 · Dec 31.
- Settings > Software Update now runs a real check: runUpdCheck (:844-851) fetches the live page through VC.live (?vc=, no-store), compares numbers, offers "Update now", and says "Can't check right now" on failure. Last month's fixed "up to date" line is gone.
- The version block (:1600 on) is byte-for-byte the reference block; its regex reads v8.33 · Dec 31, the same as the footer.
- 19 cards with a version in the status all match their app badge (Weather v0.9, Field Journal v5.6, Light Scout, Rookery, Pocket Shark, Brew Deck, RoughCut v0.50, Side Boss, Gather, The Keep v0.56.3, LiftSafe, SHARP, HARP, Nazca, Upcard, Spectra v2.4, Two Cans, Paper Wing).
- Privacy wording: the card footer now says "your app data stays on your device" (:648), which is true. Settings > Privacy (:761) names GoatCounter, what it counts and that The Brief text is never sent.
- Flip button: links to department/ (exists, with department.js and three.min.js), 46x62 px, plain link with scripts off, falls back to the page itself if the frame has not loaded in 15 s, and will not steal the screen if a card or app was opened while loading (:1155-1235).
- Fullscreen: only the trailer Play button asks for it, after a tap; the test tool got stuck there, a phone user exits with the system control.
- Every tile has a card or opens directly (camera.html is the dock camera, handled at :1020). All 31 named cards have an app/ share page.
- No service worker on the home page; pull-to-refresh reload (:1339) only on a user pull.
- Storage wrapped with a memory fallback; no em dashes; fonts from fonts/fonts.css.

### Version check
Software Update and its big number tap to check: yes. The About number keeps the 7-tap Developer gag. Checks on its own 4 s after opening and on return (10 min gap); tells the user with the shared prompt and an Update button.

### External hosts
- gc.zgo.at and motbuchanan.goatcounter.com (anonymous counts, disclosed in Settings > Privacy).
- motbuchanan.github.io for Field Journal, RoughCut and Spectra frames and icons.
- github.com only through links the user taps.

### Since last month
- Fixed: Software Update fixed "up to date" line (now a real check).
- Fixed: #verNum2 now runs the check instead of the Developer gag.
- Fixed: footer "nothing leaves your device" wording.
- Fixed: LiftSafe and Upcard card versions (now v3.1.4 and v0.7.4, both match).
- Still open: Build Log entry with no tile or share page.
- Still open: cards with no version in the status (Civic Compass, Sudoku, Brick Breaker, shelf and more).
- New: Reframe card ahead of the app (v1.8.4 vs v1.8.3).

## Weather break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors, missing files or sideways scroll in any run. iPad ran at 3.7 s per tap (no GPU), under the 5 s line, so the tap test counts.

### Fix (real defect, not blocking)
- Tapping the badge compares builds as text, not numbers. Any difference, including an older copy from a stale server edge, says "Newer build found" and reloads. The launch check has the same test.
  Where: weather.html:2523 and 2534
  Fix: split both builds into numbers and act only when the live one is higher (copy newer() from the Version check v1 block).
- When the badge finds a newer build it reloads by itself 700 ms later. There is no "New version vY is ready" message with an Update button, and it never calls registration.update() or waits for the worker to swap. Nothing is lost (place and unit are saved), but it breaks the contract.
  Where: weather.html:2520 to 2526
  Fix: swap the custom checker for the Version check v1 block with VC_CFG={v:BUILD,badge:"#mbVer"}, or show the message with an Update button and only reload when it is tapped.
- If the page fetch works but the build line is missing (a captive portal or error page answering with 200), it says "You have the newest version." That is a false "latest".
  Where: weather.html:2508 and 2524
  Fix: treat a missing build as a failed check and show "Can't check right now".
- The check fetches location.pathname with no ?vc= cache breaker, so a cached copy at the server edge can answer.
  Where: weather.html:2512
  Fix: fetch location.pathname + "?vc=" + Date.now() with cache:"no-store". The worker already passes any non-listed URL straight to the network.
- It checks on its own only once at launch. Coming back to the app (visibilitychange) and a long open session never check again.
  Where: weather.html:2528 (bustStaleCopy only), 2549 (onVisibilityChange has no check)
  Fix: a quiet check a few seconds after opening and on return to the front that shows the Update message when newer, as the v1 block does.

### Improve (polish or feel)
- The check has no timeout. On a stalled connection the "Checking" toast fades after 2.6 s and nothing follows. Add an 8 s abort and say "Can't check right now". weather.html:2512
- The launch reload fires whenever its fetch returns, which on a slow line can be after the user has started dragging the sky. Skip it if the fetch takes longer than a couple of seconds. weather.html:2533

### Not a problem (checked and cleared, one line each)
- Version agrees: meta build v0.9 · Dec 27 2026, badge v0.9 · Dec 27, worker cache weather-v0.9, home APPINFO "v0.9, installable".
- Badge is 107x32 with an invisible ::after that brings the tap area to 48 px tall (line 191).
- Worker deletes only weather- caches and lets the version check and forecast calls go to the network untouched.
- localStorage read and write are in try/catch with an in-memory copy (lines 1029 to 1044); the launch-loop guard also works with storage blocked (?v= check, line 2531).
- Offline tap says "Could not check. No connection.", never a false latest.
- Fonts from the site's fonts/ folder. No em dashes. No sound code.
- "Could not reach the weather service" in the screenshots is the blocked hosts on the test machine.
- Portrait and landscape screenshots: nothing cut off, badge clear of controls.

### Version check
Badge taps to check: partial (checks, but text compare, no Update button, reloads itself) / Checks on its own: once at launch, silent one-time reload / Tells user how: toast then automatic reload.

### External hosts
- api.open-meteo.com (forecast) and api.weather.gov (US alerts, town names): on open, for the saved place or Akron.
- geocoding-api.open-meteo.com: only when the user searches a place.
- All three are disclosed in the app's fine print and in the home page Settings > Privacy. Location is only read on tap and rounded first.

### Since last month
New app, no entry in the Dec 1 report.

## Light Scout break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors, missing files or sideways scroll. Fit check 0 problems.

### Fix (real defect, not blocking)
- The launch check still compares builds as text (m[1] !== BUILD) and still uses ?cb=. An older copy from a stale server edge triggers a silent reload onto the older number.
  Where: lightscout/index.html:1719 to 1724
  Fix: reload only when the live number is higher (window.VC.newer(m[1], BUILD)) and use ?vc=.
- VC_CFG has auto:false, so the v1 block never checks on its own, and the app's own check runs only once at launch. Coming back to the app never checks.
  Where: lightscout/index.html:1731
  Fix: drop auto:false (let the block check 4 s after opening and on return to the front), or keep the launch reload and add a visibilitychange check that calls VC.check quietly.

### Improve (polish or feel)
- The badge is fixed bottom right and still sits on page content. In landscape it covers the "midnight" label under the time strip; in portrait it sits on the key text. Give the page bottom padding the height of the badge. lightscout/index.html:47
- Badge tap area is 32 px plus an 8 px ::before, about 40 px. Mot's standard is 44. lightscout/index.html:321
- Leaflet and OpenStreetMap attribution links are 11 px tall (tiny_tap_targets). They are library credits; padding them would help.
- The home page Settings > Privacy names only Weather as talking to outside services. Light Scout loads map tiles from OpenStreetMap and Esri on its own. Add a line there.

### Not a problem (checked and cleared, one line each)
- Version agrees: meta build 0.7.6 · Dec 9, badge v0.7.6 · Dec 9, VC_CFG, home APPINFO "v0.7.6".
- Badge tap runs the standard v1 block (identical to brickbreak): online "You have the latest (0.7.6 · Dec 9)", offline "Can't check right now".
- The regex reads 0.7.6 from meta build, the same number the badge shows.
- No service worker, so no cache name to check; Update falls back to a reload.
- localStorage probed and wrapped (lines 705 to 710); storage-blocked run keeps working with a banner.
- sessionStorage in the launch check sits inside the promise chain, so blocked storage just skips the reload, no loop.
- Fonts from ../fonts, Leaflet local. No em dashes. No sound.
- "Left the app" lines are the home link and the attribution links; chrome-error pages are blocked hosts.
- gc.zgo.at came from the home page after the test tapped home.

### Version check
Badge taps to check: yes (v1 block) / Checks on its own: once at launch, fetch with ?cb= and text compare / Tells user how: silent one-time reload at launch; nothing on return to the front.

### External hosts
- tile.openstreetmap.org: street tiles, on its own when the map shows (line 661).
- server.arcgisonline.com: satellite tiles, on its own when Satellite is on (line 662).
- nominatim.openstreetmap.org: place search, only on Find (line 1256). The typed place is sent.
- www.openstreetmap.org, leafletjs.com: links, only on tap.

### Since last month
- Fixed: badge tap now checks for a newer version (v1 block).
- Still open: launch check compares as text and uses ?cb=.
- Still open: badge sits over page content.
- Partly fixed: badge grew from 23 px to about 40 px tall, still under 44.
- Not rechecked in screenshots: text selection on rapid taps.

## Rookery break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors, missing files or sideways scroll. Fit check 0 problems.

### Fix (real defect, not blocking)
- With storage blocked the app says nothing. A collector can check off birds, set doubles and log money, and it all vanishes on close.
  Where: rookery/index.html:440 to 443 (saveState falls back to mem silently)
  Fix: when the save throws, show a one-line notice with a Backup button, like Light Scout and Gather do.

### Improve (polish or feel)
- With storage blocked the welcome guide never shows: localStorage.getItem throws inside the try and the catch skips showGuide. rookery/index.html:1021 to 1023. Show the guide when storage is unavailable.
- Bird name links are 27 px tall and eBay / sold links 27 to 28 px (tiny_tap_targets). rookery/index.html:168. Pad to 44 px.
- Badge is 95x32, under 44 px. rookery/index.html:168

### Not a problem (checked and cleared, one line each)
- Version agrees: meta build v1.15.3 · Dec 9, badge, VC_CFG, worker cache rookery-v1.15.3, home APPINFO "v1.15.3, installable".
- Badge tap runs the standard v1 block: online "You have the latest (v1.15.3 · Dec 9)", offline "Can't check right now".
- Both readers agree: the block reads meta build, the app's own check reads the badge text; same number.
- Own check (auto:false on the block): 2.5 s after load, on return to front (15 s throttle), on reconnect, every 30 min; compares numbers; shows the update bar; reload only on tap (lines 941 to 982).
- Update: worker skipWaiting()s on install and answers SKIP_WAITING; pages are network-first with no-store, so the reload lands the new build. State is saved on every change.
- Worker now deletes only rookery- caches (sw.js:20) and lets ?vc= go to the network (sw.js:31).
- No em dashes in visible text (title now uses a colon). No Google Fonts, no sound.
- New-tab lines are the Google and eBay links, expected.

### Version check
Badge taps to check: yes (v1 block) / Checks on its own: 2.5 s after load, on return to front, on reconnect, every 30 min / Tells user how: update bar with "Rookery vX is ready. Tap to update".

### External hosts
Nothing on its own. Only on tap: www.google.com (bird lookup), www.ebay.com (for sale and sold searches).

### Since last month
- Fixed: worker no longer deletes other apps' caches.
- Fixed: badge tap now checks for a newer version.
- Fixed: em dashes in the title and notes are gone.
- Still open: no notice when storage is blocked (moved up to Fix, data loss is silent).
- Still open: welcome guide skipped with storage blocked.
- Partly fixed: tap targets grew (badge 18 to 32 px, links 14 to 27 px), still under 44.

## Civic Compass break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape
Runs finished (158, 52 and 37 steps) with no crashes, console errors or failed requests. The freeze noted on the machine did not stop these sessions from reporting.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- Home screen card still has no version: APPINFO status is "Installable, works offline" while the app is CC 1.4.4 · Dec 8. Where: index.html:1006 (civic-compass/ entry). Fix: "CC 1.4.4, installable, works offline".
- Election Day card's calendar button is 30x30 px (report.json tiny_tap_targets). Where: civic-compass/index.html:860 (padding:4px on the .editpen button). Fix: min-width and min-height 44px.
- The version badge is 122x32 px, under Mot's 44. Fix: min-height:44px on .mb-ver.

### Improve (polish or feel)
- The app's own auto check (index.html:2216-2233) reloads with a plain location.reload() from a 60 s toast. It works because the worker is network-first, but it skips the contract's registration.update, skipWaiting and "close and reopen" note. Consider calling VC.update(latest) from the Refresh button instead.
- The worker caches nothing at install, so "works offline" only holds from the second visit. Precache ./ in the install step. Where: sw.js:2.
- The worker stores any GET response, including 404s. Where: sw.js:13. Fix: only put when r.ok.
- The Refresh prompt shares the single #toast, so any other toast in the next 60 s replaces it (index.html:1613).
- Source comment still says CC 1.3 · Nov 3 (index.html:545).

### Not a problem (checked and cleared, one line each)
- The service worker does let ?vc= through: sw.js:10 returns early for vc, nc, cb, check, upd and _ query strings, so checks always go to the network and are never stored.
- sw cache name civic-compass-cc1.4.4 matches the badge; activate deletes only civic-compass-* caches.
- Badge shows number and date (CC 1.4.4 · Dec 8). Version block regex reads CC 1.4.4 · Dec 8 2026, same number.
- vcheck: tap online "You have the latest (CC 1.4.4 · Dec 8 2026)", offline "Can't check right now".
- Own check compares numbers through VC.newer now, skips while a canvass session is running, and only reloads on a tap.
- Storage wrapped with an in-memory fallback; storage-blocked run clean.
- Key dates roll forward: Election Day Tue Nov 2 2027 showing 305 days.
- No em dashes, fonts from ../fonts/fonts.css, no sound.

### Version check
Badge taps to check: yes (shared block). Checks on its own 3 s after opening, on return to the front and every 5 min (own checker, number compare); tells the user with a toast and Refresh button.

### External hosts
None on their own. gc.zgo.at in the phone run came from the home page after the tester tapped "home". Government sites (akronohio.gov, summitoh.net, ohiosos.gov and others) open only when the user taps a link.

### Since last month
- Fixed: badge shows a date.
- Fixed: badge taps to check (was a toast).
- Fixed: number compare instead of string compare.
- Fixed: worker no longer stores every check URL (?_= and ?vc= pass straight through).
- Still open: home card status has no version.
- Still open: calendar button and badge under 44 px.
- Still open: nothing precached at install; Refresh prompt shares the toast; CC 1.3 comment.

## Pocket Shark break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Test note: the phone run was 5.0 s per tap (borderline, 14 steps, no crashes or console errors). The iPad run was 29.8 s per tap, so that tap test is INCONCLUSIVE (no GPU). The storage-blocked run never finished (timed out at 300 s with no report). For iPad and storage blocked I read the code instead.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- The update prompt can show up in the middle of a rack, and tapping Update throws the game away. The automatic check runs 4 s after opening and every time the app comes back to the front, whatever G.phase is. VC_CFG has no save hook, and games in progress are never saved (only cfg, story, career and seenIntro are). Where: index.html:4420 (VC_CFG), :4459-4471 (update), :4496-4497 (auto). Fix: while G.phase is not 'menu', hold the prompt until the player is back on the menu. Or add `save:` to VC_CFG and word the prompt "Update after this rack".

### Improve (polish or feel)
- In phone landscape the version badge still sits on the right end of Ruth Castellanos's card (phone-3-landscape). The Dec 8 fix only moves it in portrait. Where: index.html:161 and :334. Fix: apply the top placement in landscape too, or pad the menu's bottom edge.
- The badge is 110x32 px (the ::before extension takes the tap area to about 40 px), under Mot's 44 px rule. Where: index.html:161, :334. Fix: min-height:44px.
- about.html's changelog still stops at v1.3.3 and says "updated Oct 24, 2026", while the app is v1.3.8 · Dec 9. Where: about.html:99, :161. Fix: add the v1.3.4 to v1.3.8 lines and bump the date.
- sw.js has the version-check bypass twice (lines 21 and 25). It does no harm, but delete one.

### Not a problem (checked and cleared, one line each)
- Launch reload is now safe: it runs only from the menu, only within 6 s of opening, only onto a higher number, once per version (index.html:3583).
- The tap check passed the harness online ("You have the latest (v1.3.8 · Dec 9)") and offline ("Can't check right now").
- The regex reads meta build "v1.3.8 · Dec 9", which matches the badge, VC_CFG, the SW cache name pocketshark-v1.3.8 and APPINFO "v1.3.8, installable".
- The service worker lets ?vc= and ?cb= go straight to the network and deletes only old pocketshark-* caches.
- Storage: the store wrapper keeps an in-memory copy (index.html:1418-1419). The sessionStorage call in the launch guard sits inside try.
- Sound: the AudioContext is created only after a shot. Nothing plays on its own.
- Fonts come from ../fonts/. 0 em dashes in index.html, about.html and sw.js.
- In phone portrait the badge now sits at the top right, clear of the Install button (phone-1-load).

### Version check
Badge taps to check: yes (Version check v1) / Checks on its own: at launch, 4 s after opening and on return to the front / Tells user how: prompt with an Update button, plus a guarded one-time silent reload at launch.

### External hosts
None contacted in any run. motbuchanan.com appears only in the about.html meta tags.

### Since last month
- Fixed: the badge now taps to check (v1 block, index.html:4420).
- Fixed: the launch check can no longer reload mid-game, and it compares numbers (index.html:3579-3586).
- Fixed: check URLs are no longer cached by the SW (sw.js:21, 25).
- Fixed: checks on return to the front.
- Fixed: the badge no longer covers the Install button in portrait.
- Still open: the badge covers a player card in landscape.
- Still open: the about.html changelog and date.

## The Brew Deck break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors, missing files or overflow. Abandon run asks first.

### Fix (real defect, not blocking)
- A brew run in progress is not saved, and the update prompt can pop up mid-run (the block checks 4 s after opening and on return to the front). Tapping Update reloads and the run is gone, with no warning. save() stores XP, runs and batches, but not state.sim, and VC_CFG has no save hook.
  Where: brewdeck/index.html:2262 to 2264 (save skips sim), 5671 (VC_CFG)
  Fix: save state.sim in save() and restore it on load, or set VC_CFG.save / wrap Update so it confirms "This ends your brew run" while state.sim.phase is not 'pick'.

### Improve (polish or feel)
- Help text still says "Tap the version badge ... to confirm which build you are running". It now checks for updates; say so. brewdeck/index.html:4652
- showVersionToast() is dead code now that the stamp runs the check. Delete it. brewdeck/index.html:2473
- The stamp has no visible "tap to check" cue. A small caption under it would help.

### Not a problem (checked and cleared, one line each)
- Version agrees: meta build v6.2.5 · Dec 9 2026, APP_VERSION 6.2.5, stamp, VC_CFG, worker cache brewdeck-v6.2.5, home APPINFO "v6.2.5, installable".
- Stamp tap runs the standard v1 block: online "You have the latest (v6.2.5 · Dec 9 2026)", offline "Can't check right now". Stamp is 147x147.
- Regex reads 6.2.5 from meta build, same as the stamp.
- Worker lets ?vc= (and cb, nc and others) go to the network unstored, deletes only brewdeck- caches, answers SKIP_WAITING.
- No em dashes left anywhere in the file (235 last month).
- "Skip intro" is now min-height 44 px (line 1202).
- localStorage read and write in try/catch (lines 2248 to 2264). Fonts local, no sound.
- Phone, iPad, landscape: nothing cut off.

### Version check
Badge taps to check: yes (v1 block on the stamp) / Checks on its own: 4 s after opening and on return to the front / Tells user how: toast with Update button.

### External hosts
None. No external requests in any run.

### Since last month
- Fixed: em dashes removed.
- Fixed: stamp tap now checks for a newer version.
- Fixed: worker no longer caches version-check requests.
- Fixed: "Skip intro" tap target.
- Still open: help line about the version badge (now Improve).
- Still open: no visible tap cue on the stamp.

## Side Boss break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors, missing files or overflow. Backup restore and Start over both ask first.

### Fix (real defect, not blocking)
- The version badge is a 142x25 px span, far under the 44 px standard, and it is the only way to check by hand.
  Where: sideboss/index.html:29 (header .ver) and 305
  Fix: give header .ver min-height:44px with display:inline-flex;align-items:center, or an invisible ::after like weather.html:191.

### Improve (polish or feel)
- The badge is a span with no role or tabindex (VC_CFG badge:null, so the block does not add them). A keyboard user cannot reach it. Make it a button. sideboss/index.html:305
- version.json is no longer read but is still shipped and precached (sw.js:3), a second version to forget. Drop it from the folder and the worker list.
- var BUILD still says "Dec 4 2026" while the build is Dec 9. It is unused; delete it. sideboss/index.html:448

### Not a problem (checked and cleared, one line each)
- Version agrees: meta build v0.8.4 · Dec 9 2026, badge, VER 0.8.4 / 2026-12-09, VC_CFG, worker cache sideboss-v0.8.4, version.json, home APPINFO "v0.8.4, installable".
- How the badge checks: the page-wide click handler sends #verBadge taps to versionTap() (line 957), which opens the version card, shows "Checking for updates...", calls VC.live() (fetch ?vc= no-store, meta build regex) and compares with VC.newer.
- Card says "You have the latest (v0.8.4 · Dec 9 2026)", "New version vY is ready." with Update now, or "Can't check right now" offline. Never a false latest.
- Update now calls VC.update (registration.update, SKIP_WAITING, reload on controllerchange, close-and-reopen note) and no longer wipes other apps' caches (line 968).
- Checks on its own: VC_CFG has no auto:false, so the block checks 4 s after opening and on return to the front, and shows its Update toast only when newer.
- Worker lets ?vc= (and ts) go to the network unstored, deletes only sideboss- caches.
- "Restore a backup" is now 123x44.
- localStorage wrapped with in-memory S (lines 523, 524). No em dashes, no Google Fonts, no sound.

### Version check
Badge taps to check: yes (own card driven by the v1 block) / Checks on its own: 4 s after opening and on return to the front / Tells user how: toast with Update button.

### External hosts
None. Only its own page is fetched for the version check.

### Since last month
- Fixed: compares by number and reads the live page, not version.json.
- Fixed: Update no longer deletes every cache on the site; uses registration.update and controllerchange.
- Fixed: checks on its own after opening and on return.
- Fixed: worker no longer stores version-check requests.
- Fixed: "Restore a backup" is 44 px tall.
- Fixed: wording now "You have the latest (...)" and "Can't check right now".

## Gather break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors, missing files or overflow. Storage-blocked run shows the warning with Save backup.

### Fix (real defect, not blocking)
None confirmed.

### Improve (polish or feel)
- Badge date still has no year ("v0.8.4 · Dec 9"). It is a real date, so no longer a Fix, but "Dec 9 2026" reads clearer across a year change. gather/index.html:5, 433, 445, 1756
- Badge tap area is 32 px plus an 8 px ::before, about 40 px. gather/index.html:303
- With storage blocked on the hosted site, "Open the web copy" opens the same blocked page in a new tab. Show it only for the downloaded-file case (storageOK true). gather/index.html:730
- navigator.serviceWorker.register("sw.js") has no .catch; the try does not catch a rejected promise. Add .catch(function(){}). gather/index.html:1753
- The vcheck harness saw the badge at 0x0 on load: the first-visit About sheet hides it (line 235). Expected, just noting why.

### Not a problem (checked and cleared, one line each)
- Version agrees: meta build v0.8.4 · Dec 9, VERSION, badge, VC_CFG, worker cache gather-v0.8.4, home APPINFO "v0.8.4, six themes, one device".
- Badge tap runs the standard v1 block: online "You have the latest (v0.8.4 · Dec 9)", offline "Can't check right now".
- Checks on its own 4 s after opening and on return to the front (no auto:false); Update waits for the tap; state saves on every change (line 587).
- Worker lets ?vc= go to the network, deletes only gather- caches, network-first.
- localStorage probed, wrapped, in-memory fallback (lines 583 to 587, 629).
- "+ New", "About Gather" and the occasion chip no longer show as tiny targets; screenshot shows them large.
- Canvas pauses when hidden. No em dashes, fonts from ../fonts, no sound.
- Portrait and landscape: badge clears the tab bar (bottom 76 px) and content.

### Version check
Badge taps to check: yes (v1 block) / Checks on its own: 4 s after opening and on return to the front / Tells user how: toast with Update button.

### External hosts
None contacted. One link, "Open the web copy" to motbuchanan.com/gather/, shown only in the storage warning.

### Since last month
- Fixed: badge tap now checks for a newer version.
- Fixed: home APPINFO now says six themes.
- Fixed: small tap targets on + New, About Gather, occasion chip.
- Still open: badge date has no year (downgraded to Improve).
- Still open: "Open the web copy" shown on the hosted page.
- Still open: service worker register has no .catch.

## The Keep break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

All three runs moved at normal speed (phone 1.25 s per tap; iPad and storage blocked not slow), so the tap test counts. No crashes, console errors, missing files or sideways scroll.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- The badge can say "You have the newest" when it is not true. Say someone taps refresh, the newer build does not come through (a stale copy somewhere), and the old page reloads. updCheck then returns false for that version, because it matches keep_upd_tried, and the badge shows "You have the newest (v0.56.3)" while the live page is newer. Where: index.html:8601 (the v===updTried() check), shown at :8351. Fix: return a separate value in that case and show "vY is out but did not load. Close the app fully and open it again."

### Improve (polish or feel)
- The badge pill is 116x23 px (flagged in report.json). The ::after inset of -9px takes the tap area to about 134x41, just under 44. Where: index.html:32-33. Fix: inset:-11px or min-height:44px.
- The first automatic check comes 30 s after opening; the contract says a few seconds. Where: index.html:8611. Fix: 5000.
- keep-about.html still says "updated Nov 22, 2026", but the build is v0.56.3 · Dec 4. Where: keep-about.html:80.
- In phone landscape, the "Pick any, or none. Your parents keep the keep there." line on "Who are you?" sits under the faded edge of the Back/Begin bar (phone-3-landscape). It can still be read, but add bottom padding equal to the bar height.

### Not a problem (checked and cleared, one line each)
- A badge tap now shows "Checking for a newer Keep..." and then "You have the newest (v0.56.3 · Dec 4)", the refresh card, or "Can't check right now" when offline (index.html:8347-8351).
- It reads meta keep-version by number (verNum), with a fresh ?check= address and cache:'no-store' (index.html:8590-8601).
- No reload without asking. The refresh card waits while a chat or card is open, and saves the journal before reloading (index.html:8602-8608).
- There is no worker to update: the page registers none, and sw.js only cleans up and unregisters itself. Nothing intercepts ?check=.
- Version agrees: meta keep-version, the badge, and APPINFO "v0.56.3, develops live".
- Storage: all reads and writes are in try/catch, and the storage-blocked run played normally.
- Sound is generated in code and starts off. The runs tapped sound off/on with no errors.
- Fonts come from ../fonts/. 0 em dashes in index.html, keep-about.html, render-*.js and village-iso.js.
- The film-mode HUD problem from last month did not show up this month (phone-2-after is on the intro card).

### Version check
Badge taps to check: yes (its own KeepUpdate checker, meets the contract apart from the Fix above) / Checks on its own: 30 s after opening, every 10 min, and on return to the front / Tells user how: refresh card with "refresh" and "not now", saving first.

### External hosts
None contacted. motbuchanan.com appears only in meta and link tags.

### Since last month
- Fixed: a badge tap now runs KeepUpdate.check(), with Checking, latest and "Can't check right now" messages.
- Fixed: the check failure is no longer swallowed (it returns null).
- Still open: the badge tap target is just under 44 px (better than 122x23).
- Still open: the 30 s first check.
- Still open: the keep-about.html date.

## Knight School break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- Pass and Play turns into a game against the computer if a level was ever picked. Two friends start Pass and Play, White moves, and the computer answers for Black at the saved level, so player 2 never gets a turn. The message even says "Computer holds Black (L4)". Confirmed in a browser: ks_bot_level=4 saved, reload, Pass and Play, Start, e2-e4, the computer replied. Where: knightschool.html:280-281 (start() writes "0" straight to localStorage but never resets the live botLevel, which was read once at :920). Fix: in start() replace the localStorage line with `window.__chess.level(0); LS.set("ks_bot_level",0);` (or set botLevel=0 and call lvLabel() in the newGame callback at :1450 when the pair is two people).

### Fix (real defect, not blocking)
- Storage blocked: Pass and Play names and Stats records still read and write localStorage directly with no memory copy, so Stats shows "No finished games yet" even right after a game, and names reset. Where: knightschool.html:245, 280, 290-291, 317. Fix: route these through the LS wrapper at :898 (it already keeps an in-memory copy).
- Update mid-game throws away the current game. The auto check can pop "New version is ready" during play (4 s after opening, or on return to the app) and Update reloads with no save and no warning. Where: knightschool.html:1498 (VC_CFG has no save). Fix: add "Your current game will end" to the prompt for this app, or save the position (FEN) in a VC_CFG save function and restore it on load.

### Improve (polish or feel)
- Text inside the vs Computer sheet still turns blue-selected on quick taps (phone-2, landscape shots). Only buttons have user-select:none (:71). Fix: add `.ov{user-select:none;-webkit-user-select:none}` at :47.
- Rules text reads "vs Computer: levels 1, 10" and "Coach, how to use it", leftovers from swapping out dashes; "1, 10" reads as two levels. Where: knightschool.html:1471, 1473. Fix: "levels 1 to 10", "Coach: how to use it".
- Stats puts player names into innerHTML without escaping (:317 onward). Only affects your own device, but a name with < in it breaks the Stats sheet. Fix: escape names or build rows with textContent.
- Version badge hit area is about 40px tall (32px plus the ::before extension). Mot's standard is 44px. Where: :165. Fix: min-height:44px.

### Not a problem (checked and cleared, one line each)
- No crashes, console errors or missing files in phone, iPad or storage blocked runs; 0 tiny tap targets.
- Landscape vs Computer sheet now scrolls (overflow-y:auto plus flex-start under 520px tall, :47-48).
- Learn checkmarks now survive storage blocked within a session (LEARN_MEM at :1266-1267).
- No em dashes in source or visible text. Fonts from fonts/fonts.css, no Google Fonts.
- Sound only after a tap; mute respected. No service worker.
- Badge v1.2.6 · Dec 9 matches meta build and VC_CFG. Home card status has no version number, so nothing to mismatch.

### Version check
Badge taps to check: yes (standard v1 block, online "You have the latest", offline "Can't check right now") / Checks on its own: 4 s after opening and on return to the front, at most every 10 min / Tells user how: prompt with Update and Later.

### External hosts
None. Only its own page is fetched for the version check.

### Since last month
- Fixed: landscape vs Computer sheet cut off and unscrollable.
- Fixed: badge tap only toasted; now a real check.
- Fixed: Learn checkmarks lost with storage blocked.
- Still open: pair names and Stats records with storage blocked (:245, :290).
- Still open: blue text selection in overlays; badge under 44px.

## All Thumbs break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape
Runs finished (156, 51 and 40 steps) with no crashes, console errors, failed requests or tiny tap targets. Chapter pages were read, not tap tested.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- The hub and all 17 chapter pages never re-check on return to the front. They set auto:false on the shared block and run their own check only once at load. Someone who keeps a chapter open in a tab all week never hears about a new build until they reload. Where: allthumbs/index.html:509 and :513 (visibilitychange only re-renders progress); each chapter's own check() is called once, for example git-basics.html:1571. Fix: drop auto:false from VC_CFG so the shared block checks on return, or call checkUpdate(false) in the visibilitychange handler.

### Improve (polish or feel)
- The own load-time check still uses ?nc= rather than ?vc= (index.html:497, chapters like git-basics.html:1567). Harmless with no service worker, but one name everywhere is easier to keep straight.
- On phone the "You have the latest" box sits over the chapter card's Start button until OK is tapped (phone-2-after.png). It is the shared box; fine, but the OK is the only way out.
- The own update bar loads the new copy with location.replace and no "close and reopen" note. Chapter quiz progress is in storage so nothing is lost.

### Not a problem (checked and cleared, one line each)
- Badge tap runs the shared check (the block's capture listener stops the old checkUpdate(true)); vcheck online "You have the latest (v1.31.3 · Dec 9)", offline "Can't check right now".
- Own auto check now compares numbers through VC.newer, not string inequality.
- Every chapter has the v1 block; each badge matches its meta build and VC_CFG (actions v0.5.2, agents v0.4.2, api v0.4.2, break v0.4.2, browser v3.3.2, computer v3.4.2, data v0.4.2, debug v0.4.2, edit-cut v0.4.3, firebase v0.6.2, git v3.3.3, hosting v1.0.2, internet v3.3.3, linux v3.3.4, models v0.4.2, python v3.4.2, shelf-dissected v0.4.2), all with a date.
- Every local link and image in the hub and chapters resolves; chapter Back links go to index.html.
- Editing course now links https://motbuchanan.github.io/roughcut/ (edit-cut.html:272), the same address as the home screen.
- Home card says "16 chapters built, still growing"; the hub shows 16 chapters, matching.
- Storage reads in try/catch; storage-blocked run shows 0% everywhere with no errors.
- No em dashes, no Google Fonts, no service worker, no sound.

### Version check
Badge taps to check: yes (hub and chapters). Checks on its own: once at load (own checker, number compare), not on return. Tells the user with a "Newer version is up" bar, tap to load.

### External hosts
None contacted at runtime. RoughCut (motbuchanan.github.io) only through a link the user taps.

### Since last month
- Fixed: string compare (now VC.newer).
- Fixed: tap shows "Checking..." and uses ?vc= through the shared block.
- Fixed: home card chapter count.
- Fixed: editing course RoughCut address.
- Still open: no re-check on return to the front.

## Pigment break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors, missing files or overflow in any run.

### Fix (real defect, not blocking)
None confirmed.

### Improve (polish or feel)
- The fixed badge still covers the right end of the last sticker row on Mine (phone-2) and sits on content in landscape (phone-3). Where: pigment.html:51 (bottom 78px). Fix: add bottom padding to the scroll area equal to badge height plus 8px.
- Old badge handler still says "v1.5.5 loaded" (pigment.html:1794). It never shows because the check block stops the click first, but it is dead code. Fix: delete the line.
- Landscape phone: header plus tab bar take almost half the height, leaving a short strip for content (phone-3). Fix: shrink header padding under 520px tall.
- Color blind lens chips scroll sideways with a hidden scrollbar and no edge fade, so the last chip looks cut off. Where: pigment.html:103-104. Fix: mask-image fade at the right edge, or flex-wrap.
- Badge hit area about 40px tall; standard is 44px. Where: :265.

### Not a problem (checked and cleared, one line each)
- Storage: one in-memory object with guarded load and save (:1335-1337); storage blocked run worked, 0 errors.
- Sound is off until the user turns it on; speech only on a tap (:1552, :1979).
- 0 tiny tap targets; chips are min-height 44px.
- No em dashes. No horizontal overflow at any size. Fit check 0 problems.
- Fonts from fonts/fonts.css. No service worker.
- Badge v1.5.5 · Dec 8 matches meta build, VERSION const and VC_CFG. Home card "Complete, ideas queued" has no number to mismatch.

### Version check
Badge taps to check: yes (standard v1 block, online "latest", offline "Can't check right now") / Checks on its own: 4 s after opening and on return to the front / Tells user how: prompt with Update and Later.

### External hosts
None.

### Since last month
- Fixed: badge tap only toasted; now a real check.
- Still open: badge covers content near the tab bar.
- Still open: lens chips look cut off with no fade.
- Still open: badge tap area under 44px.

## Reframe break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors, missing files or overflow; works with storage blocked.

### Fix (real defect, not blocking)
- Home card and detail page say v1.8.4, but the live app is v1.8.3 · Dec 4 everywhere (badge, footer, meta build, VC_CFG, SW cache reframe-v1_8_3). Either a v1.8.4 build never got uploaded, or the card was bumped by mistake. Where: index.html:1006 (APPINFO "reframe/" status "v1.8.4, eight packs") and app/reframe.html:70. Fix: if v1.8.4 exists, upload reframe/index.html and sw.js; if not, set both to "v1.8.3, eight packs".
- Small tap targets still under 44px: "Report it" link 44x12px, help "?" 26x28px, pack button 57x28px, issues chip 71x32px, version badge 88x28px. Where: reframe/index.html:45 (.badge style), 152 (header chips), 227 (Report it). Fix: min-height:44px on .badge and the report link, with padding to match.

### Improve (polish or feel)
- The tour card stays open behind the pack picker when "Change field pack" is tapped mid-tour (phone-3-landscape shows both). Fix: end or hide the tour when the pack sheet opens.
- SW comment still says "Bump CACHE on every reframe.html change"; the file is index.html. Where: reframe/sw.js:2.
- The SW fetch handler checks for ?vc= twice (sw.js:27 and :30). Harmless; drop one.
- After Update, the reload URL (?v=1.8.x) gets stored as a new cache entry by the network-first page branch, so old copies pile up inside the current cache until the next version. Fix: store the page under './index.html' instead of req.
- Home and detail page say "one file", but Reframe is a folder with a service worker, manifest and icons. Also APPINFO files lists only index.html.

### Not a problem (checked and cleared, one line each)
- Storage: store helper in try/catch (:833-834); values are read once at launch and held in variables, so the app works for the whole session with storage blocked (the welcome shows each launch).
- SW deletes only caches starting with reframe- that are not its own; cache name matches v1.8.3.
- SW lets ?vc= requests go straight to the network (sw.js:27, 30).
- SW skipWaiting on install with clients.claim, but the page only reloads from the Update button; no mid-session reload.
- No em dashes; system fonts only, no Google Fonts; no sound.
- Landscape and iPad: nothing cut off; fit check 0 problems.

### Version check
Badge taps to check: yes (standard v1 block on #badge, online "latest", offline "Can't check right now") / Checks on its own: 4 s after opening and on return to the front / Tells user how: prompt with Update and Later; Update runs registration.update, SKIP_WAITING, reload on controllerchange.

### External hosts
None contacted. "Report it" and one other link open a mailto: to the builds address; nothing is sent unless the user sends it.

### Since last month
- Fixed: badge had no date (now v1.8.3 · Dec 4).
- Fixed: badge tap only toasted; now a real check with update path.
- Fixed: SW now lets ?vc= go to the network.
- Still open: small tap targets (Report it, ?, pack, issues chip, badge).
- Still open: SW comment names reframe.html.
- New: home card says v1.8.4, app is v1.8.3.

## Star Stuff break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors or missing files in any run.

### Fix (real defect, not blocking)
- Update mid-run drops the current run. The auto check can pop "New version is ready" 4 s after opening or on return to the app, and Update reloads without banking the run in progress (only stars, upgrades and skins are in the save). Where: starstuff.html:2816 (VC_CFG has no save). Fix: add a VC_CFG save that banks the current run's stars (or pauses and warns "your current run will end").

### Improve (polish or feel)
- Menu and shop text still gets blue-selected on quick taps (phone-2, landscape). No user-select rule in the file. Fix: `body{-webkit-user-select:none;user-select:none}` (inputs excepted).
- Old badge handler still toasts "v6.1.3 loaded", a stale number. It never shows because the check block stops the click first, but delete it. Where: starstuff.html:2605.
- On phone the badge sits right beside the shop's CLOSE button (phone-2). Where: :20. Fix: lift the badge while a sheet is open, as Pigment does.
- Badge hit area about 40px tall; standard is 44px. Where: :162.

### Not a problem (checked and cleared, one line each)
- Storage: sget and sset in try/catch with an in-memory copy (:309-310); storage blocked run played and opened the shop.
- Audio context is created only from a tap; nothing plays on its own.
- Shop buttons correctly disable when stars are short (renderShop, :2078).
- No em dashes anywhere in source (last month's six are gone).
- VERSION const now matches the badge (v6.1.6 · Dec 9, :305), as do meta build and VC_CFG.
- No horizontal overflow at phone, iPad or landscape; 0 tiny tap targets; fit check 0 problems.
- Fonts from fonts/fonts.css. No service worker.
- Home card "Playable, still growing" has no number to mismatch.

### Version check
Badge taps to check: yes (standard v1 block, online "latest", offline "Can't check right now") / Checks on its own: 4 s after opening and on return to the front / Tells user how: prompt with Update and Later.

### External hosts
None.

### Since last month
- Fixed: em dashes in six strings.
- Fixed: stale VERSION const.
- Fixed: badge tap only toasted; now a real check.
- Still open: blue text selection on menu and shop.
- Still open: badge crowds the shop CLOSE button; badge under 44px.

## Production Triangle break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found. No crashes, console errors or missing files in any run.

### Fix (real defect, not blocking)
None confirmed.

### Improve (polish or feel)
- At the start point the three numbers read 33, 33, 33 right above "One fixed budget of 100" (phone-1). Each share is rounded on its own. Where: production-triangle.html:516. Fix: round two and set the third to 100 minus the others (give the remainder to the largest).
- The fixed badge still covers the end of the verdict line "Nothing's great." on phone load (phone-1). Where: :220. Fix: add bottom padding to the page equal to the badge height.
- Old badge handler still toasts "v10.2.3 loaded" (:695). It never shows because the check block stops the click first; delete it.
- Headline and cards can still be blue-selected by taps and drags. No user-select rule. Fix: user-select:none on .hero and the readout cards.
- Badge hit area about 40px tall; standard is 44px. Where: :247.

### Not a problem (checked and cleared, one line each)
- The 28px "Priority balance" puck flagged as tiny is fine: tapping anywhere in the triangle moves the point, and it has keyboard support.
- No localStorage at all, so storage blocked has nothing to break; no state to lose on Update.
- No sound. No em dashes. No horizontal overflow; fit check 0 problems.
- Fonts from fonts/fonts.css. No service worker.
- Badge v10.2.3 · Dec 9 matches meta build, VERSION const and VC_CFG; home card "Complete" has no number to mismatch.

### Version check
Badge taps to check: yes (standard v1 block, online "latest", offline "Can't check right now") / Checks on its own: 4 s after opening and on return to the front / Tells user how: prompt with Update and Later.

### External hosts
None.

### Since last month
- Fixed: badge tap only toasted; now a real check.
- Still open: badge covers the verdict line on phone.
- Still open: text selection on hero and cards; badge under 44px.

## LiftSafe break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
None confirmed.

### Improve (polish or feel)
- The pallet jack and reach truck quizzes still ask "Before you drive a forklift onto a trailer..." because every truck gets the same base questions. Where: liftsafe.html:1540, 1607. Fix: say "truck" in that question, or move it into the counterbalance TYPE_QUIZ sets.
- With storage blocked, finishing still toasts "Training complete. Saved to this iPad" although save() failed silently. Rare (private mode), but the toast is not true then. Where: :395, :1664. Fix: have save() return true or false and pick the toast from that.
- Field labels "YOUR NAME" and "YOUR TRUCK" are 14px tall tap rows (tester flagged). Fine in practice because the input and truck cards below are big.
- Badge hit area about 40px tall; standard is 44px. Where: :292.

### Not a problem (checked and cleared, one line each)
- Tap test note: all three runs stayed on the setup screen because the random tapper cannot type a name and the app now requires one. I filled the name and ran 120 random taps on the course with storage normal and blocked: no errors besides the test's file:// version fetch.
- Blank name: confirmSelect() now refuses to start without a name (:1918), and the finish toast tells the trainer to add a name if it is missing (:1664).
- Storage load in try/catch with a default object (:389-394); save() in try/catch.
- No em dashes (copy uses plain hyphens); fonts from fonts/fonts.css.
- No service worker (registration removed, :1933); no sound.
- Portrait, landscape and iPad lay out without overflow; fit check 0 problems.
- Badge v3.1.4 · Dec 9 matches meta build, VC_CFG and the home card "v3.1.4, complete".

### Version check
Badge taps to check: yes (standard v1 block, online "latest", offline "Can't check right now") / Checks on its own: 4 s after opening and on return to the front / Tells user how: prompt with Update and Later.

### External hosts
None.

### Since last month
- Fixed: blank-name trainee finished with a false "Saved" and no record.
- Fixed: home card version out of step (now v3.1.4 on both).
- Fixed: badge tap only toasted; now a real check.
- Still open: "forklift onto a trailer" question on every truck.

## Brick Breaker break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None confirmed. All three runs: no errors, no overflow, no missing files.

### Fix (real defect, not blocking)
- Home card status still says "Playable" with no version to match the badge v1.3.2. Where: site/index.html APPINFO "brickbreak.html". Fix: set status to "v1.3.2, playable".
- Tap targets under 44px on phone: version badge 110x24 (the Dec 8 style sets min-height back to 24), "say hi" 25 wide, mute button 26 wide. Where: brickbreak.html:54 (a11y-dec8 second .mb-ver rule), :24 (.mute padding). Fix: drop the `min-height:24px` override so the 32px rule wins, and give #mute `min-width:44px`.

### Improve (polish or feel)
- Page title is still "Mot Buchanan", not the game name. Where: brickbreak.html:7. Fix: `<title>Brick Breaker</title>`.
- "say hi" still wraps to two lines on phone and sits tight against the badge (phone-2-after.png). Add `white-space:nowrap` to `.foot a`.
- With storage blocked the game-over text still says "Your best score is saved right on this device". Where: brickbreak.html:235. Show a different line when the setItem catch fires.
- No pause when the app goes to the background; the game keeps running (the 100 ms frame cap stops the ball teleporting, but you can lose a ball while away). Add a visibilitychange pause.
- Laser bolts in flight are not scaled on rotate (balls, bricks, drops are). Harmless, they leave the screen in a second.

### Not a problem (checked and cleared, one line each)
- Rotating mid-game now keeps the chipped wall: the resize handler scales bricks, paddle, balls and drops (brickbreak.html:372-381); phone-3-landscape.png shows the partial wall.
- Best score read and write both in try/catch; no-storage run played fine.
- Sound only after a tap (actx on pointerdown); mute works; nothing plays on its own.
- No em dashes; system and site fonts only; no overflow at any size; fit check 0 problems.
- No service worker, so no cache rules to check.
- Version agrees: meta build, VC_CFG, badge all v1.3.2 · Dec 9; the default regex reads the same number.

### Version check
Badge taps to check: yes (reference Version check v1 block; online said "You have the latest (v1.3.2 · Dec 9)", offline said "Can't check right now") / checks on its own: 4 s after opening and on return to the front (10 min throttle) / tells user how: prompt with Update button.

### External hosts
None contacted. "say hi" is a mailto link that only opens the mail app when tapped.

### Since last month
- Fixed: rotating rebuilt the wall (now scales in place).
- Fixed: badge only toasted; now full tap-to-check.
- Fixed: toast over the paddle (the old "v1.2 loaded" toast is gone).
- Partly fixed: mute is 44px tall now but still 26px wide; "say hi" is 44 tall but 25 wide.
- Still open: home card status has no version.
- Still open: page title, "saved on this device" text with storage blocked, no background pause, "say hi" wrapping.

## SHARP break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None confirmed. No errors in any run.

### Fix (real defect, not blocking)
- "Show me" in a Woodshed drill has no lock check, so tapping it right after an answer (or tapping it twice) runs two timer chains at once. The pending nextRound from the answer fires in the middle of the demo, a new question appears while the demo notes play, then the demo's own nextRound replaces that question before the kid answers. Where: sharp.html:487 (showMe, no `if(drill.locked)return;`) and the judge/drillHit timers at :428-430 and in drillHit. Fix: start showMe with `if(!drill||drill.locked)return; newGen();` so any pending feedback timer is cancelled before the demo runs.

### Improve (polish or feel)
- Black keys still 29px wide on phone (A#, C#, D#, F#, G#; report tiny_tap_targets). Tight for kids; widen them a little or show fewer keys on narrow screens.
- Phone landscape: the keyboard starts near the bottom edge, so you scroll to reach most of it (phone-3-landscape.png). Shrink the header and cue card when the screen is short.
- Rapid taps still leave blue text selection on the chips, cue letter and hint text (phone-3-landscape.png, "Full", "C", "?"). Add `user-select:none` to the app chrome (only the badge has it now).

### Not a problem (checked and cleared, one line each)
- Drill timers after leaving: fixed with a generation counter; later() ignores stale timers and closeDrill/setView bump it (sharp.html:253, 414, 513).
- Listen playback: same counter, so Free play, a new song, Practice or Woodshed stop it, and mashing Listen restarts instead of stacking (sharp.html:335).
- lsGet/lsSet in try/catch; no-storage run clean, settings just reset and the walkthrough shows again.
- Audio starts only from a key or button tap.
- No em dashes; fonts from fonts/fonts.css; no overflow; fit check 0 problems.
- No service worker.
- Home card status "v0.3.5, songbook growing" matches the badge; meta build, VC_CFG and badge agree.

### Version check
Badge taps to check: yes (reference block; online "You have the latest (v0.3.5 · Dec 9)", offline "Can't check right now") / checks on its own: 4 s after opening and on return to the front / tells user how: prompt with Update button.

### External hosts
None.

### Since last month
- Fixed: drill timers firing after leaving (the "locked of null" error).
- Fixed: Listen could not be stopped and kept lighting answers in the Woodshed.
- Fixed: badge only toasted; now full tap-to-check.
- Still open: 29px black keys, keyboard below the fold in phone landscape, text selection on rapid taps.

## HARP break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None confirmed. No errors in any run; Train, Jam, Songs, Free and Listen all switch.

### Fix (real defect, not blocking)
- The mic keeps listening after you switch to Simple mode, and Simple hides the Listen panel, so there is no Stop button on screen. The phone's mic indicator stays on until you go back to Full, open Listen and tap Stop, or close the app. Where: harp.html:1057-1062 (setLevel 'simple' stops the groove and songs but not the mic). Fix: call `if(micOn) stopMic();` in the simple branch of setLevel.

### Improve (polish or feel)
- Bend up/down arrows are 27x66 on phone (report tiny_tap_targets). Widen to 44.
- Rapid taps leave blue text selection on the Train path cards and Go buttons (phone-2-after.png). Add `user-select:none` to the panels.
- The fixed version badge sits on top of content: over hole 10 in phone landscape (phone-3-landscape.png) and beside the Go button in portrait. Add bottom padding to the page so content can scroll clear of it.
- Phone landscape: only the blow row fits; draw holes need a scroll. Shrink the header rows when the screen is short.

### Not a problem (checked and cleared, one line each)
- songsPanel wrapper is back (harp.html:367), so Full-mode tabs, Go buttons and Listen work, and advanced controls hide in Simple (ipad and phone screenshots).
- PANELS loop is guarded (`if(PANELS[k])`, harp.html:846) and leaving Jam stops the groove.
- Saved level "full" boots cleanly now; setMode no longer throws.
- Mic left on when moving between Full tabs is on purpose: the Songs "check with my real harp" option uses it.
- Storage: gGet/gSet and loadProg/saveProg in try/catch with an in-memory copy; no-storage run clean.
- No sound on its own; groove and mic only start from buttons.
- No em dashes; fonts from fonts/fonts.css; no overflow; fit check 0 problems. No service worker.
- Home card status "v0.3.4, songbook growing" matches; meta build, VC_CFG and badge agree.

### Version check
Badge taps to check: yes (reference block; online "You have the latest (v0.3.4 · Dec 9)", offline "Can't check right now") / checks on its own: 4 s after opening and on return to the front / tells user how: prompt with Update button.

### External hosts
None.

### Since last month
- Fixed: missing songsPanel div that crashed every Full-mode tab (last month's Break).
- Fixed: advanced song controls showing in Simple mode.
- Fixed: boot throwing with a saved "full" level.
- Fixed: badge only toasted; now full tap-to-check.
- Still open: small bend arrows; walkthrough/badge crowding in phone landscape (badge still overlaps content); badge is still a div, though the check block now gives it role=button and tabindex.

## Nazca break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None confirmed. No errors, missing files or overflow in any run.

### Fix (real defect, not blocking)
- None confirmed this month.

### Improve (polish or feel)
- Two update messages can show at once. The old service worker listener still toasts "Nazca updated. Reopen to get the new version." (no button), and it also fires while the new Update button is running. Where: nazca/index.html:1531. Fix: remove the toast from the updatefound handler; the version check prompt covers it.
- The "Nazca" title is still #141a22 and disappears on dark paper or dark strokes; the dark "Fit" pill also vanishes against black ink (phone-2-after.png). Where: nazca/index.html:49, :43. Add a light pill background or text-shadow.
- Top pills 36px and the badge 32px tall (index.html:43, :190). Mot's standard is 44.
- Real-world scale, hidden notes, portals, layer and keyframe names still use the browser prompt() box (index.html:800, 802, 827, 1174, 1223). Works, looks out of place.
- A failed autosave still only logs to the console. Toast once when it fails.
- The old badge click handler (toast "Nazca v...") is still wired at index.html:1361; the check block blocks it, so it is dead code. Remove it.

### Not a problem (checked and cleared, one line each)
- sw.js now lets ?vc= (and nc, cb, check, upd) go straight to the network, never cached (sw.js:7).
- Cache name nazca-v0.20.4 matches the badge; activate deletes only nazca-* caches other than its own.
- Install calls skipWaiting, so the Update button's controllerchange reload lands; nothing reloads mid-session without a tap (the check block only adds controllerchange inside update()).
- Drawings autosave to IndexedDB on every change and when the app is hidden, so tapping Update does not lose work.
- Settings wrapper has try/catch with an in-memory fallback (index.html:422-423); no-storage run drew normally.
- No sound code. 0 em dashes. System fonts, no Google Fonts.
- Portrait, landscape and iPad layouts fit (phone-3-landscape.png shows the full toolbar).
- Home card status "v0.20.4, one roadmap phase left" matches; meta build, VERSION, VC_CFG and badge agree.

### Version check
Badge taps to check: yes (reference block; online "You have the latest (v0.20.4 · Dec 9)", offline "Can't check right now") / checks on its own: 4 s after opening and on return to the front, plus the browser's own sw.js check / tells user how: prompt with Update button (plus a leftover "reopen" toast on SW update).

### External hosts
None contacted. motbuchanan.com appears only in og meta tags.

### Since last month
- Fixed: badge only toasted; now full tap-to-check.
- Fixed: sw.js would answer a ?vc= check from cache when offline.
- Partly fixed: badge is still a span but now 32px tall with role=button and tabindex.
- Still open: dark title on dark paper, 36px pills, prompt() boxes, silent autosave failure, "reopen" toast with no button (now redundant).

## The Upcard break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None confirmed. No errors in any run.

### Fix (real defect, not blocking)
- An old badge handler with a stale version is still in the code: `var VER="0.7.1 · Oct 24"` and a click listener that toasts "The Upcard v0.7.1 · Oct 24". In Chromium the check block's capture listener stops it (the vcheck tap shows only the check result), but in a browser that runs same-element listeners in the order added, a tap would also show the wrong version. Where: upcard.html:300 and :702. Fix: delete both lines.

### Improve (polish or feel)
- Phone landscape: at the table the chips, clear/max and Deal sit below the fold (chips at y=457, Deal at 561 on a 360px-tall screen; checked with a 740x360 repro). Every hand needs a scroll. Shrink the empty felt between DEALER and YOU when the screen is short.
- Bankroll ($500) and Cash out still sit flush on the felt edges with no inner padding.
- Rapid taps can select text; the page has no `user-select:none` anywhere.
- Tapping Update mid-session drops that session's win/loss stats (the bankroll is safe, it only changes at settle). Add `save` to VC_CFG that stores the session.

### Not a problem (checked and cleared, one line each)
- Storage: localStorage access wrapped with an in-memory fallback (upcard.html:301), lget/lset/ldel in try/catch; no-storage run worked.
- Mid-hand reload loses no money: bets are only taken at settlement.
- "Tap again to erase everything" needs two taps before wiping stats.
- No em dashes; fonts from fonts/fonts.css; no overflow; fit check 0 problems.
- No service worker; nothing plays sound on its own.
- Home card status "v0.7.4, complete" matches the badge; meta build, VC_CFG and badge agree.

### Version check
Badge taps to check: yes (reference block replaced the old ?nc= checker; online "You have the latest (v0.7.4 · Dec 8)", offline "Can't check right now") / checks on its own: 4 s after opening and on return to the front / tells user how: prompt with Update button.

### External hosts
None.

### Since last month
- Fixed: false "newest version" on a failed response (no r.ok check).
- Fixed: ?nc= instead of ?vc=, no Update button, reload straight to a newer build.
- Fixed: home card status out of step (now v0.7.4).
- Fixed: badge tap area (now 32px tall, was 13px).
- Still open: chips and Deal below the fold in phone landscape, bankroll and Cash out flush to the edges, empty felt area.

## Sudoku break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None confirmed. No errors in any run.

### Fix (real defect, not blocking)
- Home card status still "Rebuilt, playable" with no version to match v2.4.2, and its files list still names sudoku.js, which sudoku.html never loads (it is the old fixed puzzle list). Where: site/index.html APPINFO "sudoku.html". Fix: status "v2.4.2, playable", files ["sudoku.html"], and delete sudoku.js from the repo.
- Version badge is 110x24 on phone (report tiny_tap_targets). Where: sudoku.html:26 and the Dec 8 style at :107. Fix: min-height 44px like the other controls.

### Improve (polish or feel)
- Rapid taps still leave blue text selection on the number pad, tools and message line (phone-2-after.png). Add `user-select:none` to #pad, #tools, #msg (only the board has it).
- Large empty bands above and below the board on phone portrait (phone-2-after.png). Let the board grow into that space.
- The timer still counts while the app is in the background (elapsed comes from Date.now() minus start). Stop on visibilitychange hidden, resume on visible.

### Not a problem (checked and cleared, one line each)
- Phone landscape now puts the pad and tools beside a 344px board (740x360 repro); playable.
- Storage blocked: load/store fall back to an in-memory copy (sudoku.html:237-239); finishing the Daily no longer throws, the streak line uses the local value (:407).
- The game saves after each move, so tapping Update keeps the current puzzle.
- "home" link leaves to index.html on purpose (data-selfback on the home card).
- Beeps only on taps; nothing plays on its own.
- No em dashes; fonts from fonts/fonts.css; no overflow; fit check 0 problems. No service worker.
- Meta build, VC_CFG and badge all v2.4.2 · Dec 9.

### Version check
Badge taps to check: yes (reference block; online "You have the latest (v2.4.2 · Dec 9)", offline "Can't check right now") / checks on its own: 4 s after opening and on return to the front / tells user how: prompt with Update button.

### External hosts
- Sudoku itself contacts none. The gc.zgo.at (GoatCounter) in the phone and iPad runs came from index.html after the test tapped "home"; that is the home page's disclosed counter.

### Since last month
- Fixed: phone landscape shrank the board to about 50px.
- Fixed: Daily solve threw with storage blocked.
- Fixed: no in-memory storage fallback.
- Fixed: badge only toasted; now full tap-to-check.
- Still open: home card status has no version; sudoku.js still listed and still in the repo.
- Still open: text selection on rapid taps, empty bands, timer runs in the background.

## Game Shelf (site shelf.html) break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape
Note: the tap run hung again after 62 steps (it had opened and returned from several games) and left only phone-1-load.png, no report.json. Findings are from reading shelf.html and that shot, which renders cleanly.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- The dust in the lamp beam never stops. The lamp loop now sleeps when the swing dies out (good, shelf.html:431), but the 12 motes run an endless CSS animation inside a blurred cone that is screen-blended over the whole bookcase, so the page still repaints that layer every frame for as long as it is open. This is the most likely cause of the test browser freezing (no GPU) and costs battery on older phones. Where: shelf.html:40-46 (.beam mix-blend-mode, .cone filter:blur, .mote animation infinite) and :468-475. Fix: pause the motes when the lamp sleeps (toggle a class that sets animation-play-state:paused), and bake the blur into the cone gradient instead of using filter:blur.
- Three controls are under Mot's 44 px: the version badge (#ver min-height 32px, shelf.html:214), the home link (about 30 px, padding 7px 13px, :153-155) and the sheet close buttons (34x34, :173). Fix: min-height:44px on all three (and width:44px on .close).

### Improve (polish or feel)
- The Card Games pile opens a sheet of 13 decks but nothing on the site links to cards.html or boardgames.html, so those two hub pages are orphans. Link them or retire them.
- The home screen card status is "Playable, box art in progress" with no version; make it "v0.4.2, box art in progress" so it can be checked against the badge.
- The old toast handler on the badge (shelf.html:397) is dead code now that the version block handles the tap; remove it.

### Not a problem (checked and cleared, one line each)
- Lamp loop: sleeps once the swing is under about half a degree for 6 s, wakes on any touch; breeze amplitude (about 0.2 degree) is below the sleep line, so it does fall asleep.
- No JS infinite loop: label font fitting stops at 12 passes (:344); drag angle, release speed and frame time are clamped.
- All 11 board game and 13 card game files exist.
- Box tap navigates after 300 ms; sheets close on backdrop, close button, Escape and pageshow.
- Home link steps out of the site frame with history.back, or goes to index.html on its own.
- Version block is byte-for-byte the reference; regex reads v0.4.2 · Dec 9, same as the badge. vcheck: online "You have the latest (v0.4.2 · Dec 9)", offline "Can't check right now".
- No storage use, no service worker, no Google Fonts, no em dashes, no sound.

### Version check
Badge taps to check: yes. Checks on its own 4 s after opening and on return to the front; tells the user with the shared prompt and Update button.

### External hosts
None (only the SVG xmlns string).

### Since last month
- Fixed: badge now taps to check (was a toast).
- Fixed: lamp loop stops at rest (Dec 4).
- Still open: beam blur, screen blend and endless dust still repaint every frame.
- Still open: no version in the home card status.
- Still open: Card Games pile never links to cards.html.

## Jigsaw break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs: 174 phone taps, 58 iPad, 39 storage blocked. 0 crashes, 0 console errors, 0 missing files, no sideways scroll. The robot cannot feed a photo to the file picker, so I ran puzzle play myself in a quick Playwright check (generated test image, 12 pieces, 2 hints, then rotated to landscape).

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- The Quit button is 38px tall, under the 44px standard, and it drops a half-done puzzle with one tap and no question. Where: jigsaw.html:170 (inline min-height:38px), jigsaw.html:581 (handler). Fix: set min-height:44px, and if S.placed>0 and the puzzle is not finished, ask "Quit this puzzle?" first (the Game Shelf copy already does this).

### Improve (polish or feel)
- A dragged piece can be dropped past the edge of the board and vanish until Shuffle. Where: jigsaw.html:396-401 (onMove). Clamp p.x to 0..S.W-p.w and p.y to 0..S.H-p.h.
- Picking "Draw it" without drawing shows a straight line on the chip but cuts Classic pieces. Where: jigsaw.html:239-242 (profileFor falls back to classic) vs :533 (chip falls back to simple). Fall back to PROFILES.simple in both.
- `user-scalable=no` blocks pinch zoom. Where: jigsaw.html:6.
- "Save picture" (keep in library) and "Save the picture" (download) are near twins. Where: jigsaw.html:161, :176. Rename to "Keep in library" and "Download".
- In landscape the badge sits on the corner of the Saved Pictures box (phone-3-landscape.png). Add bottom padding to the start screen.
- The home card status says "Complete" with no number (site/index.html APPINFO "jigsaw.html"). Consider "v1.2.3, complete" so it can be checked against the badge.

### Not a problem (checked and cleared, one line each)
- Rotating mid-puzzle keeps progress: 2 / 12 before and after the turn in my check (buildPuzzle(true), jigsaw.html:615-620, :272-344).
- Photos go to IndexedDB with a .catch on every call and a friendly message (jigsaw.html:196-230, :457, :466). Storage-blocked run loaded fine.
- Badge shows number and date, v1.2.3 · Dec 9, matching meta build and VC_CFG; 110x32px plus an 8px invisible hit strip.
- Fonts from fonts/fonts.css; no sound; no em dashes; no service worker.
- Phone, landscape and iPad start screens fit (phone-2-after.png, phone-3-landscape.png).
- gc.zgo.at in report.json came from the Back home link landing on index.html.

### Version check
Badge taps to check: yes (standard v1 block, tap_online "You have the latest", tap_offline "Can't check right now") / Checks on its own: 4s after opening and on return to the front / Tells user how: prompt with Update button.

### External hosts
None from the page.

### Since last month
- Fixed: rotating mid-puzzle wiped the puzzle (now keeps placed pieces).
- Fixed: badge had no tap-to-check (now the v1 block).
- Fixed: badge tap target (32px plus hit strip; tester no longer flags it).
- Still open: Quit has no confirm (now listed as a Fix with the 38px size).
- Still open: pieces can be dropped off the board; user-scalable=no; Draw it fallback; Save button names.
- Still open: the Game Shelf copy (gameshelf/jigsaw.html, VERSION v1.1 · Oct 25) has drifted from this v1.2.3 copy.

## Five Letters break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs: 153 phone taps, 51 iPad, 38 storage blocked. 0 crashes, 0 console errors, 0 missing files, no sideways scroll.

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- The version badge is still only inside the Settings sheet, so the main screen shows no version (the tester found none in all three runs; badge size 0x0 at load). Where: fiveletters.html:223. Fix: move #bVer to the main screen (under the keyboard or in the top bar) so the number, date and tap-to-check are visible.
- The badge is 32px tall, under the 44px standard. Where: fiveletters.html:153 (.ver min-height:32px). Fix: min-height:44px.
- With the first-run tutorial open, a physical keyboard still types into the grid behind it. Where: fiveletters.html:571-572 checks Help, Stats and Settings but not shTut. Fix: add `||$("shTut").classList.contains("on")` to that check.

### Improve (polish or feel)
- Fast taps still select key letters (blue highlight on Q and W in phone-3-landscape.png). Add `user-select:none;-webkit-user-select:none` to `.key` and `.cell`.
- Tapping Practice mid-game throws away a Practice game in progress with no warning. Where: fiveletters.html:533-534 (newGame). Ask first when the current Practice game has guesses.
- On iPad the grid is capped at 340px and floats in empty space. Where: fiveletters.html:47. Allow about 420px on tall screens.
- sget reads localStorage before memory (fiveletters.html:246), so if a write ever fails while reads work (storage full) it returns the old value. Read MEM first when it has the key.

### Not a problem (checked and cleared, one line each)
- Landscape: board on the left, keyboard on the right, nothing covers the keys (phone-3-landscape.png; fiveletters.html:140-152).
- Toasts now show: the CSS and the code both use `.show` (fiveletters.html:87, :348), so "The word was ..." appears on a loss.
- Storage: sset writes memory first, then tries localStorage (fiveletters.html:246-247); storage-blocked run played.
- Badge text, meta build and VC_CFG all read v1.2.4 · Dec 9.
- Fonts from fonts/fonts.css; no sound; no em dashes; no service worker.
- gc.zgo.at came from the Home link landing on index.html.

### Version check
Badge taps to check: yes, but the badge is hidden in Settings (v1 block works: tap_online "You have the latest", tap_offline "Can't check right now") / Checks on its own: 4s after opening and on return to the front / Tells user how: prompt with Update button.

### External hosts
None from the page.

### Since last month
- Fixed: landscape grid covered the keyboard (now side by side).
- Fixed: every toast was invisible.
- Fixed: badge tap-to-check (v1 block), and the version is bumped to v1.2.4 · Dec 9.
- Still open: badge only inside Settings.
- Still open: tutorial sheet lets the physical keyboard type.
- Still open: key text selection on fast taps; iPad grid cap; Practice restart with no warning.
- Still open: the Game Shelf copy (gameshelf/fiveletters.html, v1.2 · Oct 25) has drifted from this v1.2.4 copy.

## Build Log break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs: 187 phone taps, 65 iPad, 47 storage blocked (the retry; seconds_per_tap 0.56, conclusive). 0 crashes, 0 console errors, 0 missing files, no sideways scroll.

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- None confirmed.

### Improve (polish or feel)
- The fixed badge still sits on top of card text while scrolling (phone-1-load.png, bottom right, over the Dec 27 entry). Add about 56px of bottom padding to .wrap (buildlog.html:22) or give the badge a solid background.
- The badge is 32px tall plus an 8px invisible hit strip (buildlog.html:41). Going to a real 44px would match the rest of the site.
- The home card status is "Ongoing" with no number (site/index.html APPINFO "buildlog.html"). Consider "v1.26, ongoing".

### Not a problem (checked and cleared, one line each)
- The log is current: newest entry Dec 31 matches the home screen's v8.33 · Dec 31, and the footer says log r36 · Dec 31 (buildlog.html:60, :64).
- Badge, meta build and VC_CFG all read v1.26 · Dec 31.
- No storage used, so the storage-blocked run is the same as normal.
- Entries are fixed text in the page; no outside input reaches innerHTML.
- Home link is 44px (a11y-dec9 block).
- Fonts from fonts/fonts.css; no sound; no em dashes; no service worker.
- gc.zgo.at came from the home link landing on index.html.

### Version check
Badge taps to check: yes (v1 block, tap_online "You have the latest", tap_offline "Can't check right now") / Checks on its own: 4s after opening and on return to the front / Tells user how: prompt with Update button.

### External hosts
None from the page.

### Since last month
- Fixed: log out of date (now through Dec 31).
- Fixed: badge tap-to-check (v1 block).
- Fixed: badge tap target (32px plus hit strip; tester no longer flags it).
- Still open: badge overlaps card text while scrolling.

## Bloom break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs: 150 phone taps, 50 iPad, 37 storage blocked. 0 crashes, 0 console errors, 0 missing files, no sideways scroll.

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- A plant you start by hand can be wiped a moment later by the old auto-replant timer. When a plant finishes, a 2.6 second replant timer starts; plant() never cancels it, and turning auto-replant off does not cancel it either. So tapping the canvas (or grow, or a preset) in that window starts your plant, then it is cleared and replaced by a centered one. Where: lab/bloom.html:273 (timer), :129 (plant), :287 (auto toggle). Fix: add `clearTimeout(window._rp);` as the first line of plant() and in the auto-replant click handler.
- No way home when the page is opened on its own. app/bloom.html:71 links straight to ../lab/bloom.html, which has no home or back link. Fix: add the shared "← home" link (href ../index.html) in .top.
- The version badge is a small tap target, 111x24px (padding 2px 8px). Where: lab/bloom.html:93 (inline style on #mbVer). Fix: min-height:44px with padding 0 14px and inline-flex centering.

### Improve (polish or feel)
- Fast taps still select button text (no user-select rule anywhere in the file). Add `user-select:none;-webkit-user-select:none` to `.bar button` and the chip buttons.
- The starting spread angle in code (26 degrees, lab/bloom.html:97) still does not match the slider (30, :64). Make them the same.
- The home card status "Live in the lab" has no number to check against the badge (site/index.html APPINFO "lab/bloom.html"). Consider "v1.2.1, live in the lab".

### Not a problem (checked and cleared, one line each)
- Turning the phone keeps the plant: resize() copies the old picture and draws it back scaled (lab/bloom.html:102-106); landscape shows the plants (phone-3-landscape.png).
- Chips and bar buttons now reach 44px (a11y-dec9 style block); the tester lists no tiny targets.
- No storage used, so the storage-blocked run is the same as normal.
- Save frame is a local canvas download; nothing uploads.
- Badge, meta build and VC_CFG all read v1.2.1 · Dec 9.
- No web fonts, no sound, no em dashes, no service worker.

### Version check
Badge taps to check: yes (v1 block, tap_online "You have the latest", tap_offline "Can't check right now") / Checks on its own: 4s after opening and on return to the front / Tells user how: prompt with Update button.

### External hosts
None.

### Since last month
- Fixed: no version badge (now a footer button with the v1 check).
- Fixed: turning the phone wiped the plant.
- Fixed: 31px chips (now 44px).
- Still open: no home link when opened directly.
- Still open: text selection on fast taps; 26 vs 30 degree mismatch.
- New: auto-replant timer can wipe a plant started by hand.

## Two Cans break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs: 150 phone taps, 50 iPad, 37 storage blocked. 0 crashes, 0 console errors, 0 missing files, no sideways scroll. The site copy runs practice only (DEMO = true, twocans/index.html:575), so it contacted nothing.

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- None confirmed in the site copy.

### Improve (polish or feel)
- Fast taps select button text all over the drawing screen (phone-3-landscape.png shows Cancel, Send and every tool highlighted). Add `user-select:none;-webkit-user-select:none` to buttons and the tool rows; keep `user-select:text` only on message bubbles (twocans/index.html:77).
- The new-message chime is on by default (twocans/index.html:549, `store.get('tc.sound', true)`). It only plays after a first tap and has an off switch, but for a kid's device consider defaulting it off.
- Update calls no save hook (VC_CFG has no `save`), so a practice chat is lost on Update. Fine for practice; add `save` when the real copy keeps unsent drafts.

### Not a problem (checked and cleared, one line each)
- Storage: get prefers memory, set clears memory only after a good write (twocans/index.html:505-506), so stale reads are gone. Storage-blocked run worked.
- Service worker: cache twocans-v0.22 matches the badge; deletes only twocans- caches; ?vc= requests skip the worker (twocans/sw.js:2, :8, :13); every CORE file exists.
- Badge v0.22 / Dec 22, meta build, VC_CFG and APPINFO "v0.22, practice version" all agree.
- Landscape drawing screen now puts the tools beside the canvas (phone-3-landscape.png).
- The error-screen "Try the practice version" is now a big button (twocans/index.html:350).
- The online reload at :2420 only runs on the "could not reach the message service" screen, never mid-chat.
- No em dashes in the site copy; no sound on its own.

### Version check
Badge taps to check: yes (v1 block, tap_online "You have the latest", tap_offline "Can't check right now"; badge lives in the chat header, so it was 0x0 on the login screen at load) / Checks on its own: 4s after opening and on return to the front / Tells user how: prompt with Update button (worker also skipWaiting on install).

### External hosts
None in the site copy (CSP connect-src 'self'). The Game Shelf copy talks to www.gstatic.com, identitytoolkit, securetoken and firestore.googleapis.com and two-cans-7f3a5.web.app, as a real messenger does.

## Drift: Game Shelf copy
- gameshelf/twocans is v0.23 · Dec 29 (site is v0.22 · Dec 22): adds alerts, a tip bar, a "new home" move screen, and DEMO is now `?demo` only.
- The shelf copy loads push-key.js (gameshelf/twocans/index.html:511), which is not in the repo; setup.sh writes it only for the Firebase host. On GitHub Pages this is a 404 on every load (handled: PUSH_KEY falls back to ''). Harmless, but drop the tag there or ship an empty file.
- Decide whether the site copy should get v0.23's practice-side changes so the numbers stop drifting.

### Since last month
- Fixed: badge tap-to-check (v1 block).
- Fixed: service worker answering ?vc= from cache.
- Fixed: storage fallback reading stale data.
- Fixed: APPINFO status now matches (v0.22).
- Fixed: em dashes in game text; small practice link; cramped landscape drawing area.
- Still open: chime on by default (Improve).

## Paper Wing break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs: 150 phone taps, 50 iPad, 37 storage blocked. 0 crashes, 0 console errors, 0 missing files, no sideways scroll.

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- The service worker cache name does not match the version. The cache is paperwing-v0.3.1 and its comment still says "v0.3 · Nov 8", while the badge, meta build, VC_CFG and APPINFO all say v0.3.2 · Dec 9. Where: paperwing-sw.js:1-2. Fix: set `const CACHE='paperwing-v0.3.2';` and fix the comment; bump it with every badge change.
- The service worker still stores the page even when the server answers with an error, so a failed load during a deploy becomes the offline copy. Where: paperwing-sw.js:12. Fix: only `c.put` when `res.ok`.
- The version badge is a small tap target, 101x27px (report.json tiny_tap_targets). Where: paperwing.html:33 (#ver padding 5px 10px). Fix: min-height:44px with inline-flex centering.

### Improve (polish or feel)
- Fast taps select page text (last month's screenshots). Add `user-select:none` to the tab bar, filter chips and plane cards.
- The old toast handler on the badge (paperwing.html:225) is now dead code, because the v1 block catches the tap first. Remove it so only one thing owns the badge.
- In landscape the update card sits over the middle tab (phone-3-landscape.png). It closes with OK, so this is cosmetic.

### Not a problem (checked and cleared, one line each)
- Flight log storage: localStorage in try/catch with an in-memory copy (paperwing.html:227-228); storage-blocked run logged and browsed.
- ?vc= checks reach the network: they are not navigations, and the cache-first branch only matches the plain URL, so a ?vc= request misses the cache and fetches; offline it fails into "Can't check right now" (vcheck tap_offline).
- The worker deletes only paperwing- caches and only touches files starting with "paperwing".
- Install calls skipWaiting, so the Update button's reload lands on the new build.
- Portrait, landscape and iPad fit; the fixed tab bar stays reachable.
- No web fonts, no sound, no em dashes.

### Version check
Badge taps to check: yes (v1 block, tap_online "You have the latest", tap_offline "Can't check right now") / Checks on its own: 4s after opening and on return to the front / Tells user how: prompt with Update button.

### External hosts
None.

### Since last month
- Fixed: badge tap-to-check (v1 block).
- Still open: badge tap target (was 90x27, now 101x27).
- Still open: worker caches error responses.
- Still open: text selection on fast taps.
- New: cache name (v0.3.1) lags the badge (v0.3.2).

## Camera (MOT-1 Cam) break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs: 158 phone taps, 52 iPad, 38 storage blocked. 0 crashes, 0 console errors, 0 missing files, no sideways scroll. The test machine has no camera, so every run showed the "No camera? No problem." screen; shooting and filters are checked from source. This page is a home-screen dock tile (site/index.html:594) with no APPINFO card, so there is no card status to compare.

### Breaks (a real person gets stuck or loses something)
- None confirmed.

### Fix (real defect, not blocking)
- The badge tap reloads the page on its own with no Update button. If the live build text differs, it toasts "Newer build found. Loading it." and reloads 700ms later, so a photo or card not yet saved is lost. Where: camera.html:1691-1698. Fix: switch to the standard v1 block (VC_CFG {v:BUILD, badge:"#mbVer"}), which shows "New version ... is ready" with Update and Later.
- It compares builds as text, not by number, so any change in the date text, or an older cached copy, counts as "newer" and reloads. Where: camera.html:1694 (`deployed === BUILD`), :1702. Fix: compare the numbers (the v1 block's newer()).
- A page with no readable version says "You have the newest version." That happens when the fetch returns a page without the meta tag, such as a wifi login page. Where: camera.html:1694 (`!deployed`). Fix: treat a missing version as "Can't check right now."
- The launch check can reload mid-use. bustStaleCopy fetches with no time limit, and if the answer comes late the reload lands after the user has opened a photo. Where: camera.html:1700-1705, called at :1756. Fix: skip the reload if more than about 3 seconds have passed or if a photo or shot is open; otherwise offer the update prompt.
- No check when the app comes back to the front, and the check fetch has no ?vc= and no timeout. Where: camera.html:1682, :1739-1742 (visibility only restarts the camera). Fix: the v1 block covers all three.

### Improve (polish or feel)
- Fast taps select text all over the page (phone-2-after.png and phone-3-landscape.png show the title, badge, buttons and the camera message highlighted). Add `user-select:none;-webkit-user-select:none` to body controls.
- In landscape the "Nothing to shoot yet" toast runs into the effects panel (phone-3-landscape.png). Center it over the viewfinder column.
- Give Camera an APPINFO card (what, why, status with the version) like every other tile.

### Not a problem (checked and cleared, one line each)
- Storage: stolen looks load and save in try/catch and the in-memory list keeps working (camera.html:888-895); storage-blocked run loaded.
- Badge shows v2.2 · Dec 29, 44px tall (camera.html:33, :236); the number matches meta build.
- Camera is released when the page hides and on pagehide (camera.html:1739-1746).
- Home link goes to the site root, or back in the phone frame (camera.html:1711-1715).
- No service worker; fonts are local; no sound; no em dashes.
- gc.zgo.at came from the home link landing on index.html.

### Version check
Badge taps to check: partial (own checker: "Checking", then reloads by itself on any text difference, no Update button; offline says "Could not check. No connection.") / Checks on its own: at launch only, silent reload / Tells user how: silent reload (launch) or toast then reload (tap).

### External hosts
None from the page (canonical and og:image URLs are metadata, not requests).

### Since last month
- Not reviewed last month (new this sweep).

## The Brief break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape
Note: the tap run hung at step 11 (tapping the answer box) and left only phone-1-load.png and no report.json. To make up for it I read all of brief.html and ran one short Playwright pass at 640x360 and 320x568: typed a problem, went through all nine questions to the finished brief. No errors, no sideways scroll, the finish panel scrolls and its buttons are reachable in landscape.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
None found.

### Improve (polish or feel)
- The example answer sits in the box as placeholder text in full-strength grey, so on a phone it can read as an answer already filled in (phone-1-load.png). Where: brief.html:274. Fix: start the placeholder with "e.g." or dim it more.
- The version badge text is 10 px (brief.html:47). The tap area is 44 px tall, but the number is hard to read.
- savePicture calls document.fonts.ready with no check; a very old browser would throw instead of showing the "Copy the words instead" note. Where: brief.html:468.

### Not a problem (checked and cleared, one line each)
- Problem is required: Next or any jump with no problem returns to question 1 with a clear note (:362-369); other questions can be skipped.
- Draft saves on every keystroke, with a memory copy when storage is blocked (:178-184); a stored draft with no problem reopens on question 1.
- Old "ideaDraft" from the short form is carried over, then removed on Start over (:196, :424).
- Sample view cannot be edited and "Start mine" returns to your own answers untouched.
- Email opens a mailto with subject and body; the note tells the user to press send and gives the address if nothing opened (:386).
- Copy falls back to a clear message when the clipboard is blocked (:463).
- Version block is byte-for-byte the reference; VC_CFG.save saves the draft before an update; regex reads v1.0 · Dec 28 2026, the badge shows v1.0 · Dec 28 (same number).
- vcheck: tap online said "You have the latest (v1.0 · Dec 28 2026)", offline said "Can't check right now".
- Tap targets: home 44, badge 44, chips 44, Next 48, text links 44 px.
- No em dashes; fonts from fonts/fonts.css; no service worker; no sound.

### Version check
Badge taps to check: yes. Checks on its own 4 s after opening and on return to the front (10 min gap); tells the user with the shared prompt and Update button (draft saved first).

### External hosts
- gc.zgo.at and motbuchanan.goatcounter.com: counts that the Brief was emailed, copied or saved, never the text (:20-29). Disclosed on the home page Privacy screen.
- mailto: motbuchanan.builds@gmail.com opens the user's own mail app only when they tap.

### Since last month
- New app (v1.0 · Dec 28), no earlier report.

## The Department break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Test note: the phone run was 5.12 s per tap and the iPad run 10.66 s per tap, so both tap tests are INCONCLUSIVE (no GPU). The storage-blocked run (3.73 s per tap, 19 steps) counts: no crashes, console errors, missing files or overflow. It left once, to the home screen, through a home link, which is normal. This is new since last month, so there is no earlier report for it. department.js is a 500 KB built file, so I read the parts for the version check, sound, storage and hosts, not every line.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
None found.

### Improve (polish or feel)
- In phone portrait the Tool room framing shows mostly blank wall. The pegboard of app icons and the bot are off the left edge (phone-2-after), though landscape shows them well (phone-3-landscape). This may be the camera caught mid-move on a slow machine. Check on a real phone, and if it holds, pull the portrait camera back or aim it at the pegboard.
- The update prompt sits over the Sound and "Turn it back" buttons in portrait while it is open (phone-2-after). It closes with OK, so this is minor.

### Not a problem (checked and cleared, one line each)
- report.json flags the badge as 103x24 px, but its ::after (inset -12px -8px) makes the tap area about 119x48 px (index.html:74-75).
- Sound stays off until the Sound button is tapped, is never saved, and suspends when the page is hidden. sounds.mp3 is fetched only on that first tap (department.js:6577-6636).
- The screening-room film is muted before play() (department.js:437), so nothing is heard on its own.
- No localStorage or sessionStorage at all, so blocked storage cannot break it.
- No service worker, so there are no caches to manage.
- Version agrees: meta build "v1.3 · Dec 31 2026", VC_CFG, badge "v1.3 · Dec 31". The harness tap got "You have the latest" online and "Can't check right now" offline.
- The automatic check runs only when the page is not framed (auto: parent===window), so the home screen's frame does not double-check.
- Fonts come from ../fonts/. 0 em dashes in index.html and department.js.
- source.zip (4 MB) in the folder is the stated build source (department.js:1), and nothing loads it.

### Version check
Badge taps to check: yes (Version check v1) / Checks on its own: 4 s after opening and on return to the front, when opened on its own / Tells user how: prompt with an Update button.

### External hosts
gc.zgo.at (GoatCounter count.js, index.html:21). It is disclosed in Settings > Privacy on the home page. count.js does not count inside a frame, as the page comment says. Nothing else.

### Since last month
New page, first review.

## The Watch break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Test note: phone 10.0, iPad 9.6 and storage blocked 8.2 s per tap, so all three tap tests are INCONCLUSIVE (no GPU). This review is a code read plus screenshots. No crashes, console errors or missing files in any run. The storage-blocked run left once through the "home" link, which is normal. This is new since last month.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- The launch version check can reload the page after the visitor has started. jumpToNewerBuild reloads whenever its 150 KB fetch finishes, with no time limit and no check of what is on screen. On a slow connection that can land after parts have been taken off, and the pulled parts are lost (only the look picks are saved). It also compares strings (build !== BUILD), so an older copy from a cache would "update" backwards. Where: watch.html:2201-2210. Fix: reload only within about 5 s of opening, only when nothing has been pulled, and only when the live number is higher. Otherwise show the badge prompt.
- A badge tap does not meet the contract. It fetches the page with no ?vc= (watch.html:2188) and compares strings (:2197). When it finds a difference it reloads by itself 0.7 s later, with no Update button (:2197). If the fetched page has no build tag it says "You have the newest version" (:2198). Fix: fetch location.pathname+'?vc='+Date.now(), compare numbers, and show "New version vY is ready" with an Update button. Treat a missing tag as "Can't check right now". The easiest route is to drop in the Version check v1 block with VC_CFG={v:BUILD,badge:'#mbVer'}.

### Improve (polish or feel)
- There is no automatic check a few seconds after opening or on return to the front, only the launch reload. The v1 block above adds both.
- The badge pill is 103x23 px. Its ::after (inset -10px -8px) takes the tap area to about 119x43, just under 44 (watch.html:69-72). Use inset:-11px -8px.
- The toast puts frame rate and detail level on the end of the update messages ("Drawing 14 frames a second..."). That is fine for Mot, but to a visitor it reads like debug text. Consider showing it only on a long press.

### Not a problem (checked and cleared, one line each)
- Storage: reads and writes are in try/catch (watch.html:1814, 1816, 2203, 2207), so blocked storage only loses the saved look.
- Sound: the ticking is off until "Ticking is off" is tapped. The AudioContext is made on that tap (watch.html:1778-1800).
- Offline tap says "Could not check. No connection." It never claims to be the latest.
- No service worker covers watch.html (weather-sw and paperwing-sw are scoped to their own pages).
- Fonts come from fonts/. 0 em dashes. Portrait and landscape both lay out cleanly (phone-1-load, phone-3-landscape).
- Version: meta build "v0.4 · Dec 29 2026", and the badge shows "v0.4 · Dec 29".

### Version check
Badge taps to check: partial (it checks, but compares strings, skips ?vc=, and reloads by itself with no Update button) / Checks on its own: at launch only (silent reload, no time guard) / Tells user how: toast, then a silent reload.

### External hosts
None contacted. motbuchanan.com appears only in the canonical link.

### Since last month
New page, first review.

## Card Games hub (cards.html) break report
Tested Jan 1 2027 · phone, iPad, storage blocked (partial), landscape
Note: the no-storage session froze after its load shot (only no-storage-1-load.png). The page uses no storage at all, so that session would behave like the others.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- The version badge does not check. Tapping it only shows "v1.2 loaded"; there is no VC_CFG or v1 block. Where: cards.html:100. Fix: add the shared Version check v1 block with VC_CFG {v:"v1.2 · Oct 24", badge:"#mbVer"} and a matching meta build line, and drop the toast handler.
- The badge is 103x23 px (report.json tiny_tap_targets). Where: cards.html:19 (.mb-ver padding 4px 9px). Fix: min-height:44px.

### Improve (polish or feel)
- The fixed badge sits over the bottom-right game card (phone-1-load.png, over Go Fish). Give .wrap about 60px bottom padding.
- Nothing links to this page (shelf.html opens its own card sheet; index.html has no card). Link it or retire it.
- Unused "coming soon" CSS (.sec, .soonwrap, .chip) can go. Where: cards.html:35-39.

### Not a problem (checked and cleared, one line each)
- Go Fish copy "The bot remembers what you ask for" is now true: gofish.html has a computer seat with memory (gofish.html:195-210).
- All 13 game links exist and open.
- No console errors or failed requests on phone or iPad; no sideways scroll; landscape fits.
- No storage, no sound, no em dashes, fonts from fonts/fonts.css.
- "nothing leaves your device": this page contacts nothing; gc.zgo.at came from index.html after the tester tapped home.

### Version check
Badge taps to check: no (toast "v1.2 loaded"). Checks on its own: none. Tells the user: none. No service worker.

### External hosts
None from this page.

### Since last month
- Fixed: Go Fish bot claim (Go Fish now has a bot).
- Still open: badge has no tap-to-check.
- Still open: badge 103x23 px and over the last card.
- Still open: no page links to the hub; unused CSS.

## Board Games hub (boardgames.html) break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape
All three sessions reported (215, 78 and 61 steps), no errors.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- The version badge does not check. Tapping it only shows "v1.2 loaded"; there is no VC_CFG or v1 block. Where: boardgames.html:83. Fix: add the shared Version check v1 block with VC_CFG {v:"v1.2 · Oct 24", badge:"#mbVer"} and a meta build line, and drop the toast handler.
- The badge is 103x23 px (report.json). Where: boardgames.html:20 (.mb-ver padding 4px 9px). Fix: min-height:44px.

### Improve (polish or feel)
- Nothing links to this page; shelf.html and index.html go straight to chess.html and checkers.html. Link it or retire it.

### Not a problem (checked and cleared, one line each)
- "Play the computer or pass the phone" is now true for both games: checkers.html has vs Computer and pass-and-play (checkers.html:54, :123).
- Chess and Checkers links exist; the storage-blocked run tapped into both with no errors this month.
- No sideways scroll, landscape fits, fonts from fonts/fonts.css, no storage, no sound, no em dashes.
- "Nothing leaves your device": the page itself contacts nothing; gc.zgo.at came from index.html after tapping home.

### Version check
Badge taps to check: no (toast "v1.2 loaded"). Checks on its own: none. Tells the user: none.

### External hosts
None from this page.

### Since last month
- Fixed: Checkers pass-and-play claim (Checkers now has both modes).
- Fixed: the Chess crash with storage blocked no longer shows in this run.
- Still open: badge has no tap-to-check.
- Still open: badge 103x23 px.
- Still open: no page links to the hub.

## Backgammon break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape
All three sessions reported (155, 51 and 39 steps) with no errors, no tiny tap targets and no em dashes.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- The win tally never counts. The score line under the board always reads "Player 1 0 · 0 Player 2". Finished games are saved by GN.recordGame under "gnl_bg_games", but updateBar reads Store.load(), which reads "bg_games", a key nothing ever writes. Confirmed in a browser: after a win the score still shows 0 · 0 and only gnl_bg_games exists. Where: backgammon.html:443 (reads Store / KEY from :189-191) vs :87 and :308 (writes gnl_ key). Fix: in updateBar use GN.readGames(KEY) instead of Store.load().
- New game wipes a game in progress with one tap and no question. The New game button sits right next to Roll. Where: backgammon.html:483. Fix: when phase is "move" or "roll" and any checker has moved, ask first (GN.confirmEnd is already in the shim, :89).
- A stale timer can run into the next game. After "no moves" the turn passes on a 1.1 s timer; if New game is tapped in that window the new game starts at once (pass and play needs no picker) and then the old timer fires endTurn: the flip winner's opening roll is thrown away and the other player is told to roll. Where: backgammon.html:278-279, newGame :202. Fix: keep the timer id and clearTimeout it in newGame, or tag timers with a game counter (gofish.html:195 does this with later()).
- Tapping New game during the 300 ms checker flight throws "Cannot set properties of null" each frame until it stops, because newGame sets animFly=null while the step loop still writes animFly.k. Nothing is lost, but the console fills with errors. Where: backgammon.html:295 and :206. Fix: in step, return if animFly is null.

### Improve (polish or feel)
- The win overlay is shown on a 500 ms timer; a New game tap inside that half second gets the old "wins" card laid over the fresh board. Where: backgammon.html:313. Fix: check phase==="over" inside the timer.
- Saved games have no memory copy when storage is blocked (GN.recordGame, :87), so the (fixed) tally would stay at 0 in private mode. Fine once the tally reads the same store.
- GN.statsButton is a no-op in the shim (:85), so the stats specials defined at :492-495 never show.

### Not a problem (checked and cleared, one line each)
- Move rules: entering from the bar, blocked points, hitting blots, bearing off exact and from the highest point, must-use-both-dice and the larger-die rule are all right (:221-268).
- Doubles play four times; "no moves" passes the turn on its own.
- Rules now say there is no doubling cube, and the end screen only claims a gammon, which the game detects (:491, :305).
- Title "Backgammon (2 Players)" and the opening message use no em dash now.
- Home link, Roll and New game are 44 px (a11y-dec9 block, :46); badge 111x36.
- Storage blocked: Store and TV mode reads guarded; 0 errors.
- Sound only after Roll and moves.
- Version block matches the reference; regex reads v1.0.2 · Dec 9, same as the badge. vcheck online "You have the latest", offline "Can't check right now".

### Version check
Badge taps to check: yes. Checks on its own 4 s after opening and on return; tells the user with the shared prompt and Update button.

### External hosts
None from backgammon.html (gc.zgo.at came from index.html after tapping Shelf).

### Since last month
- Fixed: doubling cube and backgammon claims removed from the rules.
- Fixed: em dashes in title and messages.
- Fixed: Home link is 44 px.
- Fixed: version badge added with tap-to-check.
- Still open: dice drawn small on phone (Improve, not rechecked on a real phone).

## Blackjack break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- None found.

### Improve (polish or feel)
- Rules say "Cash out any time", but Cash out only works between hands (correctly, since Dec). Where: blackjack.html:291. Fix: "Cash out between hands to bank the run."
- When your stack drops below the chip you picked (say you picked 50 and have 30), the bet becomes 30 but no chip is highlighted, so it is not clear what you are betting. Where: blackjack.html:176 and :248. Fix: show the bet amount next to Deal ("Deal 30").
- No split or insurance. Fine, but the rules could say so.
- Deck-box intro plays on every open, about 4.8 seconds. Where: cardintro.js:10 PLAY_MODE "always". Fix: "daily".
- Version badge is 36px tall, under the 44px standard. Where: blackjack.html:67 (.vbadge min-height:36px). Shared by all 13 card games.

### Not a problem (checked and cleared, one line each)
- Blackjack double pay is gone: phase goes to "dealer" and busy is set before the 500ms wait (:210).
- Double, Hit and Stand all check phase and busy, so double taps do nothing.
- Cash out is off unless the table is between hands (:187, :281).
- Soft aces, 3:2 payout, dealer stands on all 17s, shoe rebuilds under 15 cards.
- Storage blocked: 0 errors; session records are written but never shown, so nothing visible is lost.
- No overflow on phone, iPad or landscape; no em dashes; Home pill now 44px (:77).
- Sound only after taps (sfx.js, off by default until tapped).

### Version check
Badge taps to check: yes (vcheck: latest and offline messages correct) / Checks on its own: 4s after open and on return to the front / Tells user how: prompt with Update button. No service worker.

### External hosts
- None from the game. gc.zgo.at only after the tester tapped Home into index.html.

### Since last month
- Fixed: blackjack paid twice on a quick Stand.
- Fixed: Cash out mid-hand.
- Fixed: em dashes.
- Fixed: Home pill size.
- Fixed: no version badge.
- Still open: no memory fallback for records (harmless here, nothing reads them).
- Still open: intro on every open.

## Checkers break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- The score in the footer never goes up. It always reads "You 0 · 0 Computer" no matter how many games you win. Where: checkers.html:195 counts wins from Store.load(), which reads "checkers_games" (:109), but gameOver saves the result through GN.recordGame (:328), which writes "gnl_checkers_games" (:63). Nothing ever writes to the key the score reads. Fix: in updateBar use `GN.readGames(KEY)` instead of `Store.load()`.
- Message reads "You keeps jumping" during a chain jump. Where: checkers.html:318. Fix: use "You keep jumping" when the name is You (same idea as poss() at :104).
- Version badge is 36px tall, under the 44px standard. The Dec 9 tap-size pass skips it on purpose (:43). Where: checkers.html:35 `.vbadge{min-height:36px}`. Fix: min-height:44px.

### Improve (polish or feel)
- Tapping New game while a piece is mid-flight throws an error ("animFly is null") in the old animation. The new game is fine, it just logs an error. Where: checkers.html:308. Fix: at the top of step(), `if(!animFly)return;`.
- The board repaints every frame for the whole game, even when nobody is touching it (:283-285). That drains the battery on a phone left open. Repaint only while something moves, or slow the glow to a few frames a second.
- No draw rule, so two kings chasing each other can go on forever. A "no capture in 40 moves is a draw" rule would end it.
- Home still always goes to index.html, not back to the shelf (:91). The other shelf games go back when they came from the site.

### Not a problem (checked and cleared, one line each)
- Storage blocked: 0 errors; Store and TVMODE reads are guarded (:109-111).
- Computer turn: the 700ms delayed move rechecks turn and phase (:178), so New game during its think does not make it move on the new board.
- Forced captures and chain jumps match the Rules; a crowned piece ends its chain (:316).
- No overflow on phone, iPad or landscape; no tiny tap targets reported.
- No sound on load; only the win fanfare, after a move.

### Version check
Badge taps to check: yes (reads meta build, same number as the badge). Checks on its own 4s after opening and on return to the front. Tells the user with a toast and an Update button. Tapping Update mid-game drops the game in progress (no VC_CFG.save); fine since it only happens on tap.

### External hosts
None from checkers.html (gc.zgo.at came from navigating to index.html).

### Since last month
- Fixed: "You's turn" / "You's move" (poss() at :104).
- Fixed: Rules now describe the real game (vs the computer at medium, :350).
- Fixed: em dashes (0 left), Home link 44px, version badge added with tap-to-check.
- Still open: Home goes to index.html instead of back to the shelf.

## Chess break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- After you drag a piece to move it, the next tap on the board is ignored. The next player taps a piece and nothing happens; they have to tap again. Confirmed in a browser: drag e2 to e4, then tap e7 and e5, and Black has not moved; the same two taps again work. Where: chess.html:511 sets suppressClick=true after every drag, expecting a click that never comes (the pointer ends on a different square, so no click reaches a square), and tap() eats the next real tap at :602. Fix: clear it on a timer, `setTimeout(()=>suppressClick=false,0)` right after setting it at :511, or drop the flag and ignore clicks for 300ms after a drag.
- In two-player mode (vs Computer: Off, the default) Black is called "Computer": the turn badge says Computer and the message says "Computer to move." Confirmed in a browser. Where: shim matchStart always hands back a seat named Computer (chess.html:143), copied at :779. Fix: when botLevel is 0, name the seats White and Black.
- Opening message reads "You has White: your move." Where: chess.html:783. Fix: "You have White" when the name is You.
- Version badge is 36px tall, under 44px. Where: chess.html:97. Fix: min-height:44px.

### Improve (polish or feel)
- With Coach on, every move you make freezes the page for about 2 seconds while the blunder check runs, with no message. Where: chess.html:630 (analyze at level 9, msMult 0.6). Fix: show "Coach is looking..." and run it in a setTimeout, as the Hint button does (:716-717).
- The Coach warning still uses the native confirm() box; the relabel code looks for #gnConf, which does not exist (:638-640). Drop the dead code or build a small in-page dialog.
- Home still goes to index.html instead of back to the shelf (:173).

### Not a problem (checked and cleared, one line each)
- Storage blocked: 0 errors, the board loads; LS helper with memory fallback (:433).
- Computer turn: the bot waits on botBusy and rechecks phase, turn and level (:697-706); Takeback during its think is safe.
- Takeback vs the computer undoes both moves (:735).
- Draws (stalemate, repetition, fifty moves, material) come from chess-engine.js status().
- No overflow on phone, iPad or landscape; no tiny tap targets reported.
- No sound on load.

### Version check
Badge taps to check: yes (own copy of the block, only the last line differs; regex reads the same v1.1.2 as the badge). Checks on its own 4s after opening and on return to the front. Tells the user with a toast and Update button. Update mid-game drops the game in progress (no VC_CFG.save).

### External hosts
None.

### Since last month
- Fixed: storage-blocked crash (Break 8), board now loads in private mode.
- Fixed: em dashes, Home link 44px, version badge added.
- Still open: Black labelled "Computer" in two-player mode; "You has White"; native confirm for Coach; Home to index.html.

## Chinese Checkers break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- The score in the footer never goes up ("Player 1 0 · 0 Player 2" forever). Where: chinese.html:225 counts from Store.load() ("cc_games", :193), but gameOver saves with GN.recordGame (:304) to "gnl_cc_games" (:84). Fix: use `GN.readGames(KEY)` at :225.
- A player can never win if the other player leaves one marble in their own starting point, because the win needs all ten goal holes filled with your color. Where: chinese.html:298 `goal.every(k=>occ.get(k)===turn)`. A kid who forgets a marble makes the game endless; there is no way out except New game. Fix: count a win when every goal hole is full and at least one of them is yours (the common house rule), and say so in the Rules.
- Version badge is 36px tall, under 44px. Where: chinese.html:35. Fix: min-height:44px.

### Improve (polish or feel)
- The board is meant to spin to face the next player, but it snaps instead, because the spin starts its clock at 0 (:233 `})(0)`) so the first real frame is already past the end. Fix: pass performance.now(), as checkers.html:204 does.
- Holes are still small to hit on a phone: tap radius 4 to 4.5 percent of the board (:284-286). About 6 percent would help small fingers.
- If a player ever has no legal move there is no pass button. Very rare on this board, but it would soft-lock.
- New game while a marble is hopping logs an error from the old animation (:293). Fix: `if(!animFly)return;` at the top of step().

### Not a problem (checked and cleared, one line each)
- Storage blocked: 0 errors, Store and TVMODE guarded (:193-195).
- Taps are ignored during a hop or spin (:280), so no double moves.
- Hop chains found by search (:198-206) match the Rules.
- No overflow on phone, iPad or landscape; no sound on load.

### Version check
Badge taps to check: yes (meta build matches badge). Checks on its own 4s after opening and on return to the front. Tells the user with a toast and Update button.

### External hosts
None from chinese.html (gc.zgo.at came from navigating to index.html).

### Since last month
- Fixed: em dashes, Home link 44px, version badge added.
- Still open: small tap radius on phone.

## Code Breaker break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Tapping New game right after a round ends (in the 1.4 second pause) lets the old game finish on top of the new one. Confirmed in a browser in solo: crack the code, tap New game, pick Play solo, and the result screen pops up over the fresh game reading "Cracked in null!". In pass and play the old timer starts the old round 2 curtain instead. Where: codebreaker.html:299-302, the setTimeout in endRound is never cancelled. Fix: keep the timer id and clearTimeout it in newGame(), or check a game counter inside the timer.
- Color buttons are 38px and code slots 40px, under the 44px standard. Where: codebreaker.html:29 (.slot) and :35 (.pal). Fix: 44px each; the row still fits on a 320px phone (6 x 44 plus gaps).
- Version badge is 36px tall. Where: codebreaker.html:53. Fix: min-height:44px.

### Improve (polish or feel)
- In solo, when the code holds, the secret code is still never shown (:306). Show it on the result screen.

### Not a problem (checked and cleared, one line each)
- Solo now works: render() shows the solo line when there is no second player (:266), 0 errors in all runs.
- Feedback pegs count correctly, never counting a code peg twice (:213-220).
- Guess button is disabled until all four slots are filled (:263).
- Storage blocked: 0 errors.
- No overflow on phone, iPad or landscape; no sound on load.

### Version check
Badge taps to check: yes (meta build matches badge v1.1.2). Checks on its own 4s after opening and on return to the front. Tells the user with a toast and Update button.

### External hosts
None from codebreaker.html (gc.zgo.at came from navigating to index.html).

### Since last month
- Fixed: Play solo crash that froze the end of every solo game (Break 9).
- Fixed: em dashes, Home link 44px, version badge added.
- Still open: palette and slots under 44px; secret code not revealed when it holds.

## Dominoes break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape
All three sessions reported (164, 51 and 41 steps) with no errors, no tiny tap targets and no em dashes.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- The win tally never counts. The line reads "Player 1 0 · 0 Player 2" forever. Games are saved under "gnl_dom_games" by GN.recordGame, but updateBar reads Store.load(), which reads "dom_games". Confirmed in a browser after a finished game. Where: dominoes.html:227 (Store, KEY :200-203) vs :105 and :292. Fix: use GN.readGames(KEY) in updateBar.
- In pass and play, each player sees the other's hand. As soon as a bone is played, the next player's hand turns face up on the same screen while the first player is still holding the phone (handTop and handBot both sit on one screen, phone-1-load.png). Where: dominoes.html:245-247 (reveal = whoever's turn it is). Fix: after each play show a short "Pass to Player 2, tap when ready" cover and keep both hands face down until it is tapped.
- New game throws away a game in progress with one tap and no question. Where: dominoes.html:305. Fix: ask first when any bone has been played (GN.confirmEnd is in the shim, :107).
- A stale timer can run into the next game. A pass hands over on a 900 ms timer; tap New game in that window and the new game starts, then the old nextTurn fires and flips the turn away from the flip winner. Where: dominoes.html:280, newGame :212. Fix: clear the timer in newGame or tag it with a game counter.

### Improve (polish or feel)
- "Play it on which end?" has no way back. A player who taps a bone that fits both ends must play it. Where: dominoes.html:71, :263-267. Fix: add a Cancel button that hides endOv and clears pendingBone.
- "Rules: Draw" looks like a toggle chip but is a plain span that does nothing. Where: dominoes.html:69. Fix: style it as a label, or remove it since Rules already explains drawing.
- The win overlay shows on a 500 ms timer even if New game was tapped inside that time. Where: dominoes.html:298. Fix: check phase==="over" inside the timer.

### Not a problem (checked and cleared, one line each)
- Matching and orientation are right: a bone joins only a matching open end and is turned to fit (:207-208, :254-258); doubles sit crosswise.
- Draw only shows when nothing fits and the boneyard has bones; passes only when it is empty; two passes in a row ends a blocked game on lowest pips, with a tie handled (:275-286).
- Empty hand ends the game as "Domino!".
- Home link and buttons are 44 px (a11y-dec9, :61); badge 108x36.
- Storage blocked: reads guarded; 0 errors.
- No sound on load.
- Version block matches the reference; regex reads v1.0.1 · Dec 9, same as the badge. vcheck online "You have the latest", offline "Can't check right now".

### Version check
Badge taps to check: yes. Checks on its own 4 s after opening and on return; tells the user with the shared prompt and Update button.

### External hosts
None from dominoes.html (gc.zgo.at came from index.html after tapping Shelf).

### Since last month
- Fixed: em dashes in messages and Rules.
- Fixed: Home link is 44 px.
- Fixed: version badge added with tap-to-check.
- Still open: the "Rules: Draw" chip (it is also not a real control).

## Dots and Boxes break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Version badge is 36px tall, under 44px. Where: dots.html:34. Fix: min-height:44px.

### Improve (polish or feel)
- Claimed boxes show the first letter of the name, so in pass and play both players' boxes say "P" (Player 1, Player 2). Only the color tells them apart. Where: dots.html:216 `pc.name[0]`. Fix: show "1" and "2" (or the seat colors' initials).
- The score still shows twice, at the top (box counts) and in the footer (games won).
- In phone landscape the board stays at least 300px (:194), so the message and buttons sit below the fold; the page scrolls (media query), so it works, but a side-by-side layout would fit.

### Not a problem (checked and cleared, one line each)
- Computer turn: the 600ms delayed move rechecks phase and turn (:337); taps are blocked on its turn (:270).
- Completing a box gives another turn, for people and the computer (:281-285).
- 25 boxes means no ties; the tie text is unused but harmless.
- Taps snap to the nearest open line (:236-243).
- Storage blocked: 0 errors; if bot.js fails the game says so (:336).
- No tiny tap targets reported; no sound on load.

### Version check
Badge taps to check: yes (meta build matches badge). Checks on its own 4s after opening and on return to the front. Tells the user with a toast and Update button.

### External hosts
None from dots.html (gc.zgo.at came from navigating to index.html).

### Since last month
- Fixed: em dashes, Home link 44px, version badge added.
- Still open: score shown twice; board still capped at 440px on iPad.

## Euchre break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Wrong card named when you are the dealer and trump is ordered up: "You picked up the 2♦. Discard a card." There is no 2 in a euchre deck (phone-2-after.png shows it). Where: euchre.html:144 passes the suit into rankStr. Fix: rankStr(upcard.r).
- Trick cards cover the seat labels, so you lose "North · 5 (called)" and West's trick count. Seen in a 740x360 landscape check and the same layout in portrait. Where: euchre.html:273 (trick positions sit on the seat spots at :19). Fix: push trick cards toward the middle (for example top:22% for North, left/right 90px for West/East) so labels stay clear.
- The version badge lives only inside the Rules sheet, so it is invisible during play (vcheck: badge_visible false). Where: euchre.html:69. Fix: put the badge in the top bar or under the hand.

### Improve (polish or feel)
- Opponents are text only; small card-back fans would help on iPad.
- No sound toggle.
- Badge is 36px tall, under 44px.

### Not a problem (checked and cleared, one line each)
- Double tap on the last card of a trick is blocked now (:298).
- Sound resumes on first tap (:73 and :309), and the load-time bot beep stays silent until you tap.
- Rules sheet scrolls in landscape ("Got it" reachable in phone-3-landscape.png).
- Stick the dealer, bowers, going alone, sit-out turn order and 1/2/4 point scoring read correctly.
- Bid and alone buttons are rebuilt on every tap, so double taps cannot act twice.
- No storage used; storage-blocked run identical. No em dashes; Home and Rules now 44px.

### Version check
Badge taps to check: yes, but only from inside Rules / Checks on its own: 4s after open and on return / Tells user how: prompt with Update button. No service worker.

### External hosts
- None from the game. gc.zgo.at only after Home into index.html.

### Since last month
- Fixed: double tap played two cards.
- Fixed: sound never played.
- Fixed: Rules sheet could not scroll.
- Fixed: small Home and Rules pills.
- Still open: "picked up the 2♦" wrong card name.
- Still open: trick cards cover seat labels.

## Gin Rummy break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- New game during the Computer's turn still gives it a move on the new hand. New game is always shown; the pending setTimeout(botTurn) fires on the fresh deal, and botTurn only checks phase!=="over", so the Computer draws and discards on your turn (or twice if it goes first). The same leak hits the 700ms knock timer (endHand scores the new hand) and the 1100ms wash redeal. Where: gin.html:278 (button), :300 (botTurn guard), :318, :326. Fix: keep a hand counter, capture it when each timer is set, and return if it changed; also return from botTurn when turn!=="B".

### Improve (polish or feel)
- Knock does not let the other side lay off before counting; say so in the rules.
- After the Computer's turn leaves 2 or fewer stock cards, the wash fires 500ms later even if you already drew. Harmless, but the hand vanishes mid-turn. Where: gin.html:322-324.
- Deck-box intro on every open (cardintro.js:10).
- Badge is 36px tall, under 44px.

### Not a problem (checked and cleared, one line each)
- Draw, Discard and Knock re-render the footer at once, so double taps do nothing.
- Deadwood, gin bonus and undercut scoring read correctly.
- Storage blocked: 0 errors; records are written but never shown.
- No overflow on phone, iPad or landscape; no em dashes; Home pill now 44px.
- Sound only after taps.

### Version check
Badge taps to check: yes / Checks on its own: 4s after open and on return / Tells user how: prompt with Update button. No service worker.

### External hosts
- None from the game. gc.zgo.at only after Home into index.html.

### Since last month
- Fixed: em dashes.
- Fixed: Home pill size.
- Fixed: no version badge.
- Still open: New game during the bot's turn gives it an extra move.
- Still open: intro on every open.

## Go Fish break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Grammar when it is your turn: "Go Fish: You draws a card." and "You fished the 7 they wanted!". Where: gofish.html:236 and :233 build the line from the seat name "You". Fix: use "You draw" / "you wanted" when turn is "A".

### Improve (polish or feel)
- Em dashes were swapped for colons in places that now read oddly: "Go Fish: and You fished..." (:233), "Show it: and your turn continues!" (:288). Use a period or comma.
- Deck-box intro on every open (cardintro.js:10).
- Badge is 36px tall, under 44px.

### Not a problem (checked and cleared, one line each)
- There is a real computer player now (vsComputer in the shim, botTurn at :210), and it favours ranks you asked for, as the hub promises.
- Timers carry a game id (GID, :194-195), so New game mid-turn cannot leak a bot move.
- busy flag blocks double taps on a rank.
- Empty-hand refill and the "nobody can move" end read correctly; no endless bot loop is possible.
- Storage blocked: 0 errors; records are written but never shown.
- No overflow on phone, iPad or landscape; Home pill now 44px.

### Version check
Badge taps to check: yes / Checks on its own: 4s after open and on return / Tells user how: prompt with Update button. No service worker.

### External hosts
- None from the game. gc.zgo.at only after Home into index.html (the iPad run contacted nothing).

### Since last month
- Fixed: no computer player.
- Fixed: em dashes.
- Fixed: Home pill size.
- Fixed: no version badge.
- Still open: "You draws a card."
- Still open: intro on every open.

## Hearts break report
Tested Jan 1 2027 · phone, iPad (the storage-blocked tap run hung on the test machine; I loaded it myself with storage blocked instead)

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Trick cards sit on top of the seat labels and, in landscape, on your hand. In a 740x360 check North's and East's labels were hidden under their cards and East's card overlapped your 6♣; in a 390x844 check East's label was hidden too. Where: hearts.html:239 (trick positions on the same spots as the seats). Fix: move trick cards toward the middle of the table and keep them above the hand row.
- The version badge lives only inside the Rules sheet, so it is invisible during play (vcheck: badge_visible false). Where: hearts.html:75. Fix: put the badge in the top bar or under the hand.

### Improve (polish or feel)
- A tie at the end that includes you is shown as "You win!" even when shared. Where: hearts.html:217. Fix: "You tie for the win" when more than one low score.
- At 390px the Home pill wraps onto two lines ("⌂" over "Home"). Fix: white-space:nowrap on a.home.
- No sound toggle; badge is 36px tall.

### Not a problem (checked and cleared, one line each)
- Double tap on the 4th card is blocked now (:257).
- Storage blocked: I loaded it with storage throwing, passed 3 cards and played: 0 errors. The page uses no storage at all, so the tester hang was the machine.
- 2 of clubs lead, no points on the first trick, hearts-broken and shoot-the-moon scoring read correctly.
- Pass 3 button only works with exactly 3 picked, and rebuilding it blocks a double pass.
- Sound starts after your first tap (first hand is a pass hand), so nothing plays on its own.
- Rules sheet scrolls; Home and Rules now 44px; no em dashes; no overflow.

### Version check
Badge taps to check: yes, but only from inside Rules / Checks on its own: 4s after open and on return / Tells user how: prompt with Update button. No service worker.

### External hosts
- None from the game. gc.zgo.at only after Home into index.html.

### Since last month
- Fixed: double tap played two cards.
- Fixed: Rules sheet could not scroll.
- Fixed: small Home and Rules pills.
- Fixed: no version badge (but it is hidden in Rules).
- Still open: trick cards cover labels (now confirmed in landscape).

## Texas Hold'em break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- A quick double tap on Check or Call can act on the next street too. When your tap closes the street, closeStreet deals the next card and, if you act first there, renders a new Check button in the same spot straight away, so the second tap checks the flop (or turn) for you. Where: holdem.html:155 and :189-190 (openStreet then render, no pause), buttons at :141. Fix: ignore action taps for about 350ms after a street opens, or draw the new buttons after a short delay.
- An all-in bot folds when you bet, handing you the pot it should contest. With 0 chips it cannot call, so it folds. Where: holdem.html:176 (callOK && botChips>0). Fix: if botChips is 0, treat the bet as called and go to showdown (same for you at 0 chips).
- "Bot · in 0" while both players have already posted 10. Where: holdem.html:124 with deal() at :112 not adding blinds to botChipsIn/youChipsIn. Fix: add the 10 to both counters at the deal.
- Rules sheet still cannot scroll (.ov, holdem.html:38). At 640x360 it just fits (badge ends at 350px); any shorter screen or larger text pushes "Got it" off. Fix: overflow-y:auto and justify-content:flex-start.
- The version badge lives only inside the Rules sheet (vcheck: badge_visible false). Where: holdem.html:77. Fix: move it to the table.

### Improve (polish or feel)
- No sound toggle; badge is 36px tall.

### Not a problem (checked and cleared, one line each)
- "Your best" hand is right on flop and turn now: best7 tries every 5-card set (:92).
- Bet, raise, call and check flow closes each street correctly; one raise per street.
- Sound resumes on first tap (:82, :221); the load-time deal beep stays silent.
- No storage used; storage-blocked run identical. No em dashes; Home and Rules 44px; no overflow.

### Version check
Badge taps to check: yes, but only from inside Rules / Checks on its own: 4s after open and on return / Tells user how: prompt with Update button. No service worker.

### External hosts
- None from the game. gc.zgo.at only after Home into index.html.

### Since last month
- Fixed: wrong "Your best" hand on flop and turn.
- Fixed: sound never played.
- Fixed: small pills.
- Still open: "Bot · in 0" ignores blinds.
- Still open: Rules sheet cannot scroll.
- Still open: all-in bot folds (was Improve, now listed as Fix).

## Mancala break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Tapping New game (or the Rules: Kalah/Avalanche button, which also starts a new game) while stones are being sown drops the rest of the old move into the new game. Confirmed in a browser: tap a pit, tap New game, pick Pass and play, and the fresh board holds 50 stones instead of 48. The old move can also end the game or hand the computer a turn. Where: mancala.html:252-262, the sowing setTimeout chain keeps running and writes to the new pits array; newGame (:210) does not stop it. Fix: bump a game id in newGame() and have step() stop when the id has changed.
- The score in the footer never goes up. Where: mancala.html:224 counts from Store.load() ("mancala_games", :189), but endGame saves with GN.recordGame (:314) to "gnl_mancala_games" (:86). Fix: use `GN.readGames(KEY)` at :224.
- The Rules never mention Avalanche, though the footer button switches to it. Where: Rules at mancala.html:378-386; Avalanche logic at :230-237. Fix: add a short section: "Avalanche: if your last stone lands in a pit that already had stones, scoop them all up and keep sowing; you stop in an empty pit or your store."
- Version badge is 36px tall. Where: mancala.html:35. Fix: min-height:44px.

### Improve (polish or feel)
- Rules still say "your store (the big bowl on your right)" (:379); the board is vertical with stores top and bottom. Say "the big bowl at your end".
- Switching Kalah/Avalanche mid-game restarts without asking (:393). Ask first, or apply the change from the next game.

### Not a problem (checked and cleared, one line each)
- Computer turn: its 650ms delayed move rechecks phase and turn (:307); taps are blocked on its turn (:370).
- Kalah capture, free turn and end sweep match the Rules (:244-247, :264-266).
- Storage blocked: 0 errors, mode and records guarded (:189-190, :227-228).
- Phone landscape scrolls (max-height media query); no tiny tap targets; no sound on load.

### Version check
Badge taps to check: yes (meta build matches badge). Checks on its own 4s after opening and on return to the front. Tells the user with a toast and Update button.

### External hosts
None from mancala.html (gc.zgo.at came from navigating to index.html).

### Since last month
- Fixed: em dashes, Home link 44px, version badge added.
- Still open: "big bowl on your right" in the Rules.

## Old Maid break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Header still says "You’s turn". Where: oldmaid.html:204 adds "’s turn" to the name "You". Fix: "Your turn" when turn is "A".
- Timers from an old game act on a new one. Tapping New game right after the last pair (within 700ms) lets the pending finish() end the fresh deal with a result screen; tapping it while the Rival is about to draw can give the Rival two draws on a new deal where it goes first. Where: oldmaid.html:172, :220, :225 (timers) and botTurn at :230 (checks only phase and turn). Fix: keep a game counter, capture it in each setTimeout, and return if it changed (gofish.html:194-195 already does this).

### Improve (polish or feel)
- playerName is never declared; it works only because the page is not in strict mode. Where: oldmaid.html:158. Fix: add `let playerName="You";` with the other state.
- Deck-box intro on every open (cardintro.js:10).
- Badge is 36px tall, under 44px.

### Not a problem (checked and cleared, one line each)
- busy flag blocks double taps on the Rival's cards.
- A real bot plays the Rival seat; the game ends when one card is left.
- Storage blocked: 0 errors; records are written but never shown.
- No overflow on phone, iPad or landscape; no em dashes; Home pill now 44px.
- Sound only after taps.

### Version check
Badge taps to check: yes / Checks on its own: 4s after open and on return / Tells user how: prompt with Update button. No service worker.

### External hosts
- None from the game. gc.zgo.at only after Home into index.html.

### Since last month
- Fixed: em dashes.
- Fixed: Home pill size.
- Fixed: no version badge.
- Still open: "You’s turn".
- Still open: New game timer leak (was Improve, now Fix since it can show a false result).
- Still open: intro on every open.

## Poker break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Rules sheet is cut off in phone landscape and cannot scroll. In a 640x360 check the title sat 12px above the top edge and the version badge ran 12px past the bottom, with no way to scroll to either. "Got it" was still visible there, but a shorter screen loses it. Where: poker.html:44 (.ov has no overflow). Fix: overflow-y:auto and justify-content:flex-start on .ov (the euchre/hearts sheets already do this).
- A quick double tap on Draw or Stand pat can check for you. When you act first after the draw, doDraw renders Check and Bet in the same spot straight away, so the second tap lands on Check. Where: poker.html:223-224 with buttons at :205. Fix: ignore action taps for about 350ms after the draw, or draw the bet buttons after a short delay.
- Calling a short bet costs you a full 10. If the bot bets its last 5 chips, youCall still takes 10. Where: poker.html:259. Fix: call the amount the bot actually put in (track the bet size).
- The version badge lives only inside the Rules sheet (vcheck: badge_visible false). Where: poker.html:93. Fix: move it to the table.

### Improve (polish or feel)
- matchEnd() is still an empty function and can never run (award already ends the match). Delete it or wire it. Where: poker.html:304.
- No sound toggle; badge is 36px tall.

### Not a problem (checked and cleared, one line each)
- Bot checking first no longer skips your turn: a checks counter needs both checks before showdown (:256-257, :273).
- Draw limit of 3 with a toast; evaluator handles the A-2-3-4-5 wheel and tie breaks.
- Sound resumes on first tap (:99, :312); the load-time deal beep stays silent.
- No storage used; storage-blocked run identical. No em dashes; Home and Rules 44px; no overflow in portrait.

### Version check
Badge taps to check: yes, but only from inside Rules / Checks on its own: 4s after open and on return / Tells user how: prompt with Update button. No service worker.

### External hosts
- None from the game. gc.zgo.at only after Home into index.html.

### Since last month
- Fixed: bot checking first skipped your turn.
- Fixed: sound never played.
- Fixed: small pills.
- Still open: Rules sheet cannot scroll (now confirmed cut off in landscape).
- Still open: empty matchEnd().

## Rummy break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Bot card row still runs off the screen at the start of each round on phones (34px overflow on phone and storage-blocked runs). phone-1-load.png shows ten card backs touching the right edge and the "Bot: 10 cards" label pushed off the left. Where: rummy.html:20 (#oppRow is a non-wrapping centered flex row) and :211-214. Fix: overlap the backs (margin-left:-18px on .card.mini.back after the first) or add flex-wrap:wrap, and put the label on its own line.
- The version badge lives only inside the Rules sheet (vcheck: badge_visible false). Where: rummy.html:105. Fix: move it to the table.

### Improve (polish or feel)
- The bot's meld sound is backwards: it beeps when it still holds cards, melded or not. Where: rummy.html:329 (if(hands[1].length)). Fix: beep only when it laid something down.
- Drawing from an empty stock ends the round by count with no warning; the rules do not mention it. Say so in the rules.
- Tie on a count goes to you (y<=b, :356). Fine as a house rule; say so.
- No sound toggle; badge is 36px tall.

### Not a problem (checked and cleared, one line each)
- Going out by discarding your last card now ends the round, for you (:286) and the bot (:339).
- Draw, Discard and Lay down rebuild at once; double taps land on disabled buttons.
- Sound resumes on first tap (:116, :385).
- Rules sheet scrolls now.
- No storage used; storage-blocked run identical. No em dashes; Home and Rules 44px.

### Version check
Badge taps to check: yes, but only from inside Rules / Checks on its own: 4s after open and on return / Tells user how: prompt with Update button. No service worker.

### External hosts
- None from the game. gc.zgo.at only after Home into index.html (the storage-blocked run contacted nothing).

### Since last month
- Fixed: discarding your last card did not go out (the old Break).
- Fixed: Rules sheet could not scroll.
- Fixed: sound never played.
- Fixed: small pills.
- Still open: bot card row overflow.
- Still open: backwards meld beep.

## Shut the Box break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- In solo the header still reads "You's round" (seen in phone-3-landscape.png). Where: shutbox.html:238. Fix: "Your round" when the name is You.
- Tapping New game in the short pause after a round ends lets the old round finish inside the new game. In pass and play the new game skips Player 1's round and goes straight to Player 2; in solo a "Round over" screen pops up over the new game. Where: the endRound timers at shutbox.html:282 and :293 are never cancelled by newGame (:224). Fix: keep the timer id and clearTimeout it in newGame(), or check a game counter inside the timer.
- Rules "One die" say you "may" roll one die and that "the button appears" (:334), but there is no button: one die is rolled automatically once 7, 8 and 9 are down (:269). Fix the text: "Once 7, 8 and 9 are down, you roll one die."
- Version badge is 36px tall. Where: shutbox.html:53. Fix: min-height:44px.

### Improve (polish or feel)
- Roll still plays the dice sound before checking whether a roll is allowed (:268), so mashing Roll rattles. Move S("dice") after the guard.

### Not a problem (checked and cleared, one line each)
- Phone landscape: the footer can now be scrolled to (max-height media query at :55).
- Solo handles the missing second player (:258-259).
- Roll is guarded against double taps while dice tumble (:268).
- A shut box ending the match at once is what the Rules say (:337).
- Storage blocked: 0 errors; no sound on load.

### Version check
Badge taps to check: yes (meta build matches badge). Checks on its own 4s after opening and on return to the front. Tells the user with a toast and Update button.

### External hosts
None from shutbox.html (gc.zgo.at came from navigating to index.html).

### Since last month
- Fixed: landscape footer unreachable; em dashes; Home link 44px; version badge added.
- Still open: "You's round"; One die Rules text; dice sound before the guard.

## Snakes & Ladders break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- Tapping New game while a token is still moving carries that move into the new game. Confirmed in a browser: roll, tap New game, pick Pass and play, and 3 seconds later Player 1 sits on square 6 of the "new" game, and the Roll button stays greyed out until the old move ends. Where: snakes.html:273-293, the die, walk and slide callbacks keep running, and newGame (:248) does not reset `rolling` or stop them. Fix: bump a game id in newGame(), set rolling=false there, and have the callbacks stop when the id has changed.
- Version badge is 36px tall. Where: snakes.html:34. Fix: min-height:44px.

### Improve (polish or feel)
- Roll still plays the dice sound before checking whether a roll is allowed (:273). Move S("dice") after the guard.
- Die placement on iPad was not rechecked this month (last month it sat in the far corner).

### Not a problem (checked and cleared, one line each)
- Rules now describe the bounce back from 100, with a correct example (:332 vs :267-269).
- Six rolls again and the computer's turn both work (:291, :294-295); taps are blocked on the computer's turn.
- Storage blocked: 0 errors.
- Phone landscape scrolls (max-height media query); no tiny tap targets; no sound on load.

### Version check
Badge taps to check: yes (meta build matches badge). Checks on its own 4s after opening and on return to the front. Tells the user with a toast and Update button.

### External hosts
None from snakes.html (gc.zgo.at came from navigating to index.html).

### Since last month
- Fixed: Rules vs bounce-back mismatch; em dashes; Home link 44px; version badge added.
- Still open: dice sound before the guard.

## Solitaire break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- None found.

### Improve (polish or feel)
- The timer starts while the deck-box intro is still playing, so the first 4 to 5 seconds count against you. Where: solitaire.html:152 (GS.start at deal). Fix: start the clock on the first move.
- No undo and no "no more moves" hint.
- Deck-box intro on every open (cardintro.js:10).
- Badge is 36px tall, under 44px.

### Not a problem (checked and cleared, one line each)
- Tapping the stock clears any selection, so a stale pick cannot move the wrong waste card (:308).
- Only valid runs move; King-only to empty columns; foundations lock to the first Ace's suit.
- Exposed tableau cards flip after a move; stock recycle is a bounded loop.
- Storage blocked: 0 errors; win records are written but never shown.
- No overflow on phone, iPad or landscape; no em dashes (the stats fallback is now "-"); Home pill 44px.
- Sound only after taps.

### Version check
Badge taps to check: yes / Checks on its own: 4s after open and on return / Tells user how: prompt with Update button. No service worker.

### External hosts
- None from the game. gc.zgo.at only after Home into index.html (the iPad run contacted nothing).

### Since last month
- Fixed: em dashes.
- Fixed: Home pill size.
- Fixed: no version badge.
- Still open: timer runs during the intro.
- Still open: no undo.
- Still open: intro on every open.

## Spades break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- The bid box offers "Bid 0 (nil)", but nil is scored as an ordinary zero bid: any tricks you take just count as bags, with no nil bonus or penalty. The rules never mention nil either. Where: spades.html:229 (label) and :196 (scoring). Fix: either score nil (+100 if the bidder takes no tricks, -100 if they take any, scored apart from the partner) or drop the "(nil)" label and set the minimum bid to 1.
- botPlay still declares a local `var over` (the spade list), which hides the global game-over flag, so the `if(over)return` at the top of botPlay never fires. Harmless today because no bot timer outlives a hand, but the guard is dead. Where: spades.html:170 (shadows :149). Fix: rename the local to `overs`.
- Trick cards sit on top of the seat labels (same layout as hearts and euchre, confirmed there in a landscape check). Where: spades.html:220. Fix: move trick cards toward the middle of the table.
- The version badge lives only inside the Rules sheet (vcheck: badge_visible false). Where: spades.html:67. Fix: move it to the table.

### Improve (polish or feel)
- Both teams past 500 on the same tied score shows "West + East win". Handle the tie.
- No sound toggle; badge is 36px tall.

### Not a problem (checked and cleared, one line each)
- Double tap on the 4th card is blocked now (:235).
- Confirm rebuilds at once, so a double tap cannot start play twice.
- Spades-broken, follow-suit, trump and bag penalty (every 10 bags is -100) read correctly.
- Sound starts after the Confirm tap, so it unlocks and nothing plays on its own.
- Rules sheet scrolls; no storage used; storage-blocked run identical; no em dashes; Home and Rules 44px.

### Version check
Badge taps to check: yes, but only from inside Rules / Checks on its own: 4s after open and on return / Tells user how: prompt with Update button. No service worker.

### External hosts
- None from the game. gc.zgo.at only after Home into index.html.

### Since last month
- Fixed: double tap played two cards.
- Fixed: Rules sheet could not scroll.
- Fixed: small pills.
- Still open: `var over` shadowing.
- Still open: trick cards cover labels.
- New: "nil" shown but not scored as nil.

## Tonk break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- The version badge lives only inside the Rules sheet (vcheck: badge_visible false). Where: tonk.html:106. Fix: move it to the table.

### Improve (polish or feel)
- The bot's meld sound is backwards: it beeps when it still holds cards, melded or not. Where: tonk.html:349. Fix: beep only when it laid something down.
- Ties go different ways: a count at an empty stock goes to you (y<=b, :382), but a tie on a drop counts as caught (:376, :318). Say which in the rules.
- Drawing from an empty stock ends the round by count with no warning. Say so in the rules.
- No sound toggle; badge is 36px tall.

### Not a problem (checked and cleared, one line each)
- Emptying your hand by discarding your last card wins the round now, for you (:298) and the bot (:359).
- Rules sheet scrolls now; "Got it" reachable in landscape.
- Instant Tonk and double Tonk redeal paths end cleanly; the Tonk beep at load stays silent until you tap.
- Drop checks turn, phase and over, so a double tap cannot score twice.
- Sound resumes on first tap (:117, :423).
- No storage used; storage-blocked run identical. No em dashes; Home and Rules 44px; bot row is 5 cards so no overflow.

### Version check
Badge taps to check: yes, but only from inside Rules / Checks on its own: 4s after open and on return / Tells user how: prompt with Update button. No service worker.

### External hosts
- None from the game. gc.zgo.at only after Home into index.html.

### Since last month
- Fixed: discarding your last card did not win (old Break).
- Fixed: Rules sheet cut off in landscape (old Break).
- Fixed: sound never played.
- Fixed: small pills.
- Still open: tie rules not stated.

## Ultimate Tic-Tac-Toe break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- The Rules say a full big board with no line is a draw (:282), but the game gives the win to whoever took more small boards (:253-255, "Most boards when the grid filled"). Fix: either change the Rules to "if the grid fills with no line, most small boards wins", or make it a draw.
- In phone landscape the cells shrink to about 7px and the game is close to unplayable (phone-3-landscape.png: a tiny board in the middle of an empty screen). Where: uttt.html:212 sizes the board from `innerHeight-230`, which is about 130px on a 360px tall screen. Fix: let the page scroll in short screens and size from width, e.g. `Math.min(innerWidth-32, Math.max(innerHeight-230, 300), 440)`, or put the footer beside the board in landscape.
- Version badge is 36px tall. Where: uttt.html:44. Fix: min-height:44px.

### Improve (polish or feel)
- "Board 2 awaits" still uses numbers that appear nowhere on the board (:258). The green outline already shows it; say "the outlined board".
- Portrait phone cells are about 29px, small but workable for a 9x9 grid.

### Not a problem (checked and cleared, one line each)
- Forced board and free move logic is correct (:245-247, :256); taps on the wrong board do nothing.
- Cells are disabled once played, so double taps cannot double-move (:231).
- Storage blocked: 0 errors; resize rebuilds the board without losing the game (:274).
- No sound on load.

### Version check
Badge taps to check: yes (meta build matches badge). Checks on its own 4s after opening and on return to the front. Tells the user with a toast and Update button.

### External hosts
None from uttt.html (gc.zgo.at came from navigating to index.html).

### Since last month
- Fixed: em dashes, Home link 44px, version badge added.
- Still open: "board N awaits" numbering.

## War break report
Tested Jan 1 2027 · phone (the iPad and storage-blocked tap runs did not finish on the test machine; I loaded it myself with storage blocked instead)

### Breaks (a real person gets stuck or loses something)
- None found.

### Fix (real defect, not blocking)
- The win/loss line in the footer never moves with storage blocked: it is rebuilt from GN.readGames, which returns [] when storage throws, and recordGame has no memory fallback. Where: war.html:170-172, shim recordGame/readGames at :109-110. Fix: keep an in-memory array in the shim and use it when localStorage throws.
- New game during a war keeps the old war running on the new decks. The pending fight() and award() timers still fire, pull cards from the fresh decks and push the old table cards into them (the deck can pass 52 cards), and can even end the new game. Where: war.html:188-191 and :197-198, New game at :216 (not blocked while busy). Fix: ignore New game while busy, or keep a game counter and have each timer return if it changed.

### Improve (polish or feel)
- Deck-box intro on every open (cardintro.js:10).
- Badge is 36px tall, under 44px.

### Not a problem (checked and cleared, one line each)
- End text is honest at the 200-round cap now ("Round limit reached. X leads 30 to 22.", :208).
- Rules now match the code for running dry: you put down what you have and your last card fights (:223).
- Battle ignores taps while a round resolves (busy flag).
- Storage blocked: 0 errors in my run, five battles played.
- No overflow on phone or landscape; no em dashes; Home pill 44px.
- Sound only after taps.

### Version check
Badge taps to check: yes / Checks on its own: 4s after open and on return / Tells user how: prompt with Update button. No service worker.

### External hosts
- None from the game. gc.zgo.at only after Home into index.html.

### Since last month
- Fixed: end text at the round cap.
- Fixed: rules vs code on funding a war.
- Fixed: em dashes.
- Fixed: Home pill size.
- Fixed: no version badge.
- Still open: footer score with storage blocked.
- Still open: New game during a war (was Improve, now Fix).
- Still open: intro on every open.

## Field Journal break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found. Phone 150 taps, iPad 50, no-storage 37: 0 uncaught errors, 0 console errors, 0 failed requests.

### Fix (real defect, not blocking)
- Badge check skips the "New version vY is ready" step. A tap shows "Checking for an update..." and, if the live build differs, toasts "Updating to vY..." and reloads 600ms later with no Update button and no close-and-reopen note. Where: index.html:1228-1235. Fix: show the live version with an Update button; Update calls reg.update(), posts SKIP_WAITING to a waiting worker, reloads on controllerchange, and says to close and reopen if the old number still shows. Notes already save on each keystroke, so no data is at risk.
- Compares by string, not number, and fetches without ?vc=. If the server briefly hands back an older copy, m[1] !== VERSION still fires, the app "updates" to the older number and then says "The update isn't fully live yet". Where: index.html:1225-1228 (tap) and :1251-1253 (launch buster). Fix: fetch location.pathname+'?vc='+Date.now() with cache:'no-store' and act only when the live number is higher.
- No automatic check a few seconds after opening or on return to the front. The only automatic check is the once-per-session launch buster (index.html:1248-1255). Fix: run the quiet check about 4 seconds after open and on visibilitychange to visible, prompting only when the live number is higher. Dropping in the shared Version check v1 block with VC_CFG={v:'v5.6 · Dec 1',badge:'#version-badge'} covers all three items.

### Improve (polish or feel)
- Version badge is still 32px tall, under the 44px standard, and covers the last line of the region-picker footer text until you scroll (phone-1-load.png). Where: index.html:379-391. Fix: min-height:44px, and add bottom padding to the setup screen equal to the badge height.
- Filter chips (All, Seen, Not yet, Common...) are about 26px tall (padding 3px 10px, 13px font). Where: index.html:136-140. Fix: min-height:44px or padding:10px 12px.
- With storage blocked the app works, but never tells the user sightings vanish when the tab closes (writes fall to memory silently, index.html:729-743). Show a one-line notice pointing to Export my list.
- The worker stores every ?v= reload URL as its own shell cache entry (sw.js:87-93). Strip the query before cache.put.

### Not a problem (checked and cleared, one line each)
- Storage: store/recall wrap localStorage in try/catch with a memory fallback (index.html:729-743); no-storage run clean, Export downloaded a backup.
- sessionStorage use in the checker is inside try/catch (index.html:1230, :1243, :1250).
- Service worker deletes only caches starting with field-journal- (sw.js:43); cache version v5.6 matches badge, VERSION const (:715) and meta build (:7).
- Worker is network-first for everything same-origin, so a version fetch always reaches the network when online.
- Offline tap says "No connection, could not check"; a failed fetch says "Could not check right now". Never a false "latest".
- Empty yellow strip under the header in the no-storage shot is the decorative header-tape (index.html:115), not a blank notice.
- Filter row scrolls sideways by design (overflow-x:auto, index.html:131-134); nothing is cut off.
- Fonts self-hosted (fonts.css + woff2). No em dashes in visible text. No sound. No horizontal overflow in any run. Fit check 0 problems.

### Version check
Badge taps to check: partial (Checking..., then "newest version" or an immediate reload with no Update button; string compare; no ?vc=) / checks on its own: once per session at launch only / tells user how: toast after a tap, silent one-time reload at launch.

### External hosts
- None. Every request stayed on the app's own origin in all three runs.

### Since last month
- Fixed: home card status now says v5.6, matching the badge.
- Fixed: Spectra and RoughCut workers no longer delete Field Journal's caches (both now filter on their own prefix).
- Still open: no Update button on tap, string compare, no ?vc=.
- Still open: no check on return to the front.
- Still open: badge 32px, no storage-blocked notice, ?v= entries piling up in the shell cache.

## Spectra break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

### Breaks (a real person gets stuck or loses something)
- None found. Phone 150 taps, iPad 50, no-storage run: 0 uncaught errors, 0 console errors. The only dialog was the intended "Leave this session?" confirm.

### Fix (real defect, not blocking)
- Google Fonts still load. Fraunces and Hanken Grotesk come from fonts.googleapis.com and fonts.gstatic.com on every load (seen in all three runs), and the worker caches them. Data leaves the device, and with no network the headings fall back to Times (phone-1-load.png shows the serif fallback). Where: index.html:17 (@import), sw.js:31-40. Fix: put the woff2 files in the repo (or use the site's fonts/ folder copies) with local @font-face rules, add them to SHELL, and delete the googleapis branch in sw.js.
- Tapping Update mid-capture throws away the session with no warning. The version prompt can pop up on its own 4 seconds after open or on return to the front. Switching tabs asks "Leave this session? Progress so far is not saved." (index.html:1172), but Update reloads without that check, and VC_CFG has no save hook. Where: index.html:1240 (VC_CFG), update() in the block at :1279-1292. Fix: add save:()=>{} plus a guard, e.g. VC_CFG.save that confirms when draft is set, or hold the auto prompt while draft is non-null.
- Small tap targets. Guide, Import and Export are 55 to 58 by 30px, Skip the tour is 82 by 16px, and the version badge is 107 by 12px (report.json tiny_tap_targets). Where: index.html:41-42 (.iconbtn), :208 (.ob-skip), :175-176 (#buildStamp). Fix: min-height:44px on .iconbtn; padding:12px 16px on .ob-skip; padding:14px 12px on #buildStamp span and raise its opacity.

### Improve (polish or feel)
- The storage banner still sits over Guide, Import and Export until the user taps the X (no-storage-1-load.png). It no longer traps anyone, but pushing the page down (body padding-top while .on) would keep the Export button it mentions visible. Where: index.html:170-172.
- First tour slide: Next sits right of center because Back is visibility:hidden and still takes its space (phone-1-load.png). Where: index.html:1144. Use display:none.
- Badge text is 10px at 55% opacity (index.html:175), hard to see.

### Not a problem (checked and cleared, one line each)
- Storage banner now has a 44px close button (index.html:173, :574-576); last month's trap is gone.
- No errors with storage blocked: checkForUpdate's sessionStorage read is inside try (index.html:1216-1222).
- localStorage goes through lsGet/lsSet helpers with in-memory fallback; finishing a session with storage blocked auto-exports.
- Service worker deletes only spectra- caches (sw.js:18); cache name spectra-v2-4 matches badge v2.4 and home card "v2.4".
- sw.js:29 lets ?vc= go straight to the network.
- Launch check reloads silently only onto a higher number and only within 6 seconds of opening (index.html:1221): allowed one-time launch reload.
- Badge text "Spectra v2.4 · Dec 1" and regex read "v2.4 · Dec 1" agree; tap online gave "You have the latest (v2.4 · Dec 1)", offline gave "Can't check right now".
- No sound on load; notes play only after a tap. No visible em dashes. No horizontal overflow. Fit check 0 problems.

### Version check
Badge taps to check: yes (shared v1 block; Checking, latest, or New version with Update; offline "Can't check right now") / checks on its own: 4 seconds after open and on return to the front, plus a launch check that reloads onto a higher number within 6 seconds / tells user how: prompt with Update button (one-time silent reload at launch).

### External hosts
- fonts.googleapis.com and fonts.gstatic.com on every load (index.html:17). Remove by self-hosting.

### Since last month
- Fixed: worker no longer deletes other apps' caches (sw.js:18).
- Fixed: storage banner has a close button.
- Fixed: storage-blocked launch check no longer throws.
- Fixed: badge has real tap-to-check; launch check now uses ?vc= and a number compare.
- Still open: Google Fonts.
- Still open: small tap targets (Guide/Import/Export, Skip the tour, badge).
- Still open: off-center Next on the first tour slide; faint badge.

## RoughCut break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Note: the test browser cannot encode AAC, so every run stopped at "This browser can't run RoughCut" and the tester could only tap the badge. The editor was reviewed from source.

### Breaks (a real person gets stuck or loses something)
- The app still reloads without asking when a new worker takes over off the editor screen. app.js calls reg.update() at launch; the new worker then precaches several MB (transformers.min.js, mediabunny.js, ort-web and the rest) and calls skipWaiting, so controllerchange can fire well after launch. On the Projects screen it calls location.reload() straight away, which can land mid "Open file...", mid new-project naming, or on the Settings/model download sheet. Where: app.js:21-24. Fix: drop the immediate reload and always take the "Update ready · tap" path (app.js:25-26), or reload silently only if controllerchange comes within the first few seconds after launch.

### Fix (real defect, not blocking)
- Home card files list still links ffmpeg/ffmpeg-core.wasm, which is not in the repo (only ffmpeg-core.wasm.gz), so that link 404s. Where: /home/claude/site/index.html:1006 (roughcut entry in APPINFO). Fix: change it to ffmpeg/ffmpeg-core.wasm.gz.
- Four visible em dashes in toasts. Where: app.js:55, ui.js:1717, ui.js:1722, ui.js:1876 (written as \u2014). Fix: use a colon or a middle dot.
- Badge tap target is 99 by 31px (report.json), smaller still in the editor. Where: app.css:71-74, :457. Fix: min-height:44px.
- The badge's HTML fallback text is a stale "v0.49 · Oct 29". app.js replaces it, but if app.js or any imported module fails to load, the user sees the wrong version. Where: index.html:20. Fix: set it to "v0.50 · Dec 1" and bump it with every release.

### Improve (polish or feel)
- VC_CFG has no save hook, so Update does not flush the 400ms debounced autosave first. Where: index.html:480. Fix: expose flushSave and set VC_CFG.save to call it (the block already calls C.save before reloading).
- The gate says it "needs Chrome or Edge on Android, Windows, or macOS" (index.html:365), while export.js has an Apple WebKit ffmpeg route and the home card says "Android and iPhone alike". Make them agree.
- ffmpeg/ files are not precached (sw.js CORE), so on iPhone an offline export comes out silent (export.js:518-527 falls back to a silent video). Precache them or tell the user audio needs a connection the first time.

### Not a problem (checked and cleared, one line each)
- ffmpeg-audio.js is now in the precache list (sw.js:23), so the first offline launch works.
- Service worker deletes only roughcut- caches (sw.js:60); cache roughcut-v50 matches badge v0.50, VERSION in app.js:9, meta build and home card "v0.50".
- sw.js:72 lets ?vc= go to the network; navigation is cache-first but the version check bypasses it.
- Badge tap runs the shared check through ui.js:2023 (VC_CFG badge:null on purpose, since the app wires it after initUI). Screenshot shows "You have the latest (v0.50 · Dec 1)" with OK.
- Mid-edit worker takeover waits and turns the badge into "Update ready · tap" (app.js:25-26).
- localStorage goes through a probed wrapper with in-memory fallback (state.js:20-50); no-storage run clean.
- Fonts self-hosted woff2. No sound on load. No horizontal overflow. Fit check 0 problems.
- The capability gate on the test machine is honest for a browser with no AAC encoder.

### Version check
Badge taps to check: yes (ui.js:2023 calls VC.check; Checking, latest, or New version with Update; offline "Can't check right now") / checks on its own: shared block 4 seconds after open and on return to the front, plus SW reg.update() at launch / tells user how: prompt with Update button, but a worker takeover still reloads silently on the Projects screen and shows "Update ready · tap" in the editor.

### External hosts
- huggingface.co (Whisper caption models) and cdn.jsdelivr.net (onnxruntime-web), only after the user opts in, size shown (models.js:13-15). captions-worker.js:37 allows remote models only if a stored file is missing. Footage never uploads.
- Nothing contacted in the test runs.

### Since last month
- Fixed: ffmpeg-audio.js missing from precache.
- Fixed: worker no longer deletes other apps' caches.
- Fixed: badge now taps to check; home card status now v0.50.
- Still open: silent reload on the Projects screen (now counted as a Break under this month's rule).
- Still open: ffmpeg-core.wasm link on the home card, em dashes in toasts, 31px badge, gate text vs home card.

## Game Shelf (family shelf, index.html) break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Test run note: the tap run froze twice (gs-index-hung1 stopped at step 19, gs-index at step 99). Both runs spent almost every tap opening another game and coming back. I ran my own single-page check with outside network and all navigation away from the shelf blocked: phone and storage-blocked both held 60 frames a second (longest frame 17 ms), no page errors, drawers open smoothly, landscape has no sideways overflow. Verdict: test-machine hang, not a loop in the shelf.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Tapping the badge does not check for updates. One tap does nothing; a double tap opens the "Share the Game Shelf" QR card. Where: index.html:1157-1160 (badge at :431). Fix: add the shared "Version check v1" block with `VC_CFG={v:"v88 · Dec 24",badge:"#verBadge"}` plus a matching `<meta name="build">`, and move the share QR to a long press or its own button.
- The open shelf only learns of an update when sw.js changes. The prompt listens for a new worker (index.html:957) and the sw.js comment still says CACHE is bumped only when the precache list changes (sw.js:5-6). An installed shelf left open never hears about an index.html-only edit. This month CACHE gameshelf-v88 does match the badge, so it works only as long as both are bumped together by hand. Fix: the Version check block above (checks ?vc= a few seconds after opening and on return), and change the sw.js comment to "bump CACHE with the badge on every deploy".
- Badge is a 96x22 px tap target. Where: index.html:431 (11px text, 3px padding). Fix: padding 10px 12px and min-height 36px once it becomes the update button.

### Improve (polish or feel)
- First install now precaches 157 files, about 18.9 MB (was 12.9 MB last month). Where: sw.js:10-28. Consider a small core list and let the network-first handler cache games as they are played.
- Offline, any missing file (script, image) is answered with index.html. Where: sw.js:57. Fall back to index.html only when `req.mode==='navigate'`.
- Links inside closed "＋ N more" drawers are only hidden by max-height:0 and opacity:0 (index.html:313), so they stay in the tab order and screen readers read them. The tap robot "tapped" them and landed on the front-row game instead (Connect Four opened Solitaire). Add `visibility:hidden` to the closed .gsmore and `visible` when open.

### Not a problem (checked and cleared, one line each)
- Badge now has a number and a real date, "v88 · Dec 24" (was "v79").
- sw.js now lets ?vc= go straight to the network (sw.js:52), so a future check cannot read a cached copy.
- SW cache gameshelf-v88 matches the badge; activate deletes only old gameshelf-* caches (sw.js:39).
- All 157 precache files exist, so install cannot fail.
- controllerchange only shows the "Shelf updated" pill with a Refresh button; nothing reloads on its own (index.html:956-957).
- Storage blocked: no errors in my check; reads and writes are in try/catch.
- No em dashes. No Google Fonts (fonts from /fonts/). No sound on load.
- Landscape: no sideways overflow at 915x412.

### Version check
Badge taps to check: no (single tap nothing, double tap share QR) / Checks on its own: SW registration.update() on focus and return to the front, only sees sw.js changes / Tells user how: prompt pill "Shelf updated" with Refresh.

### External hosts
- www.gstatic.com (Firebase SDK) and the buchanan-gameshelf Firebase project (firestore.googleapis.com, identitytoolkit.googleapis.com, securetoken.googleapis.com), only after Household sync or online rooms are turned on (gamenight.js). Expected for a synced shelf. Nothing else.

### Since last month
- Fixed: badge has a date. Fixed: sw.js answers ?vc= from the network only.
- Still open: badge tap does not check; update prompt depends on sw.js changing; badge too small; index.html offline fallback for every file.

## AstroMerge Realms break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Run: 155 phone taps, 50 iPad, 37 storage blocked. 0 crashes, 0 console errors, 0 overflow. File unchanged in substance since Dec 1 (same line numbers).

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- Badge has no tap-to-check. A tap only toasts "AstroMerge Realms v0.6 · Oct 25 (leaf)". Where: astromerge.html:2059. Fix: add the shared "Version check v1" block with VC_CFG {v, badge:"#verBadge", save: Save.write(S)} and a `<meta name="build">` tag.
- Badge shows no date, just "v0.6", because the code keeps only the first word. The HTML placeholder still says "v0.1". Where: astromerge.html:2058, :179. Fix: show "v0.6 · Oct 25" and put that text in the HTML.
- The "Tap Spawn Egg" hint sits on top of open dialogs. In phone landscape it covers the Daily Quests list (phone-3-landscape.png); in portrait it shows under the quests card while the Spawn Egg button is covered. Where: astromerge.html:128-130 (#hint z-index 55) vs overlays z-index 50 at :102. Fix: give #hint z-index 45, or hide it while any .overlay has .show.

### Improve (polish or feel)
- Daily quests "View" button is 50x25px on phone (tester flagged). The whole bar also opens the list, so nobody is stuck. Where: astromerge.html:58-59 area (#questBar buttons). Fix: min-height:44px.

### Not a problem (checked and cleared, one line each)
- Storage: load and save in try/catch with an in-memory copy (astromerge.html:362-406); storage-blocked run played.
- Saves when hidden (:2106).
- Sound only after a tap (AudioContext made on demand, :421) and has a mute button.
- No em dashes, no Google Fonts, no outside requests.
- Phone, iPad and landscape fit with no sideways scroll.
- Shelf sw.js (gameshelf-v88) precaches this page and deletes only old gameshelf-* caches.

### Version check
Badge taps to check: no (toast only) / Checks on its own: none / Tells user how: none.

### External hosts
None.

### Since last month
- Still open: no tap-to-check (Fix).
- Still open: badge has no date, "v0.1" placeholder (Fix).
- Still open: hint covers dialogs (Fix).
- Still open: View button 25px tall (Improve).

## Bloodstream break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Run: 157 phone taps, 52 iPad, 38 storage blocked. 0 crashes, 0 console errors, 0 overflow. Now v1.1 · Dec 24, 2026 (was v0.9 last month).

### Breaks (a real person gets stuck or loses something)
- Tapping the badge mid-trip can reload the page and throw the trip away. The new badge checker reloads on its own 0.9 s after it sees any build text that differs from the current one; there is no Update button. save() stores only the profile P; the current trip R lives in memory only (R is built at :270 and never saved), so oxygen, coins, stars and position on the current trip are lost. It also compares text, not numbers, so it would "update" to an older build. Where: bloodstream.html:1396-1413 (loadNewBuild at :1397-1400, string compare at :1409). Fix: replace this with the shared "Version check v1" block (VC_CFG {v:VERSION, badge:"#badge", save:function(){bankTrip();save();}}), which shows "New version is ready" with an Update button and compares numbers.

### Fix (real defect, not blocking)
- No automatic check. The app only checks when the badge is tapped, and the shared SW update is not surfaced. Fix: the shared block adds the 4-second and return-to-front checks.
- Coach pill "Tap a glowing organ to travel" still runs off the right edge on phones. The bob animation sets transform:translateY only, which wipes out the pill's translateX(-50%) centering. Where: bloodstream.html:63 (@keyframes bob) used by .coach at :79. Fix: use a separate keyframe for the coach with translate(-50%,0) and translate(-50%,-4px).

### Improve (polish or feel)
- Today's Body Report card shows the date as "2027-1-1". Where: bloodstream.html:589 (todayKey at :580). Fix: show "Jan 1" on screen and keep todayKey only as the save key.
- Checker messages use the small toast; "checking" and the answer can overlap if tapped twice. The shared block's card fixes this.

### Not a problem (checked and cleared, one line each)
- Badge shows number and date, 44px tall (:146, :195); VERSION is read from the meta build tag (:218), so badge, meta and checker agree.
- The checker uses ?vc= with cache:'no-store' (:1404) and the shelf sw.js lets ?vc= through; offline it says "Could not check for updates", never a false "newest".
- Storage: load/save in try/catch with memory fallback (:223-224, :268); storage-blocked run played.
- Sound waits for a tap (AudioContext made on demand, :448) and has an on/off setting.
- No em dashes, no Google Fonts; phone, iPad and landscape fit.
- Menu blocks Stamps/Quests mid-minigame with a toast instead of losing the game (:1390-1391).

### Version check
Badge taps to check: partial (checks, but reloads with no Update button and compares text) / Checks on its own: none / Tells user how: toast, then reload without asking.

### External hosts
None in the test. Through gamenight.js (:215), only on a device where household Sync was turned on: www.gstatic.com (Firebase SDK) and the Firebase services it calls (firestore.googleapis.com, identitytoolkit.googleapis.com, securetoken.googleapis.com). Expected for a synced shelf app.

### Since last month
- Fixed: badge now checks (partly), shows number and date, 44px.
- Still open: coach pill off the right edge (Fix).
- Still open: raw date format (Improve, now on the Body Report card).
- New: badge checker reloads mid-trip without an Update button (Break).

## Bot Lab break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Run: 150 phone taps, 50 iPad, 37 storage blocked. 0 crashes, 0 console errors, 0 overflow. Code unchanged since Dec 1.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- Badge has no tap-to-check. A tap only toasts "Bot Lab v18.3 · Oct 25". The version is typed twice with no const or meta build tag, so the two can drift. Where: botlab.html:152 (badge), :1365 (toast). Fix: add `<meta name="build" content="v18.3 · Oct 25">`, a VERSION const that writes #ver, and the shared "Version check v1" block with VC_CFG {badge:"#ver", save:save}.

### Improve (polish or feel)
- The badge is a div with 11px text and 3px padding, about 20px tall: hard to hit and not reachable by screen readers. Where: botlab.html:24, :152. Fix: make it a button with min-height:44px (the shared block also adds role and tabindex).
- No save when hidden or closed. The world saves every 5 seconds while running (:1210), so up to 5 seconds of training can be lost. Fix: call save() on visibilitychange (hidden) and pagehide.
- With storage blocked, the 11-step guide reopens every launch. Acceptable; noting it.

### Not a problem (checked and cleared, one line each)
- Storage reads and writes are all in try/catch (:674-712); storage-blocked run played.
- Guide fits phone portrait, iPad and phone landscape.
- Wipe and reset actions ask first (:1344-1352).
- No em dashes, no Google Fonts, no sound on its own, no outside requests.
- Shelf sw.js (gameshelf-v88) precaches botlab.html and deletes only old gameshelf-* caches.

### Version check
Badge taps to check: no (toast only) / Checks on its own: none / Tells user how: none.

### External hosts
None.

### Since last month
- Still open: no tap-to-check, version typed twice (Fix).
- Still open: no save on hide (Improve).

## Rock Paper Scissors (buzz.html) break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Run: 150 phone taps, 50 iPad, 37 storage blocked. 0 crashes, 3 console errors per run (the blocked Firebase SDK). New page since last month; not linked from the shelf index and not in the sw.js precache, so it is a two-phone test page reached by URL only.

### Breaks (a real person gets stuck or loses something)
None confirmed. (See the first Fix: with no connection the page is dead but says nothing.)

### Fix (real defect, not blocking)
- With no connection, Join does nothing and nothing says why. The whole script is one module that imports Firebase from www.gstatic.com first; if that import fails the module never runs, so the Join listener is never attached. In every run the robot typed a name and tapped Join 20+ times and stayed on the name screen (all screenshots). Where: buzz.html:89-93 (static imports) and :255 (Join handler). Fix: attach the Join handler in a small plain script first, then load Firebase with a dynamic import() in try/catch and show "Can't reach the game server. Check your connection." on failure.
- Phone landscape cuts off the game screen. The body is overflow:hidden and centered, and the game column is about 440px tall. At 640x360 the title sits at -43px, the top of the score cards is cut, and the status line and "reset game" link are below the screen with no way to scroll (checked with a direct render of the game screen). Where: buzz.html:10-14 (body overflow:hidden, justify-content:center). Fix: `@media (max-height:500px){body{overflow-y:auto;justify-content:flex-start} .pick{height:80px} #gameScreen{gap:8px}}`.
- "reset game" wipes both seats and scores with one tap and no question, and anyone who opens the page sees it (the "Game full" watcher is told to tap it). A third person can end a match in progress. Where: buzz.html:246-253. Fix: confirm("Clear both seats and scores?") first, and for watchers show it only after a long press or a second tap.
- Badge has no tap-to-check and no date ("RPS v0.4"). A tap writes to the status line, which is hidden on the name screen, so the tap looks dead. It is also about 22px tall (11px text, 4px padding). Where: buzz.html:15-16, :55, :116. Fix: add a `<meta name="build">` tag and badge text with the number and the real date of the build, min-height:44px, and the shared "Version check v1" block (needs no save).

### Improve (polish or feel)
- All players share one fixed room doc (rps/room). Fine for two family phones; a second pair of players would collide. Noting it.
- With storage blocked, each reload is a new anonymous user, so old seats stay filled until someone taps reset.

### Not a problem (checked and cleared, one line each)
- Name storage is in try/catch (:120, :257); the storage-blocked run behaved like the others.
- Scoring runs in a Firestore transaction guarded by resolvedRound, so a point is never counted twice (:155-172).
- Names are written with textContent, so a typed name cannot inject markup.
- Sound only after the Join or pick tap (:124, :236-238); no em dashes; no Google Fonts.
- Pick buttons are 98x104px.

### Version check
Badge taps to check: no (tap writes "RPS v0.4 · secret pick, then reveal" to a status line) / Checks on its own: none / Tells user how: none.

### External hosts
- www.gstatic.com (Firebase SDK 10.12.2 modules).
- Firebase project buzz-836cf (its own project, not the shelf's buchanan-gameshelf): firestore.googleapis.com, identitytoolkit.googleapis.com and securetoken.googleapis.com via anonymous sign-in. Expected for a synced game; flag only that it is a separate Firebase project from the rest of the shelf.

### Since last month
- New page; no earlier review.

## Clump break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

All three runs counted (phone 1.53 s per tap, iPad 4.06, storage blocked not slow). No crashes, console errors, missing files, overflow or outside requests. The phone run left twice through "Back to the Game Shelf", so phone-2 and phone-3 show the shelf's player picker, not Clump. That is normal. The game code is one minified line (clump.html:4576), and every finding below is inside it.

### Breaks (a real person gets stuck or loses something)
- Offline, tapping the version badge says "You have the newest version" without really checking. The check fetches clump.html?_=... The Game Shelf service worker (scope /gameshelf/) only lets ?vc= through untouched. Offline it answers everything else with the cached clump.html, which carries the same build, so the check "passes". Anyone who opened Clump from the installed shelf gets a false "latest" with no connection. Where: clump.html:4576 (p0: fetch(location.pathname+"?_="+Date.now())) and gameshelf/sw.js:52-57. Fix: change "?_=" to "?vc=" in p0, and the worker will send it straight to the network.

### Fix (real defect, not blocking)
- Tapping the version in the menu during a room reloads at once when a newer build exists. There is no Update button, and the room in progress is lost (settings and progress are written first, the room is not). Where: clump.html:4576 (p0 with i true skips the Y.started guard). Fix: when Y.started && !Y.ended, show "New version vY is ready" with Update and Later, or "Finish this room first", instead of reloading.

### Improve (polish or feel)
- A badge tap shows nothing until the fetch returns, so there is no "Checking..." step. Add ei("Checking for a newer version...") before the fetch.
- No check on return to the front. Add a visibilitychange call to p0(false), which already refuses to reload mid-room.
- The date in the badge is hard-coded (hy="Dec 24 2026") separately from meta build "1.2", so the two can drift on the next bump. Consider reading both from the meta tag.

### Not a problem (checked and cleared, one line each)
- The launch check only reloads when no room has started, once per version, onto a higher number (uT number compare). Otherwise it tells you to tap the badge.
- The regex reads meta build "1.2", which matches the badge "v1.2 · Dec 24".
- Storage: load and write are in try/catch with an in-memory flag (et.mem), and games are recorded through GN or a guarded localStorage. The storage-blocked run played.
- Sound: the AudioContext is created in wt.start(), after a tap. Nothing plays on its own.
- Tap targets: none flagged. Menu buttons and #mVer are min-height 44px.
- 0 em dashes. No outside hosts. The shelf service worker deletes only old gameshelf-* caches.

### Version check
Badge taps to check: partial (it checks and compares numbers, but gives a false "latest" offline under the shelf worker, and updates with no Update button) / Checks on its own: at launch only (guarded) / Tells user how: toast, with a one-time silent reload at launch when no room has started.

### External hosts
None.

### Since last month
New game, first review.

## Coloring Book break report
Tested Jan 1 2027 · phone only (the test browser froze after 28 taps; iPad, storage-blocked and landscape sessions never ran). Filled in with a code read and a short direct check: phone and 640x360 landscape, normal and storage blocked, open a sample page, switch tools, draw.

The freeze is a test-machine issue: the driver pipe broke (EPIPE in stdout.txt) right after a Brush tap. The fill loop (coloringbook.html:1118-1131) marks every pixel it visits and cannot spin, and the same taps ran in the direct check in under 100 ms each with no errors.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Tapping Update in the version prompt throws away a coloring in progress. The Version check v1 block calls C.save before reloading, but VC_CFG has no save, and the page only keeps work on Save, Shelf or the menu items. If a new build lands while a child is coloring, the "New version is ready" card appears on its own and Update reloads the page. Where: coloringbook.html:1297 (VC_CFG). Fix: `window.VC_CFG={v:"v0.12.1 · Dec 1",badge:"#badge",save:function(){if(cbDirty)savePage();}}` (savePage at :1180 is async, so it races the reload; better to have update() wait on it, or save to the gallery and then call VC.update).

### Improve (polish or feel)
- Closing the app or swiping it away still loses unsaved coloring: there is no draft save on pagehide or visibilitychange (hidden). Fix: on hidden, call savePage() when cbDirty is set.
- Phone landscape leaves a very small picture: the color row, size slider and tool row take most of the 360px height, so the page is about 90x115px (direct check at 640x360). Fix: at max-height:500px, move the tools to a side column or shrink the swatch row.
- Fast taps select toolbar label text in blue ("Fill" and "Stamp" in the landscape check). Add user-select:none to the toolbars and overlay sheets (no user-select rule exists in the file).
- store.get only uses the memory copy when reading throws (:333). If reads work but writes fail (storage full), "seen help" never sticks. Read mem first when it holds the key.

### Not a problem (checked and cleared, one line each)
- Shelf link, New from photos and New from camera now save the coloring to the gallery first (:750-752 cbDirty, :1193 keepWork, :1282-1285).
- Storage blocked: flags fall back to memory (:333-334) and the gallery failure returns empty lists; the page loads and draws normally in the direct check.
- Badge is a 93x32 button showing "v0.12.1 · Dec 1", same as VERSION (:323), meta build (:5) and VC_CFG (:1297); the block's regex reads v0.12.1.
- No em dashes in visible text, no Google Fonts, no sound, no outside requests.
- Phone portrait and landscape have no sideways scroll; the home screen scrolls in landscape.
- Shelf sw.js (gameshelf-v88) precaches this page, lets ?vc= through, and deletes only old gameshelf-* caches.

### Version check
Badge taps to check: yes (Version check v1; harness: online "You have the latest (v0.12.1 · Dec 1)", offline "Can't check right now") / Checks on its own: 4 s after opening and on return to the front (10 min throttle) / Tells user how: prompt card with Update and Later.

### External hosts
None. Photos stay on the device.

### Since last month
- Fixed: Shelf link and New/Open items throwing away a coloring (was a Break).
- Fixed: badge now taps to check.
- Still open: text selection on fast taps (Improve).
- Still open: store.get memory read order (Improve).

## Creature Home break report
Tested Jan 1 2027 · phone only (the test browser froze after 51 taps; iPad, storage-blocked and landscape sessions never ran). Filled in with a code read and a short direct check: phone and 640x360 landscape, normal and storage blocked, with and without a creature from Creature Lab, 25 fast taps on the care buttons.

The freeze looks like a test-machine issue: the last step was the Room button after a return from the shelf; in the direct check 25 taps across Cook, Splash, Paint, Music, Sleep, Gravity, Powers and Room ran in 0.3 s with no errors. The only loops are requestAnimationFrame and short timers.

### Breaks (a real person gets stuck or loses something)
- Offline, the badge check can say "You have the newest version" without checking. checkUpdate fetches the plain page address with no ?vc=, so once the shelf's service worker controls the page, an offline fetch is answered from the cache with the same build text, and the app toasts "newest". Where: creature-home.html:735-740 (fetch at :737); gameshelf/sw.js only skips the cache for ?vc= (sw.js fetch handler). Fix: fetch location.pathname+'?vc='+Date.now(), or swap in the shared "Version check v1" block.

### Fix (real defect, not blocking)
- A newer build reloads 0.7 s after the badge tap with no Update button, and it compares text, not numbers (an older build would also "update"). It does save first. Where: creature-home.html:738. Fix: use the shared block with VC_CFG {v:BUILD, badge:"#verTop, #ver", save:hsaveNow}; it shows "New version is ready" with Update.
- The launch reload has no time limit. On first open each session it fetches its own page and calls location.replace if the build differs, with no deadline and no save, so on a slow connection it can land after the child has started playing. Where: creature-home.html:1167-1171. Fix: only reload if the answer arrives within about 2 seconds, call hsaveNow() first, otherwise leave it to the badge prompt.
- No automatic check on return to the front, and the launch check is skipped when sessionStorage is blocked (:1169). The shared block covers both.

### Improve (polish or feel)
- The top badge reads "v0.4 · Dec 21 2026" in 11px text over the room; fine, but it sits on the play area next to the speech bubble.

### Not a problem (checked and cleared, one line each)
- Storage: every read and write is in try/catch (:755, :758, :773, :1166); with storage blocked a "Saving is not working here" note shows and play continues from memory.
- Saves on hide and pagehide (:1162-1163), and re-reads the creature from Creature Lab on return.
- Badge (44px tall) and Menu version both show BUILD from the meta tag (:7, :102, :1150, :1161), so the checker's regex reads the same number.
- Sound only from taps (Music, care actions) and has a mute setting (:1015).
- No em dashes, no Google Fonts, no outside requests. Phone portrait and landscape fit with no sideways scroll; all buttons 44px or more.
- Empty state ("No creature yet") links to Creature Lab.
- Shelf sw.js (gameshelf-v88) precaches creature-home.html and deletes only old gameshelf-* caches.

### Version check
Badge taps to check: partial (checks, but no ?vc=, reloads with no Update button, string compare, can claim "newest" offline) / Checks on its own: once at launch per session (silent reload) / Tells user how: toast, then reload.

### External hosts
None.

### Since last month
- New page; no earlier review.

## Creature Lab break report
Tested Jan 1 2027 · phone only (the test browser froze after 16 taps; iPad, storage-blocked and landscape sessions never ran). Filled in with a code read and a short direct check: phone and 640x360 landscape, normal and storage blocked, Build/Play toggled 8 times, 25 fast taps on the stage in Play.

The freeze looks like a test-machine issue: the last step was a stage tap in Play; in the direct check 25 stage taps ran in 0.2 s with no errors. The only loops are requestAnimationFrame and short timers.

### Breaks (a real person gets stuck or loses something)
- Offline, the badge check can say "You have the newest version" without checking. checkUpdate fetches the plain page address with no ?vc=, so once the shelf's service worker controls the page, an offline fetch is answered from the cache with the same build text. Where: creature-lab.html:1133-1138 (fetch at :1135). Fix: fetch location.pathname+'?vc='+Date.now(), or swap in the shared "Version check v1" block.

### Fix (real defect, not blocking)
- A newer build reloads 0.7 s after the badge tap with no Update button, and it compares text, not numbers. It does save first. Where: creature-lab.html:1136. Fix: use the shared block with VC_CFG {v:BUILD, badge:"#verTop, #ver", save:saveNow}.
- The launch reload has no time limit and does not save first. It can land after the child has started building on a slow connection; saves are debounced 250 ms (:256), so the last change can be lost. Where: creature-lab.html:1148-1152. Fix: reload only if the answer comes back within about 2 seconds, and call saveNow() first.
- No automatic check on return to the front; the launch check is skipped when sessionStorage is blocked. The shared block covers both.

### Improve (polish or feel)
- In phone landscape the build panel sits beside the stage and its chip grid scrolls inside a short column; usable, but only two rows of shapes show at a time.

### Not a problem (checked and cleared, one line each)
- Storage: load and save in try/catch (:202, :240, :257); on failure a "Saving is not working here" note shows and the creature stays in memory.
- Saves on hide and pagehide (:1143-1144).
- Badge (44px) and About both show BUILD from the meta tag (:7, :1130, :1140), so the checker reads the same number.
- No em dashes, no Google Fonts, no outside requests, no sound on its own.
- Phone portrait and landscape have no sideways scroll; tabs and chips are 40px or more.
- Shelf sw.js (gameshelf-v88) precaches creature-lab.html and deletes only old gameshelf-* caches.

### Version check
Badge taps to check: partial (checks, but no ?vc=, reloads with no Update button, string compare, can claim "newest" offline) / Checks on its own: once at launch per session (silent reload) / Tells user how: toast, then reload.

### External hosts
None.

### Since last month
- New page; no earlier review.

## Cozy Critter Garden break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Run: 150 phone taps, 50 iPad, 37 storage blocked. 0 crashes, 0 console errors, 0 overflow. Code unchanged since Dec 1 (same line numbers).

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- Badge has no tap-to-check. A tap only toasts "v0.8.2 · Oct 25". Where: critter-garden.html:1740. Fix: add `<meta name="build" content="v0.8.2 · Oct 25">` and the shared "Version check v1" block with VC_CFG {v:VERSION, badge:"#version", save:saveState}.
- The badge is a faint 0.6em label at 75% opacity tucked above the coin pill (phone-1-load.png): hard to read and far too small to tap. Where: critter-garden.html:395-399, :619. Fix: make it a button at least 44px tall, readable size, clear of the coin pill.

### Improve (polish or feel)
- The merge toast ("seeds grew into a sprout! +23") sits over the bottom nav and hides Match while it shows (no-storage-2-after.png). Taps pass through (pointer-events:none, :390), but raise it above the nav. Where: critter-garden.html:383-394.

### Not a problem (checked and cleared, one line each)
- Storage: save and load in try/catch with a memory fallback; the storage-blocked run played and merged tiles.
- Read-aloud is off by default (:1040) and speaks only after taps; gentle sounds only after taps.
- Fonts come from the site's /fonts/fonts.css (:10), not Google.
- Registers the shared ./sw.js on https or localhost only (:1744-1748); shelf sw.js gameshelf-v88 deletes only old gameshelf-* caches.
- Name modal, settings, board and My Garden fit phone, landscape and iPad. No em dashes.

### Version check
Badge taps to check: no (toast only) / Checks on its own: none (registers the SW but ignores its update events) / Tells user how: none.

### External hosts
None.

### Since last month
- Still open: no tap-to-check (Fix).
- Still open: tiny faint badge (Fix).
- Still open: toast over the bottom nav (Improve).

## Creature Daycare break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Run: 157 phone taps, 52 iPad, 39 storage blocked. 0 crashes. 6 console errors on phone, all "ERR_FAILED" from the Creature Maker's Google Fonts link (blocked on the test machine). 0 overflow.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Tapping Update in the version prompt mid-day throws the day away. The Version check v1 block can show "New version is ready" on its own (4 s after opening, or on return to the front), and Update reloads the page. VC_CFG has no save, and the running day (G) lives only in memory (daycare.html:861). Where: daycare.html:1339. Fix: hold the prompt while a day is running: set `auto:false` in VC_CFG and, from renderTitle(), run `VC.live().then(function(v){ if(VC.newer(v,VC.current)) { if(confirm('New version '+v+' is ready. Update now?')) VC.update(v); } })` so the prompt only appears on the title screen (or have Update ask "Finish today first?" while G is running).
- The Creature Maker (creature-guide.html, opened in the daycare's frame) still loads Google Fonts. Where: creature-guide.html:15-17. Fix: link /fonts/fonts.css instead (Nunito is in the site set; add Baloo 2 to /fonts or use Fredoka).

### Improve (polish or feel)
- In the Creature Maker the sticky "Add to guide" bar still covers the bottom row of chips; taps aimed there hit Save and pop a native alert "Give your creature at least a name first." (3 alerts on phone). Where: creature-guide.html:212 (.save-bar sticky), :1245 (alert). Fix: bottom padding under the form equal to the bar height, and an in-page message instead of alert().
- Badge is 32px tall; Mot's standard is 44px. Where: daycare.html:118. It also sits fixed over the bottom-left of lists on phone.
- The version is typed twice: meta build (:6) and VC_CFG (:1339). They match today; set VC_CFG.v from the meta tag so they cannot drift.

### Not a problem (checked and cleared, one line each)
- The launch reload is now safe: only within 6 s of opening, only on the title screen, only onto a higher number, once per session (:1320-1331).
- Storage: store get/set fall back to memory (:645-648); storage-blocked run played.
- Badge, meta build, BUILD and VC_CFG all read "v0.5.1 · Dec 1 2026" (:6, :643, :1333, :1339); the block's regex reads v0.5.1.
- Sign-in sheet, creature card and title fit phone, landscape and iPad. No em dashes.
- Shelf sw.js (gameshelf-v88) precaches daycare.html and creature-guide.html, lets ?vc= through, and deletes only old gameshelf-* caches.

### Version check
Badge taps to check: yes (Version check v1; harness: online "You have the latest (v0.5.1 · Dec 1 2026)", offline "Can't check right now") / Checks on its own: 4 s after opening and on return to the front, plus a guarded launch reload / Tells user how: prompt card with Update and Later.

### External hosts
fonts.googleapis.com and fonts.gstatic.com, from creature-guide.html inside the Creature Maker. The daycare page itself contacts nothing outside.

### Since last month
- Fixed: launch reload could land mid-day; now guarded and compares numbers.
- Fixed: badge now taps to check.
- Partly fixed: badge 17px to 32px tall (standard is 44px).
- Still open: Google Fonts in creature-guide.html (Fix).
- Still open: Add to guide bar covers chips and uses alert() (Improve).

## Dollhouse break report
Tested Jan 1 2027 · phone only (the test browser froze after 15 taps; iPad, storage-blocked and landscape sessions never ran). Filled in with a code read and a short direct check: 412x915, 320x568 and 640x360, normal and storage blocked, every tab, the Add a person and Add a pet sheets.

The freeze looks like a test-machine issue: the last step was the Family tab; in the direct check every tab and its first 12 buttons ran in under 1 s each with no errors. There are no loops beyond normal event handlers.

### Breaks (a real person gets stuck or loses something)
- A household is only kept when the save icon is tapped, and nothing warns before leaving. Tapping "⌂ Shelf" (a plain link on every screen), closing the app or reloading throws away the story, family, looks and rooms since the last save. There is no autosave, no unsaved-changes check and no pagehide save. Where: dollhouse.html:177 (Shelf link), :780-789 (saveCurrent is the only writer, called only from #saveBtn at :931). Fix: call saveCurrent() quietly (no toast) on every change, or at least on pagehide and visibilitychange (hidden) and before the Shelf link navigates.

### Fix (real defect, not blocking)
- No version badge at all: no meta build, no VERSION, nothing on screen (the robot found no version text). Where: header at dollhouse.html:178-192. Fix: add `<meta name="build" content="v… · date">`, a badge button (44px) in the header, and the shared "Version check v1" block with VC_CFG {save:saveCurrent}.
- In phone landscape the Add a pet sheet cuts off its last choice. openKindSheet swaps the body's class from "lives" (which scrolls) to "kind-picker" (which does not), so the list spills below the sheet. At 640x360 Bunny sits at 438px on a 360px screen and cannot be reached. Where: dollhouse.html:829 (box.className="kind-picker"), :133 (.kind-picker has no overflow). Fix: `.kind-picker{overflow-y:auto;min-height:0}`.
- The sheets have no Close button; the only way out is tapping the dim band above the sheet, which is about 65px tall in phone landscape. Where: dollhouse.html:288-293. Fix: add a Close button in the sheet header.
- The Shelf link is 31px tall. Where: dollhouse.html:177. Fix: padding 12px 14px (44px).

### Improve (polish or feel)
- The page box is 86px taller than the screen at every size (scrollHeight vs innerHeight), so the whole app can be dragged a little. Check #app height against the safe-area padding.

### Not a problem (checked and cleared, one line each)
- Storage: load and save in try/catch (:777-778); with storage blocked the app runs and Save shows "Can't save on this device".
- Delete asks first (:804). Names are escaped before going into HTML (:839).
- Fonts come from /fonts/fonts.css (:8), not Google.
- No sound, no em dashes, no outside requests.
- No sideways scroll at 320, 412 or 640 wide; the tab bar stays on screen in landscape.
- Shelf sw.js (gameshelf-v88) precaches dollhouse.html and deletes only old gameshelf-* caches.

### Version check
No badge (no version anywhere on the page). Checks on its own: none. Tells user how: none.

### External hosts
None.

### Since last month
- New page; no earlier review.

## Five Letters (Game Shelf copy) break report
Tested Jan 1 2027 · phone only (the test browser froze after 15 taps; iPad, storage-blocked and landscape sessions never ran). Filled in with a code read and a short direct check: 412x915, 320x568 and 640x360, normal and storage blocked, typing and submitting guesses.

The freeze looks like a test-machine issue: the last step was ENTER after a short guess; in the direct check the same keys gave the "Not enough letters" and "Not in the word list" toasts with no errors. Nothing in the file loops.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- No version badge. VERSION "v1.2 · Oct 25" exists but nothing shows it, and there is no meta build tag. Where: fiveletters.html:148 (not used anywhere else). Fix: add `<meta name="build">`, a badge button in #top that VERSION writes, and the shared "Version check v1" block.
- The two copies have drifted further. The motbuchanan.com copy is now v1.2.4 · Dec 9 (site/fiveletters.html:5, :243) and differs from this one in about 640 lines; this shelf copy is still v1.2 · Oct 25. Fixes made on the site since October have not reached the shelf. Fix: pick one source of truth and copy it to both repos with one version number.

### Improve (polish or feel)
- Tapping Practice mid-game starts over with no warning, throwing away a Practice game in progress. Where: fiveletters.html:402-403 (newGame). Today is safe because it replays saved rows. Fix: ask first when a Practice game has guesses.
- The toast sits over the first guess row (top:78px, :60), so "Not in the word list" covers the row you just typed. Move it just above the keyboard.

### Not a problem (checked and cleared, one line each)
- Toasts now show: the JS adds "on" and the CSS styles #toast.on (:63, :249).
- Phone landscape fits: at 640x360 the grid ends at 237px and the keyboard starts at 243px (the landscape rule at :86-97 works); 320x568 also fits.
- Storage: sGet/sSet fall back to memory (:192-193); page loads and plays with storage blocked.
- Keys are 36 to 56px wide and 34 to 52px tall. No em dashes, no Google Fonts, no outside requests, no sound.
- Shelf sw.js (gameshelf-v88) precaches fiveletters.html and words.js.

### Version check
No badge (VERSION const exists but is never shown). Checks on its own: none. Tells user how: none.

### External hosts
None.

### Since last month
- Still open: no version badge (Fix).
- Still open, and worse: shelf and site copies drifted (site now v1.2.4 · Dec 9).
- Still open: Practice restarts without asking (Improve).
- Not applicable here: the site copy's invisible toast and landscape overlap Breaks; this shelf copy does not have either.

## Haunt Inc. break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Run: 152 phone taps, 51 iPad, 40 storage blocked. 0 crashes, 0 console errors, 0 overflow, no slow taps.

### Breaks (a real person gets stuck or loses something)
None found.

### Fix (real defect, not blocking)
- The room "Manage" button is still a small target: 172x25px on phone (tester flagged). Where: hauntinc/index.html:185 (#p-site .room .manage min-height:24px, padding 5px 2px). Fix: min-height:44px (or 36px if the room cards get too tall, and make the whole room card open Manage).

### Improve (polish or feel)
- Backups still rotate on every 3-second autosave, so b1 to b3 end up seconds apart and cannot undo a bad play session. Where: hauntinc/index.html:444-446, :949. Fix: rotate at most once per launch or once an hour.
- The version is typed in three places (meta :5, Settings text :273, VC_CFG :964, plus the badge :212). They match today; one VERSION const would stop drift.

### Not a problem (checked and cleared, one line each)
- Phone landscape now scrolls and keeps the dock and tabs on screen (the landscape rule at :30; phone-3-landscape.png shows HAUNT and Site/Staff/HQ/Wall).
- Badge shows "v4.11 · Dec 1" (number and date), same as meta build and VC_CFG; the block's regex reads v4.11.
- VC_CFG passes a save function (hiSave, :426), so Update saves first.
- Storage: every read and write in try/catch (:406-447); storage-blocked run played from memory.
- The only other reload is the confirmed Franchise action, which saves first (:530-536).
- Audio starts only after a tap and has a sound toggle. No em dashes, no Google Fonts.
- "Restore from a code" uses prompt(); empty or bad input is ignored (:905).
- No sw.js of its own; the shelf sw.js (gameshelf-v88) precaches index.html and all its images and lets ?vc= through.

### Version check
Badge taps to check: yes (Version check v1; harness: online "You have the latest (v4.11 · Dec 1)", offline "Can't check right now") / Checks on its own: 4 s after opening and on return to the front / Tells user how: prompt card with Update and Later, saves first.

### External hosts
None.

### Since last month
- Fixed: phone landscape hid the tab bar and HAUNT (was a Break).
- Fixed: badge shows a date and taps to check.
- Still open: Manage button 25px tall (Fix).
- Still open: backups rotate every 3 seconds (Improve).
- Not re-seen: room panel see-through backdrop; the panel is still rgba .96 (:188) but the screenshots read cleanly now.

## Jigsaw (Game Shelf copy) break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Run: 176 phone taps, 54 iPad, 39 storage blocked. 0 crashes, 0 console errors, 0 overflow. The robot cannot feed a photo to "Choose a photo" or "Take a picture", so every run stayed on the start screen; puzzle play is checked from source only. Code unchanged since Dec 1.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Badge has no tap-to-check. A tap only pops a native alert "Jigsaw v1.1 · Oct 25 / Pictures and puzzles stay on this device." (10 alerts on phone from fast taps). Where: jigsaw.html:572. Fix: add `<meta name="build">` and the shared "Version check v1" block with VC_CFG {badge:"#ver"}.
- Badge shows no date, only "v1.1", because the date half of VERSION is cut off. Where: jigsaw.html:171 (and the "v1.1" placeholder at :99). Fix: `$("ver").textContent=VERSION;`.
- Badge is 37x26px (tester flagged). Where: jigsaw.html:22-23. Fix: min-height:44px and more padding.
- The shelf and site copies have drifted further. The site copy is now v1.2.3 · Dec 9 (site/jigsaw.html:5, :192); this shelf copy is still v1.1 · Oct 25. Fix: pick one source of truth, copy it to both repos with one number.

### Improve (polish or feel)
- Picking "Draw it" and never drawing still cuts Classic pieces while the chip shows a straight line, because profileFor falls back to classic. Where: jigsaw.html:217-220 vs :510. Fix: fall back to PROFILES.simple in profileFor too.
- "Save picture" (keep in the app) and "Save the picture" (download) sit close and read the same. Where: jigsaw.html:139, :154. Rename one, for example "Keep in library" and "Download".
- Other messages also use alert() (:405, :432, :480). An in-page toast would not block the page.

### Not a problem (checked and cleared, one line each)
- Photos go in IndexedDB and every call has a .catch with a friendly message (:176-199, :423, :432); storage-blocked run loaded the empty library.
- No localStorage use, nothing to guard.
- Rotating mid-puzzle rescales and keeps progress (:581-607). Quit asks first when a puzzle is part done (:546).
- No sound, no em dashes, no Google Fonts, no outside requests.
- Phone portrait, phone landscape and iPad fit with big buttons.
- Shelf sw.js (gameshelf-v88) precaches jigsaw.html and deletes only old gameshelf-* caches.

### Version check
Badge taps to check: no (native alert) / Checks on its own: none / Tells user how: none.

### External hosts
None.

### Since last month
- Still open: no tap-to-check, no date on the badge, 26px badge (Fix).
- Still open, and worse: shelf and site copies drifted (site now v1.2.3 · Dec 9).
- Still open: Draw-it fallback, two look-alike Save buttons, stacking alerts (Improve).

## Marble Helpers break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Test run note: the tap run froze at step 28 (right after the badge alert and a "Take one away" tap). Only phone-1-load.png exists. I repeated those exact taps in my own single-page check: the alert closed in 78 ms, the next tap worked, and the Finding Flat tab held 60 frames a second. Verdict: test-machine hang. Everything below is from source plus my check.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- The picture box still collapses in phone landscape: my check measured the High-Fives stage at 2 px tall at 915x412, and 188 px in portrait where its shape asks for about 340. Cause: .stage has overflow:hidden inside the flex column .screen, so it shrinks to nothing. Where: marble-explainer.html:31-33 (.screen), :38-40 (.stage). Fix: add `.screen>*{flex-shrink:0}` (the screen already scrolls).
- Badge tap only pops an alert ("Marble Helpers v1.1 · Oct 25"); no update check. Where: marble-explainer.html:146. Fix: add the shared "Version check v1" block with a meta build tag.
- Badge shows only "v1.1"; the date is only in the alert. Where: marble-explainer.html:145. Fix: `$("ver").textContent=VERSION;`.
- Badge is a small tap target (11px text, about 47x31). Where: marble-explainer.html:22-23. Fix: min-height 44px.

### Improve (polish or feel)
- "1 high-fives" on the 2-marble rung. Where: marble-explainer.html:209 (drawLadder). Fix: "high-five" when the count is 1.
- Nothing links to this page; it only appears in the shelf sw.js precache list. Link it from Marble Arcade's help.
- On the Finding Flat tab the canvas is resized every animation frame (sizeFlat inside drawFlat, marble-explainer.html:226), which reallocates the canvas 60 times a second. Size it once and on resize.

### Not a problem (checked and cleared, one line each)
- No storage use at all, so storage blocked behaves the same.
- No sound. No em dashes. No Google Fonts. No page errors in my check.
- The Flat tab animation stops when you switch back to High-Fives (cancelAnimationFrame, :289).
- The Shelf link works.

### Version check
Badge taps to check: no (alert with the version) / Checks on its own: none / Tells user how: none.

### External hosts
None.

### Since last month
- Still open: landscape stage collapse, alert-only badge, no date on badge, small badge, "1 high-fives", page unreachable. Nothing fixed.

## Bag of Marbles break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Run: 157 phone taps, 53 iPad, 38 storage blocked. 0 crashes, 0 console errors, 0 overflow. Code unchanged since Dec 1.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Badge has no tap-to-check. A tap only pops a native alert with the version and marble count (8 alerts on phone from fast taps). Where: marbles.html:493. Fix: add the shared "Version check v1" block with VC_CFG {badge:"#ver"}.
- No meta build tag, and the markup still says "v1.0" while the app is v1.5. The script swaps in "v1.5" at load (:118-119), so a check that reads the fetched HTML would see v1.0. Where: marbles.html:79. Fix: set the button text to the full version and add `<meta name="build" content="v1.5 · Oct 25">`.
- Badge shows no date, only "v1.5". Where: marbles.html:119. Fix: `$("ver").textContent=VERSION;`.

### Improve (polish or feel)
- Removing every marble means the next launch quietly refills the 14-marble starter bag, because loadBag treats an empty list as never saved. Where: marbles.html:217-223. Fix: seed only when nothing was ever stored (check for null, not length).
- Fast tapping on Collection selects text in blue. Fix: `user-select:none` on body or .cGrid (no user-select rule in the file).
- The free + here adds to the same marbles_bag_v1 that Marble Arcade sells for coins. Decide if that is intended.

### Not a problem (checked and cleared, one line each)
- localStorage reads and writes in try/catch, bag lives in memory; storage-blocked run worked (:217, :225).
- Pouring is capped at 18 marbles so the physics stays smooth (:117).
- No sound, no em dashes, no Google Fonts, no outside requests.
- Collection scrolls in landscape; controls wrap on narrow phones; +/- buttons 36px and none flagged as tiny.
- Shelf sw.js (gameshelf-v88) precaches marbles.html and deletes only old gameshelf-* caches.

### Version check
Badge taps to check: no (native alert) / Checks on its own: none / Tells user how: none.

### External hosts
None.

### Since last month
- Still open: no tap-to-check; "v1.0" in markup; no date on the badge (Fix).
- Still open: empty bag refills, text selection, shared bag with Marble Arcade (Improve).

## Measure Up break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Run: 151 phone taps, 50 iPad, 38 storage blocked. 0 crashes, 0 console errors, 0 overflow. Code unchanged since Dec 1 (v1.67 · Nov 4).

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- The service worker is cache-first, so a new upload stays invisible until the browser happens to re-fetch sw.js; then the new worker takes over silently and the open copy stays old with no message. Any future ?vc= check would also be answered from the cache and could claim "latest". Where: measureup/sw.js:10-18. Fix: network-first for navigations (like the shelf sw.js), and `if(new URL(e.request.url).searchParams.has('vc'))return;` at the top of the fetch handler.
- Badge has no tap-to-check. A tap only toasts "v1.67 · Nov 4 · Measure Up". There is no meta build tag. Where: measureup/index.html:1272. Fix: add `<meta name="build">` and the shared "Version check v1" block with VC_CFG {v:VERSION, badge:"#vbadge", save:save}.
- The floating Elly and Home buttons still sit on top of open dialogs (z-index 150 vs .modal 50); in no-storage-2-after.png Elly covers the corner of "The neighbors moved in!" card. Where: measureup/index.html:552, :557 vs :173. Fix: hide #ellyBtn and #homeBtn while a .modal is open, or raise .modal above 150.
- The version badge overlaps the bottom district bar and card text on map screens (no-storage-2-after.png, ipad-2-after.png). Where: measureup/index.html:184-187. Fix: move it into the top chrome or lift it above the bar.

### Improve (polish or feel)
- measureup-sw.js is still in the folder. Its activate step deletes every cache on the origin except its own, including gameshelf-v88. Nothing registers it today. Where: measureup/measureup-sw.js:7. Fix: delete the file.
- The folder ships working files to the public site: four handoff .md files, ROADMAP.md, test-*.js, v135/v141/v142.js, shot-land.js and two preview PNGs. Move them out of the served repo.
- The badge is a div about 25px tall; make it a 44px button.
- Fast taps select modal text in blue (no-storage-2-after.png). Add user-select:none on .modal.

### Not a problem (checked and cleared, one line each)
- Save data: load() and save() in try/catch, state stays in memory; storage-blocked run played.
- Badge, VERSION and SW cache name agree: v1.67 · Nov 4 = measureup-v1-67 (index.html:938, sw.js:1).
- sw.js deletes only its own old measureup-* caches (sw.js:8).
- Em dashes in the file are in code comments only; no Google Fonts; no sound on its own.
- Phone, iPad and landscape have no sideways scroll; landscape screens scroll.

### Version check
Badge taps to check: no (toast only) / Checks on its own: only the browser's normal sw.js re-check (cache-first worker with skipWaiting and clients.claim, registered at index.html:4709-4710) / Tells user how: none.

### External hosts
None.

### Since last month
- Still open: cache-first SW with no ?vc= pass-through (Fix).
- Still open: no tap-to-check (Fix).
- Still open: Elly/Home buttons over dialogs (Fix).
- Still open: badge over the district bar (Fix).
- Still open: stray measureup-sw.js cache wiper (Improve).

## Nazca (Game Shelf copy) break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs were clean: 150 phone taps, 50 iPad, 37 storage blocked, no errors, no overflow, no failed requests.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Still no way back to the shelf. The top bar has title, version, depth, Fit and File only; an installed shelf on iPhone has no back button. Where: nazca/index.html:251-258. Fix: add the standard Shelf link to ../index.html at the start of #top with pointer-events:auto.
- The shelf copy has fallen behind the site copy: shelf is v0.20 · Oct 25, site/nazca is v0.20.4 · Dec 9 with the Dec 8 and Dec 9 tap-size fixes (44px File/Fit/depth, 32px badge). The family gets none of them. Fix: copy site/nazca/index.html over, keeping the shelf's Shelf button, and bump sw.js CACHE.
- Badge tap only toasts "Nazca v0.20 · Oct 25". Where: nazca/index.html:1344. Fix: add the shared "Version check v1" block with a meta build tag.
- Offline, a ?vc= check would get the cached index.html back (the catch falls back to ./index.html), and every ?vc= response online is stored under its own URL. Where: nazca/sw.js:6-9. Fix: first line of the fetch handler: `if(new URL(e.request.url).searchParams.has('vc'))return;`.
- Update toast says "Reopen to get the new version" with no button. Where: nazca/index.html:1514. Fix: a prompt with an Update button (the Version check block provides this).
- Badge is an 18px-tall span. Where: nazca/index.html:29, :253. Fix: the site's min-height:32px rule or larger.

### Improve (polish or feel)
- The SW stores every response, even 404s (no res.ok check). Where: nazca/sw.js:8. Add `if(res.ok)` before caching.
- Dark "Nazca" title disappears on a dark canvas (nazca/index.html:48). Add a light pill behind it like #ver.

### Not a problem (checked and cleared, one line each)
- Settings use a localStorage wrapper with in-memory fallback (nazca/index.html:405-406); storage-blocked run clean.
- Badge, VERSION and SW cache agree: v0.20 = shelfnazca-v0.20.
- SW deletes only shelfnazca-* and the old nazca-v0.19 cache.
- Scale and note prompts only open on a tap. No sound on its own. No em dashes. No Google Fonts.

### Version check
Badge taps to check: no (toast) / Checks on its own: SW updatefound on https only / Tells user how: toast "Reopen to get the new version", no button.

### External hosts
None at runtime.

### Since last month
- Still open: no Shelf button, toast-only badge, small badge, ?vc= served from cache offline, toast with no button, dark title.
- New: shelf copy now behind the site copy (v0.20 vs v0.20.4).

## Noodle break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs were clean: 151 phone taps, 50 iPad, 37 storage blocked, no errors, no overflow, no failed requests.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Badge tap only toasts "Noodle build v12.4 · Oct 25 · hold for diagnostics"; no update check. Where: noodle.html:2872-2880. Fix: keep hold-for-diagnostics, make a short tap run the shared "Version check v1" block (add `<meta name="build" content="v12.4 · Oct 25">` and VC_CFG).
- "Simple" level button is 90x31 px (tiny-target list, phone). Where: noodle.html:118 (.pill padding), button at :554. Fix: `.pill{min-height:44px}` or at least `.pill.lvl`.

### Improve (polish or feel)
- The install manifest is a runtime blob: URL with start_url '.' and orientation 'portrait'. Relative URLs in a blob manifest do not resolve to the page, so Add to Home Screen may not install or may open the wrong address. Where: noodle.html:2858-2866. Ship a real noodle.webmanifest with an absolute start_url and orientation "any".

### Not a problem (checked and cleared, one line each)
- Every localStorage call is in try/catch with defaults; the storage-blocked run made beats normally.
- Audio starts only from a tap; nothing plays on its own.
- Work autosaves when the page is hidden; Shelf stops audio before leaving (noodle.html:2888).
- Fonts from /fonts/fonts.css. No em dashes. Landscape fits.
- Badge v12.4 · Oct 25 matches BUILD (noodle.html:905).

### Version check
Badge taps to check: no (toast; hold opens diagnostics) / Checks on its own: none (no service worker of its own; the shelf worker is network-first when it controls the page) / Tells user how: none.

### External hosts
None.

### Since last month
- Still open: toast-only badge, small Simple button, blob manifest. Nothing changed in the file (same v12.4).

## Oops Lab break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Test run note: the tap run froze at step 26 (closing the Badges/Crew/Missions sheet). Only phone-1-load.png exists. My own single-page check repeated Badges, Crew, Missions, Lab, Workshop, Tales and Museum: 60 frames a second throughout, no errors. A 45-tap random run with storage blocked and one on iPad size also had no errors and no overflow. Verdict: test-machine hang.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Badge tap only toasts "Oops Lab v0.9 · Nov 13" even though the page has a working checker. Where: oopslab.html:764. Fix: make the tap call checkUpdate with "Checking...", "You have the latest (v0.9 · Nov 13)", "New version ... ready" with Update, or "Can't check right now".
- The checker compares builds as strings and hides failures. `m[1]===VERSION` means any different string, even an older one, triggers an update, and a failed fetch says nothing. Where: oopslab.html:1568, :1574. Fix: compare numbers (parseFloat or the Version check newer()), and show "Can't check right now" when the user asked.
- The launch reload has no time limit. The check starts 1.5 s after load and reloads the page whenever the fetch answers, so on a slow connection it can land after the kid has started aiming. Progress is saved often (save() is called 43 times), so at most a shot in flight is lost. Where: oopslab.html:1570, :1575. Fix: only auto-reload if it is still within about 4 s of opening; otherwise show the banner.
- The checker uses ?check= instead of ?vc=; the shelf worker strips the query and, offline, answers from the cached copy. Here that only means no prompt, but it should use ?vc= so it goes straight to the network (gameshelf/sw.js:52).

### Improve (polish or feel)
- Badge is 85x27 px. Where: oopslab.html:217. Fix: min-height 44px.
- The font stack is quoted as one name "Trebuchet MS, Verdana, sans-serif", which matches nothing, so the page falls back to Verdana. Where: oopslab.html:13. Fix: `font-family:"Trebuchet MS",Verdana,system-ui,sans-serif`.

### Not a problem (checked and cleared, one line each)
- Storage blocked: save/load in try/catch with in-memory copy (oopslab.html:263-264); sessionStorage in the checker sits inside the promise chain, so a throw is caught.
- No overflow on phone, iPad or landscape. No sound on its own. No em dashes.
- Badge "v0.9 · Nov 13" matches meta build 0.9 (:6) and VERSION/VDATE (:257).
- Uses the shelf worker only, which deletes only gameshelf-* caches.

### Version check
Badge taps to check: no (toast) / Checks on its own: yes, 1.5 s after load, every 5 minutes and on return to the front, fetching its own page with ?check= and cache:'no-store' (oopslab.html:1567-1577) / Tells user how: one silent reload at launch, then a banner with "Update now".

### External hosts
None (its own page for the version check).

### Since last month
- Still open: toast-only badge, string compare and silent failure, small badge, font stack. Nothing changed (same v0.9).

## Pigment (Game Shelf copy) break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs were clean: 155 phone taps, 50 iPad, 37 storage blocked, no errors, no overflow, no failed requests.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Badge shows "v1.2" with no date; boot keeps only the first word of "v1.2 · Oct 25". Where: pigment.html:1634. Fix: `$("ver").textContent=VERSION;`.
- Badge tap toasts "Pigment v1.2 · 463 named colors" and does not check. Where: pigment.html:1633. Fix: add the shared "Version check v1" block with a meta build tag.
- The shelf copy has fallen far behind the site copy: shelf v1.2 · Oct 25, site/pigment.html v1.5.5 · Dec 8. Fix: copy the site build over (keeping the shelf's Back to the Game Shelf link).

### Improve (polish or feel)
- None new.

### Not a problem (checked and cleared, one line each)
- Storage blocked: store wrapper in try/catch with in-memory copy (pigment.html:1200-1207).
- No overflow on phone, iPad or landscape. No em dashes. System fonts, no Google Fonts.
- Sound starts off and blips only after the user turns it on.
- Uses the shelf worker only (deletes only gameshelf-* caches).

### Version check
Badge taps to check: no (toast) / Checks on its own: none / Tells user how: none.

### External hosts
None.

### Since last month
- Still open: no date on badge, toast-only badge. New: copy is now three versions behind the site.

## Puff Collection break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Test run note: only the phone session finished (150 taps, clean). The iPad run froze right after coming back from the shelf, so there is no iPad, storage-blocked or iPad report. My own 45-tap runs at iPad size and with storage blocked (navigation blocked) had no errors, no overflow and held 56 to 61 frames a second. Verdict: test-machine hang.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- On a 412x915 phone in portrait the control bar still runs off the bottom. phone-1-load.png shows the middle column stacked one per line (GUARD, DROP, Map, Book, Pause...) with the Shelf button and the version badge below the screen edge, and the bottom of JUMP and the down arrow cut off. JUMP is still tappable and Pause has "Back to shelf", so nobody is stuck, but the badge cannot be reached on a phone. Where: puff/index.html:57 (portrait bar height), :40-45 (.mid, .meta), buttons at :168-178. Fix: in the portrait rule put Map/Book/Pause/Shelf/version in one wrapping row (or move Map, Book, Shelf and version into the Pause menu), and give #bar `grid-template-rows:100%` so it can never grow past the screen.
- Badge tap only shows a "v1.2.2 loaded" hint line; no update check. Where: puff/index.html:2343. Fix: add the shared "Version check v1" block with a meta build tag.

### Improve (polish or feel)
- None new.

### Not a problem (checked and cleared, one line each)
- Storage blocked: settings in try/catch with in-memory defaults (puff/index.html:254-257); my run clean.
- No sideways overflow; landscape fits.
- No em dashes. Fonts from /fonts/fonts.css. No sound on its own.
- Badge "v1.2.2 · Oct 25" matches VERSION and STAMP (puff/index.html:246).
- No worker of its own; the shelf worker precaches puff/ and deletes only gameshelf-* caches.

### Version check
Badge taps to check: no (hint line) / Checks on its own: none / Tells user how: none.

### External hosts
- Loads the shelf's gamenight.js, so boss wins can go to the family ledger. Firebase (www.gstatic.com and the buchanan-gameshelf project) is contacted only if Household sync is on. Expected. Nothing else.

### Since last month
- Still open: portrait control bar clipped, hint-only badge. Nothing changed (same v1.2.2).

## Smash (rageroom) break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

All three runs counted (phone 1.84 s per tap, iPad 3.07, storage blocked not slow). No crashes, console errors, missing files, overflow or outside requests. The runs left only through "BACK TO SHELF", which is normal. Replay and clip recording worked with storage blocked (no-storage-2-after). This is new since last month.

### Breaks (a real person gets stuck or loses something)
- Offline, tapping the version badge says "You have the newest version" without really checking. checkUpdate fetches location.pathname with no ?vc=. The Game Shelf service worker covers rageroom/ and, offline, answers with the cached rageroom/index.html, which carries the same build. Anyone who opened Smash from the installed shelf gets a false "latest". Where: rageroom/index.html:309-328 (fetch at :312), gameshelf/sw.js:52-57. Fix: fetch location.pathname+'?vc='+Date.now() with cache:'no-store'. The worker already sends ?vc= straight to the network.

### Fix (real defect, not blocking)
- The launch check can reload mid-round, and it compares strings. The version buster at the top reloads whenever its 160 KB fetch finishes (m[1] !== BUILD), with no time limit and no check of state. On a slow connection that can land after START SMASHING, and the round is lost. An older cached copy would also count as "different" and reload backwards. Where: rageroom/index.html:296-309. Fix: reload only while state==='menu', only within about 5 s of opening, and only when the live number is higher.
- A badge tap also compares strings (:315) and, when it finds a difference, reloads by itself 0.7 s later with no Update button. badge2 sits in the PAUSED sheet, so a tap there throws away the paused round (persist() saves settings and bests, not the round). Where: rageroom/index.html:315-323, :198. Fix: compare numbers, then show "New version vY is ready" with Update and Later. Reload only on Update, and after recordPlay().

### Improve (polish or feel)
- No automatic check a few seconds after opening or on return to the front, only the launch buster. Add a visibilitychange check that prompts, guarded by state.
- The version date is hard-coded (BUILD_DATE "Dec 24 2026", :242) apart from meta build "0.3.1". Keep them together so a bump cannot miss one.

### Not a problem (checked and cleared, one line each)
- Storage: the store wrapper has an in-memory fallback (:249-263), shelf plays are in try/catch (:3543-3577), and the storage-blocked run played and recorded a replay.
- Sound: the AudioContext is made only on START SMASHING or the settings toggle (:337, :3644, :4573). Nothing plays on its own, and it pauses when hidden (:3413).
- Badges are min-height 44px (:114). No tiny tap targets flagged. Landscape menu fits (phone-3-landscape).
- The badge shows "v0.3.1 · Dec 24", and the regex reads meta build "0.3.1", which matches.
- Offline with no worker it says "Could not check for updates (no connection)".
- The shelf service worker precaches rageroom/ files and deletes only old gameshelf-* caches.
- 0 em dashes in index.html and ROADMAP.md. No outside hosts. three.module.min.js and cannon-es.min.js are local.

### Version check
Badge taps to check: partial (it checks, but compares strings, gives a false "latest" offline under the shelf worker, and reloads by itself) / Checks on its own: at launch only (silent reload, no state or time guard) / Tells user how: toast, then a silent reload.

### External hosts
None.

### Since last month
New game, first review.

## Heroes of Millbrook (rpg/) break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs were clean: 150 phone taps, 50 iPad, 37 storage blocked, no errors, no overflow, no failed requests, no slow-tap flag. The three.js dice drew and rolled.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Badge tap only toasts "Heroes of Millbrook v1.7.0, built Nov 12 2026". Where: rpg/ui.js:262. Fix: add the shared "Version check v1" block (it can read VERSION from a `<meta name="build">` in index.html).
- No check on focus or return to the front; only the browser's own sw.js check at load. Where: rpg/ui.js:329-337. Fix: the Version check block's auto check covers this.
- Offline, the worker answers a ?vc= request from cache with ignoreSearch, so a future check would say "latest" from the cached copy; online, every ?vc= response is saved under its own URL and the cache grows. Where: rpg/sw.js:77-95. Fix: first line of the fetch handler: return early when the URL has a vc parameter.

### Improve (polish or feel)
- The "New version ready" pill reloads straight away. combat.js and board.js never save, so tapping it mid-fight drops that fight. Call save.write() first, or hide the pill during battle.
- The SW version message is compared with `!==` (rpg/ui.js:334). Compare numbers.

### Not a problem (checked and cleared, one line each)
- Badge "v1.7.0 · Nov 12 2026" matches config.js VERSION/BUILD_DATE and sw.js cache rpg-v1.7.0.
- SW deletes only old rpg-v* caches.
- No reload without asking: controllerchange only shows the pill.
- Storage: config.js store wraps everything in try/catch with an in-memory map; storage-blocked run clean.
- Sound only after a press, with a toggle. Badge 32px min-height; tiny-target list empty.
- No em dashes. System fonts. three.js and cannon-es are local files.

### Version check
Badge taps to check: no (toast) / Checks on its own: SW update at load only / Tells user how: prompt pill "New version ready. Tap to refresh."

### External hosts
None.

### Since last month
- Still open: toast-only badge, no focus check, ?vc= served from cache offline, pill reload without saving, string compare. Nothing changed (same v1.7.0).

## Rock Paper Scissors break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Test run note: new this month. Only the phone session finished; it froze on iPad right after coming back from the shelf. On the test machine Firebase is blocked, so the page never gets past "Join". My own 45-tap runs at iPad size and with storage blocked had no page errors and no overflow. Verdict: test-machine hang. Online play is from source.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Tapping the badge on the first screen does nothing visible. It writes to #status, which sits inside the hidden game screen until you Join. Where: rps.html:128 (status at :85). Fix: add the shared "Version check v1" block (badge "#ver", meta build "v0.6 · Oct 25"), which shows its own message box.
- Badge has no tap-to-check. Same place. Fix: as above.
- Badge is a div about 21 px tall (11px text, 4px padding) in the top corner. Where: rps.html:15-16, :61. Fix: make it a button with min-height 44px.

### Improve (polish or feel)
- Nothing links to rps.html (not on the shelf, not in sw.js), so it is reachable only by typing the address.
- One shared room for everyone (rps/room). If a phone loses its seat (private mode gives a new sign-in each load), the other player sees "Game full" until someone taps the small "reset game" link.

### Not a problem (checked and cleared, one line each)
- Storage: the saved name read and write are both in try/catch (rps.html:132, :281); the storage-blocked run had no errors.
- Offline: if the Firebase module never loads, Join and a 4 s timer show "Needs internet to play" instead of a dead button (rps.html:290-297).
- Scoring runs in a transaction guarded by resolvedRound, so a double tap cannot score twice; the pick handler ignores taps after you have picked.
- Sound only after the Join tap (audio unlocked there). No em dashes. System fonts.
- Missing rock/paper/scissors pictures fall back to emoji (onerror); the PNGs exist.

### Version check
Badge taps to check: no (writes a status line that is hidden before Join) / Checks on its own: none / Tells user how: none.

### External hosts
- www.gstatic.com (Firebase SDK 10.12.2, loaded at page open, rps.html:101-105).
- Firebase project buzz-836cf (the Buzz project, not the shelf's buchanan-gameshelf): identitytoolkit.googleapis.com and securetoken.googleapis.com for anonymous sign-in, firestore.googleapis.com for the room. Expected for an online two-phone game. Nothing else.

### Since last month
- New page; no review last month.

## Star Stuff (Game Shelf copy) break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs were clean: 151 phone taps, 50 iPad, 38 storage blocked, no errors, no overflow, no failed requests.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Badge tap toasts "Star Stuff v6.3 · Oct 25" and does not check. Where: starstuff.html:2591. Fix: add the shared "Version check v1" block with a meta build tag.
- The shelf and site copies have split, and their numbers now run backwards: shelf v6.3 · Oct 25, site/starstuff.html v6.1.6 · Dec 9. The site has newer fixes under a lower number, so a number compare would call the older shelf copy "newer". Fix: pick one line of versions (copy the site build over as v6.4 or higher) before adding a version check.

### Improve (polish or feel)
- Badge is a 10px pill with 3px padding, about 18 px tall, bottom right. Where: starstuff.html:142 (#vbadge). Fix: padding so the tap area is at least 44 px.
- The phone menu's skin row scrolls sideways with no hint that more skins are there. A right-edge fade would help.

### Not a problem (checked and cleared, one line each)
- Storage blocked: sget/sset in try/catch with an in-memory map; run clean.
- No overflow on phone, iPad or landscape. No em dashes. No sound on its own (mute button).
- Badge "v6.3 · Oct 25" matches VERSION (starstuff.html:291).
- Uses the shelf worker only (deletes only gameshelf-* caches).

### Version check
Badge taps to check: no (toast) / Checks on its own: none / Tells user how: none.

### External hosts
None.

### Since last month
- Still open: toast-only badge, small badge, skin row hint. New: site and shelf copies split with the site on a lower number.

## Stick break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs were clean: 157 phone taps, 50 iPad, 38 storage blocked, no errors, no overflow, no failed requests.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- The worker is still cache-first for the page itself. An Update tap does reach the new build (the ?v= address misses the cache), but the next normal launch opens the old cached index.html again unless sw.js CACHE was also bumped, and the badge check will then offer the same update again. Where: stick/sw.js:6. Fix: make navigations network-first with the cache as the offline fallback, like the shelf worker; keep cache-first for the wav files.
- Small tap targets on the phone: version badge 90x27, tempo box 64x31, Tempo label 109x31. Where: stick/index.html:133, :144. Fix: min-height 44px on #verBadge and the tempo field.

### Improve (polish or feel)
- The worker also stores each ?v= update address as its own cache entry, so the cache grows by one page per update (stick/sw.js:6). Strip the query before cache.put, or skip caching when it has v=.
- VC_CFG has no save hook; Stick saves on change, so nothing is lost today, but add `save:()=>save(P)` so an update mid-lesson is safe (stick/index.html:892).

### Not a problem (checked and cleared, one line each)
- Version check v1 block is in and works: harness tap online said "You have the latest (v0.6.1 · Dec 1)", offline said "Can't check right now". The regex reads v0.6.1 · Dec 1 from the meta tag, same as the badge.
- The worker lets ?vc= go to the network (stick/sw.js:6) and deletes only stick-* caches (stick/sw.js:4).
- Today card 3 now works: the Play-Along Beat menu lists book beats (stick/index.html:635) and Play says "Pick a beat first" when empty (:660).
- Badge "v0.6.1 · Dec 1" matches VER (:304), VC_CFG and cache stick-v0-6-1.
- Storage blocked: load/save in try/catch with in-memory copy; run clean.
- Sound only from taps; leaving stops everything. No em dashes. All files local.

### Version check
Badge taps to check: yes / Checks on its own: yes, 4 s after opening and on return to the front (at most every 10 minutes) / Tells user how: message box with Update button and close-and-reopen note.

### External hosts
None.

### Since last month
- Fixed: Today step 3 blank Beat menu and crash. Fixed: worker wiping other apps' caches. Fixed: badge tap-to-check.
- Still open: cache-first page worker, small tempo field and badge.

## Thumbstack break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Test run note: the tap run froze at step 28 (right after tapping the player chip). Only phone-1-load.png exists. My own 45-tap runs at iPad size and with storage blocked (navigation blocked) had no errors and no overflow. Verdict: test-machine hang. The rest is from source.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- Badge shows only "v1.9"; tapping toggles the date on and off. Where: thumbstack.html:176, :969-971. Fix: start the badge as "v1.9 · Oct 25" and drop the toggle.
- Badge tap does not check for updates. Same place. Fix: add the shared "Version check v1" block with a meta build tag.

### Improve (polish or feel)
- The player chip (#who) is an empty button about 15x8 until a player is picked. Where: thumbstack.html:176. Hide it until it has a name, or give it a min size.
- The Shelf link is 72x31 on a phone. min-height 44px.
- With storage blocked, bought palettes and pucks have no memory copy (coins do). Minor. Where: thumbstack.html:518-530.

### Not a problem (checked and cleared, one line each)
- Storage blocked: every read and write is in try/catch; my run clean.
- No sideways overflow at phone or iPad size. No em dashes. No sound on its own (Sound button).
- Leaving mid-game asks "Yes, end this game" first; coins are banked on pagehide (thumbstack.html:966).
- Uses the shelf worker only (deletes only gameshelf-* caches).

### Version check
Badge taps to check: no (toggles the date) / Checks on its own: none / Tells user how: none.

### External hosts
- Loads the shelf's gamenight.js. Firebase (www.gstatic.com and the buchanan-gameshelf project) only if Household sync or online play is on. Expected. Nothing else.

### Since last month
- Still open: no date on badge, toggle-only badge, empty player chip, small Shelf link. Nothing changed (same v1.9).

## Two Cans break report
Tested Jan 1 2027 · phone, iPad, storage blocked, landscape

Runs finished on all three sessions. The console errors are the blocked Firebase SDK (www.gstatic.com) and a 404 for push-key.js on every load; no uncaught errors, no overflow. The "Could not reach the message service" screen is the blocked host.

### Breaks (a real person gets stuck or loses something)
None confirmed.

### Fix (real defect, not blocking)
- push-key.js is requested on every load and is not in the repo, so the GitHub copy always logs a 404 and alerts stay off there. setup.sh writes it only into the Firebase-hosted copy (setup.sh:66), so this looks intended, but offline the worker answers the missing script with index.html (twocans/sw.js:24), which throws a syntax error. Where: twocans/index.html:511. Fix: commit a stub push-key.js containing `window.TWOCANS_PUSH_KEY='';` (or drop the tag from the GitHub copy), and only fall back to index.html for navigations.
- Shelf and site copies have drifted again: shelf v0.23 · Dec 29, site/twocans v0.22, and the home card says "v0.22, practice version". Fix: sync the site copy and its APPINFO status.

### Improve (polish or feel)
- The badge lives in the chat header only (twocans/index.html:403), so on the setup and error screens there is nothing to tap. The automatic check still runs there, so this is minor.
- In phone landscape the drawing area is short; tool rows could sit beside the canvas.

### Not a problem (checked and cleared, one line each)
- Version check v1 block is in and works: harness tap online said "You have the latest (v0.23 · Dec 29)", offline "Can't check right now". Regex reads v0.23 · Dec 29 from the meta tag; badge shows v0.23 / Dec 29.
- Worker lets ?vc= (and other check params) go to the network (sw.js:12), deletes only twocans-* caches, cache twocans-v0.23 matches.
- Em dashes are gone from game text (0 found).
- "Try the practice version" is now a full button, and raw debug text moved behind "What went wrong".
- Storage blocked: store.get/set in try/catch with an in-memory map.
- No sound on its own (voice notes play from taps). No overflow.

### Version check
Badge taps to check: yes / Checks on its own: yes, 4 s after opening and on return to the front / Tells user how: message box with Update button and close-and-reopen note.

### External hosts
- www.gstatic.com (Firebase SDK).
- Firebase project two-cans-7f3a5: identitytoolkit.googleapis.com and securetoken.googleapis.com (sign-in), firestore.googleapis.com (messages), two-cans-7f3a5.web.app (the new home check). All listed in the page CSP. Expected for the messenger. Nothing else.

### Since last month
- Fixed: em dashes, small practice link, raw debug footer, badge tap-to-check.
- Still open: site card status behind the app (now v0.22 vs v0.23). New: push-key.js 404.
