# SGS website: Phase 1 wireframes

Lo-fi, brand-neutral HTML wireframes for the Phase 1 (January 18, 2027) deliverable.

- `site/`: the clickable wireframe site. Open `site/index.html` (sitemap + phase key).
- `build.py`: generates every page from a shared header, footer and cookie dialog. Run `python3 build.py` after edits.
- `site/assets/`: shared CSS and JS.

**Phase key:** black = Phase 1 (built). Gray = Phase 2 (February) or post-March templates, which show as names in the nav only.
Blue notes are the annotation layer; toggle them with **Annotations** in the top review bar.

## Website (Phase 1, black & white)

- `website/`: the working Phase 1 site, neutral black & white (forest theme is in git history, commit 4eefb4f). Open `website/index.html`.
- `build_site.py`: generates the pages. Run `python3 build_site.py` after edits.
- Text is limited to navigation, titles, buttons and form labels; copy areas show as faint lines until copywriting is supplied.
- `website/SGS-website.html`: the whole site in ONE self-contained file (all pages, styles, scripts, illustrations). Rebuild with `python3 build_site.py && python3 bundle_site.py`.

## Full sitemap deliverables
`python3 build_site.py && python3 make_deliverables.py` writes `deliverables/`:
- `Classic Wireframes/`: one self-contained HTML file per page (20 pages) plus a zip.
- `Scrolly Telling/`: the same pages, with the canvas scrollytelling homepage (`index.html`) and `storyboard.html`, plus a zip.
Nav: Home · Plan · Explore · East Goshen (replaces About). Red (Phase 1) pages are live. Yellow (February) and green (post-launch) pages are built but locked in the menus.
The 3D amphitheater prototype is on the East Goshen › About page.

## Version C: 3D prairie intro
`deliverables/Scrolly Telling C - 3D.html` is version B with a real-time three.js intro (`scrolly/grove3d/`): willow curtain, prairie by day, sunset, stage reveal. Build steps are at the top of `bundle_3d.py`. Add `?review` to the address to show the Beats, Edit layout and Review tools buttons. Browsers without WebGL get the 2D scene.

After the stage is fully lit the theatre fades to a ghost, the logo draws and docks, and ink bleeds the forest into a light page where the 3D scene continues inside a framed picture. Each homepage beat has a camera position (`ST`) and picture frame (`WIN`) in `scrolly/grove3d/main.js`; its text and styles are in `scrolly/grove3d/beats3d.py`. Headings use Cormorant Garamond (SIL OFL).
