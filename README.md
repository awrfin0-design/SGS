# SGS website: Phase 1 wireframes

Lo-fi, brand-neutral HTML wireframes for the Phase 1 (January 18, 2027) deliverable.

- `site/`: the clickable wireframe site. Open `site/index.html` (sitemap + phase key).
- `build.py`: generates every page from a shared header, footer and cookie dialog. Run `python3 build.py` after edits.
- `site/assets/`: shared CSS and JS.

**Phase key:** black = Phase 1 (built). Gray = Phase 2 (February) or post-March templates, which show as names in the nav only.
Blue notes are the annotation layer; toggle them with **Annotations** in the top review bar.

## Themed website (Phase 1)

- `website/`: the working Phase 1 site in the outdoor wooden theme. Open `website/index.html`.
- `build_site.py`: generates the pages. Run `python3 build_site.py` after edits.
- `website/assets/art.js`: draws the illustrated scenes, portraits and partner plaques (stand-ins until photography arrives).
- Text is limited to navigation, titles, buttons and form labels; copy areas show as faint lines until copywriting is supplied.
- `website/SGS-website.html`: the whole site in ONE self-contained file (all pages, styles, scripts, illustrations). Rebuild with `python3 build_site.py && python3 bundle_site.py`.
