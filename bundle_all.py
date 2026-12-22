#!/usr/bin/env python3
"""Bundle each deliverable set into ONE self-contained HTML file with every
clickable page inside (hash router). Run after make_deliverables.py."""
import re
from pathlib import Path

ROOT = Path(__file__).parent
SITE, DEL = ROOT / "website", ROOT / "deliverables"
CSS = (SITE / "assets/site.css").read_text()
SITEJS = (SITE / "assets/site.js").read_text()
LIVE = ["index", "get-involved", "partners", "about", "east-goshen", "vision-mission", "team", "cast", "contact", "vote", "tickets", "checkout", "checkout-flow",
        "privacy", "terms", "copyright", "cookies", "modules", "404"]
PREVIEW = [("schedule", "Schedule / Calendar"), ("getting-there", "Getting There & Location"), ("dining", "Dining"), ("faqs", "FAQs"),
           ("performances", "Performances"), ("performance-detail", "Performance detail (sub-page)"), ("gallery", "Gallery"), ("press", "Press")]
ALL = LIVE + [p for p, _ in PREVIEW]
NAME = lambda p: "home" if p == "index" else p
title = lambda h: re.search(r"<title>(.*?) \| SGS</title>", h).group(1)

def relink(html):
    def sub(m):
        page, frag = m.group(1), m.group(2)
        if page not in ALL: return m.group(0)
        return f'href="#{NAME(page)}"' + (f' data-frag="{frag}"' if frag else "")
    return re.sub(r'href="([a-z0-9-]+)\.html(?:#([\w-]+))?"', sub, html)

def main_of(h):
    return h[h.index('<main id="main">') + 16:h.index("</main>")]

ROUTER = open(ROOT / "bundle_site.py").read().split('router = """')[1].split('""" %')[0]

def bundle(setname, out):
    folder = DEL / setname
    idx = (folder / "index.html").read_text()
    extra_css = ""; extra_js = ""
    if setname == "Scrolly Telling":
        style = idx[idx.index("<style>") + 7:idx.index("</style>")]
        extra_css = style.replace(CSS, "")
        extra_js = re.findall(r"<script>\n?(.*?)\n?</script>", idx, re.S)[-1]
    head = idx[:idx.index("<style>")]
    head = re.sub(r"<title>.*?</title>", "<title>SGS</title>", head)
    top = idx[idx.index('<a class="skip"'):idx.index("<main")].replace(' aria-current="page"', "")
    bot = idx[idx.index("</main>") + 7:idx.index("<script>")]
    titles, views = {}, []
    for p in ALL:
        h = (folder / f"{p}.html").read_text()
        titles[NAME(p)] = title(h)
        views.append(f'<div class="pg" data-pg="{NAME(p)}"{"" if p == "index" else " hidden"}>{main_of(h)}</div>')
    panel = ('<details class="p2"><summary>Review tools</summary><div><small>Client review · not part of the live nav</small><a href="#checkout-flow" onclick="this.closest(\'details\').open=false"><b>Checkout flow map</b></a><a href="#checkout" onclick="this.closest(\'details\').open=false"><b>Try the live checkout</b></a><small>Locked pages</small>'
             + "".join(f'<a href="#{p}" onclick="this.closest(\'details\').open=false">{t}</a>' for p, t in PREVIEW) + "</div></details>\n")
    router = ROUTER % repr(titles).replace("'", '"')
    html = (f"{head}<style>\n{CSS}\n{extra_css}</style>\n</head><body>\n{relink(top)}<main id=\"main\">\n"
            + relink("\n".join(views)) + f"\n</main>\n{relink(bot)}<script>\n{SITEJS}\n</script>\n"
            + (f"<script>\n{extra_js}\n</script>\n" if extra_js else "") + f"<script>{router}</script>\n<script>\n{(ROOT / 'scrolly/layout.js').read_text()}\n</script>\n{panel}</body></html>\n")
    (DEL / out).write_text(html)
    print(out, len(html) // 1024, "KB")

bundle("Scrolly Telling", "Scrolly Telling B.html" if __import__("os").environ.get("SGS_VARIANT") == "B" else "Scrolly Telling.html")
