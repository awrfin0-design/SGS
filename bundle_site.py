#!/usr/bin/env python3
"""Bundle the built ./website pages into ONE self-contained HTML file.

All pages, CSS, JS and illustrations are inlined; links between pages switch
views via a small hash router (#home, #get-involved, #team ...).
Run after build_site.py:  python3 bundle_site.py
"""
import re
from pathlib import Path

SRC = Path(__file__).parent / "website"
OUT = SRC / "SGS-website.html"
PAGES = ["index", "get-involved", "partners", "vision-mission", "team", "contact", "privacy", "terms", "404"]
NAME = lambda p: "home" if p == "index" else p
TITLES = {"home": "Home", "get-involved": "Get Involved", "partners": "Partners & Supporters",
          "vision-mission": "Vision & Mission", "team": "Our Team", "contact": "Contact Us",
          "privacy": "Privacy Policy", "terms": "Terms of Service", "404": "Page not found"}

def relink(html):
    """page.html -> #page ; page.html#frag -> #page + data-frag."""
    def sub(m):
        page, frag = m.group(1), m.group(2)
        extra = f' data-frag="{frag}"' if frag else ""
        return f'href="#{NAME(page)}"{extra}'
    return re.sub(r'href="([a-z0-9-]+)\.html(?:#([\w-]+))?"', sub, html)

index = (SRC / "index.html").read_text()
head = index[:index.index("<link rel=\"stylesheet\" href=\"assets/site.css\">")]
head = re.sub(r"<title>.*?</title>", "<title>SGS</title>", head)
chrome_top = index[index.index('<a class="skip"'):index.index("<main")]
chrome_top = chrome_top.replace(' aria-current="page"', "")
chrome_bot = index[index.index("</main>") + len("</main>"):index.index('<script src="assets/site.js">')]

views = []
for p in PAGES:
    h = (SRC / f"{p}.html").read_text()
    inner = h[h.index('<main id="main">') + len('<main id="main">'):h.index("</main>")]
    hid = "" if p == "index" else " hidden"
    views.append(f'<div class="pg" data-pg="{NAME(p)}"{hid}>{inner}</div>')

css = (SRC / "assets/site.css").read_text()
art_file = SRC / "assets/art.js"
art = art_file.read_text() if art_file.exists() else ""
site = (SRC / "assets/site.js").read_text()

router = """
{
  const pages = [...document.querySelectorAll('.pg')], names = pages.map(p => p.dataset.pg);
  const titles = %s;
  let pendingFrag = null;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && names.includes(a.getAttribute('href').slice(1))) pendingFrag = a.dataset.frag || null;
  }, true);
  const show = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h && !names.includes(h)) return;               // in-page anchor: let the browser scroll
    const name = h || 'home';
    pages.forEach(p => p.hidden = p.dataset.pg !== name);
    document.title = (titles[name] || 'SGS') + ' | SGS';
    document.querySelectorAll('.ml').forEach(a => a.getAttribute('href') === '#' + name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.querySelectorAll('.mi.open').forEach(mi => { mi.classList.remove('open'); mi.querySelector('.mt').setAttribute('aria-expanded', 'false'); });
    const hdr = document.querySelector('.hdr');
    if (hdr.classList.contains('nav-open')) document.querySelector('.burger').click();
    const frag = pendingFrag; pendingFrag = null;
    const page = pages.find(p => p.dataset.pg === name);
    if (frag) {
      const tab = page.querySelector('[role=tab][data-hash="' + frag + '"]');
      if (tab) { tab.click(); tab.closest('section').scrollIntoView(); return; }
      const t = document.getElementById(frag);
      if (t) { t.scrollIntoView(); return; }
    }
    scrollTo(0, 0);
    dispatchEvent(new Event('scroll'));
  };
  addEventListener('hashchange', show);
  show();
}
""" % repr(TITLES).replace("'", '"')

html = f"""{head}<style>
{css}
</style>
</head><body>
{relink(chrome_top)}<main id="main">
{relink(chr(10).join(views))}
</main>
{relink(chrome_bot)}<script>
{art}
</script>
<script>
{site}
</script>
<script>{router}</script>
</body></html>
"""
OUT.write_text(html)
print(f"wrote {OUT} ({len(html) // 1024} KB)")
