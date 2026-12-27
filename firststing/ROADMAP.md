# First Sting Tattoo: roadmap

A demo website for a made-up one-chair tattoo shop, built as a portfolio piece. Lives at motbuchanan.com/firststing/ (the firststing folder of the site repo). The shop, the artist, the address and the phone number are fiction.

## State
- Current build: index.html v1.1 · Dec 26 (2026)
- Plan: five phases, each ends in a build that gets tried before the next one starts. Phases 1 to 4 are done, and so is Phase 5 apart from the owner's lines on the about card and the showcase tile.

## What is in the folder
- index.html: the whole site, one file
- firststing-icon.svg: the favicon
- firststing-og.jpg: the share image (a real screenshot of the top of the page)
- 23 photos and flash images (firststing-*.jpg); seven more frames stay hidden until their photo is uploaded (practice, door, big-back, big-chest, big-arm, cover-before, cover-after)
- firststing-prompts.md: the prompt for every image, kept in case one needs a redo
- ROADMAP.md: this file
- Fonts come from the site's shared fonts folder (Anton, Rye, Barlow, JetBrains Mono)

## Shipped
- v0.3 (Aug 9 2026): page shell, consult engine, portrait and studio photos.
- v0.4 (Dec 23 2026): moved into its own folder as index.html. Fonts moved to the shared fonts folder. Origin story rebuilt: one pinned mark that changes through four stages as the story scrolls (2001 crooked B, 2004 B with wings, 2012 plain bee, today's bee with a needle stinger), all drawn in code. Hero plays the same four stages once. Copy rewritten. Phone menu. Made-up address, hours and phone. Favicon, share tags. Version badge now checks for a newer build and reloads onto it.
- v0.6 (Dec 24 2026): flash wall (tap a design for size and flat price, claim it onto the consult slip, stamped Claimed). Full-screen photo viewer for flash and gallery photos, with swipe and back-button close. Consult picks are remembered for the visit and a printed slip updates as picks change. Booking request form fed by the slip, ending in a paper ticket stamped Demo only. "Your first one" section with five first-timer questions. Flash now sits above the consult builder.
- v0.8 (Dec 24 2026): sting map (a body figure colored by how much each spot hurts, Front and Back, tied to the consult builder). 14-day aftercare guide on a slider. Style finder (three questions). The site's shared chrome: home pill bottom left, version badge bottom right. About card that says the shop is fiction and shows the file size, opened once on a first visit and from the footer and menu. Home pill asks for a second tap when the booking form is half filled.
- v0.9 (Dec 26 2026): 17 of the 18 remaining images placed. The snake flash became a ship's lantern (same size and price) because the generator could not draw a good snake. A "Got your own idea?" tile fills the last row of the flash wall. Ben's portrait no longer crops at the forehead. New share image.
- v1.0 (Dec 26 2026): lantern placed, so no frame is empty. Three more flash designs: The beekeeper (pin-up, American Traditional), Ice cream cone (the wall's first New School), Hourglass (black and grey). The bee sheet is wide on phones too. Budget menu starts on "Not sure yet". Claimed flash prints as a flat price, not an estimate.
- v1.1 (Dec 26 2026), from a four-view audit (new client, collector, web designer, portfolio visitor). Hero shows a healed tattoo beside the mark. The first-visit pop-up is gone; one hero line opens the about card, which now pairs each tool with the question it answers. Page order follows the client: story, Ben, work, flash, sting map, price, first-timer questions, house rules, the room, booking, aftercare. The slip measures in hands, shows the rate and minimum, switches off sizes a spot can't hold, warns first-timers off the neck, and notes when a flash design doesn't suit the spot. Gallery photos give hours and healed age, with "Price one like this". Body figure redrawn as one silhouette. Flash hangs on a green wall; aftercare is a paper sheet. House rules cover cover-ups and clean needles. New share image.

## Locked decisions
- Name: First Sting Tattoo. Artist: Ben "Buzz" Kessler, 40. Three styles: American Traditional, New School, black and grey.
- Nothing is hand-drawn. Marks are drawn in code; photos and flash are generated.
- Palette: #100D0C ground, #EBE1CE line, #C42A22 red, #E3A425 gold, #2B7D6B green, #F4EEDF slip paper.
- Made-up details: 41 Needle Row, Akron. Tue to Sat, noon to 8. 330-555-0142 (a number range reserved for fiction).
- Nothing on the page sends data anywhere. What a visitor types in the booking form is never stored; only the consult picks are kept, for the visit, under the key fs_consult.
- Flash is priced flat. The nine names, prices and their order live in two places that must match: the flash section's HTML and the FLASH list in the script.
- Sizes are Palm size, Hand size, Two hands, Four hands. BIGGEST_SIZE holds the limits for hand, foot, neck and shoulder.
- The hourly rate and minimum live in two places: SHOP in the script and the "Price my idea" intro.
- Each flash design's "spots" list uses the placement keys, best spot first; it has to agree with its "fits" words.
- The 11 placements live in four places that must agree: the consult menu, PLACE_LABEL, BODY_PARTS, and the sting list rows (which also hold the sting numbers and notes).
- The 14 aftercare days are plain HTML in the page; the script only shows one at a time.
- Chrome follows CHROME.md for the home pill, badge and about card only. The shop's own type and colors are its content world and stay.
- No LocalBusiness schema, because the business does not exist.
- Photo file names are fixed (listed in firststing-prompts.md); dropping a photo with the right name into the folder fills its frame with no code change.

## Open queue
- About card: the owner's own lines on why he built it and what he learned.
- A tile for this site on the showcase page once that page exists.
- The seven photos above (prompts at the bottom of firststing-prompts.md).
- Once the seven photos are in: show them to visitors without JavaScript too (html:not(.js) .slot.wait and .bigger to display:block).
- Later: back button closing the about card, a larger figure on small phones.
