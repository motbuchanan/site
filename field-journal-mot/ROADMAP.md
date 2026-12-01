# Field Journal (Mot) Roadmap

**Current:** v1.2 · Nov 30 2026, private copy of public Field Journal v5.4

- Built from the public app by a script; keys `bfm_v1_*`, photos in IndexedDB
  `fjm-photos`, caches named `fjmot-`, so it never collides with the public
  app on the same domain.
- First launch copies sightings, targets, custom species and photos from the
  public app's storage (copy only, never deletes). Runs once.
- With nothing to copy, it loads the 60-bird Merlin life list once.
- Unlisted and noindex. Not linked from anywhere.
- To update: rebuild from the newest public index.html, bump VERSION here.
