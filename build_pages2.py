# Remaining pages for the full sitemap. Executed inside build_site.py (shares its helpers).
_I.update({
    "play": '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/>',
    "dl": '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M4 19h16"/>',
    "ext": '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    "car": '<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3zM7 19v1M17 19v1"/><circle cx="7.5" cy="13" r=".8"/><circle cx="16.5" cy="13" r=".8"/>',
    "access": '<circle cx="12" cy="4.5" r="1.8"/><path d="M5 8l7 1.5L19 8M12 9.5V15l-3 6M12 15l3 6"/>',
    "id": '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M5.5 16.5a3.5 3.5 0 0 1 7 0M14 10h4M14 13h3"/>',
    "glass": '<path d="M7 3h10l-1 7a4 4 0 0 1-8 0z"/><path d="M12 14v6M8 21h8"/>',
    "food": '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 21V3c-2 1-3 4-3 7h3"/>',
    "quote": '<path d="M9 7H5v6h4l-2 4M19 7h-4v6h4l-2 4"/>',
    "seat": '<path d="M6 4v9h12V4"/><path d="M4 13h16v3H4zM6 16v4M18 16v4"/>',
    "doc": '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    "news": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h4M7 16h4M14 12h3v4h-3z"/>',
    "map": '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    "grid": '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
    "family": '<circle cx="8" cy="6" r="2.5"/><circle cx="17" cy="9" r="2"/><path d="M4 21v-6a4 4 0 0 1 8 0v6M14 21v-4a3 3 0 0 1 6 0v4"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
})
DAYS = ["Fri", "Sat", "Sun"]
SOCIAL = [("ig", "Instagram"), ("fb", "Facebook"), ("yt", "YouTube"), ("tt", "TikTok")]

def acc_items(titles, body=lambda: gk(4)):
    return '<div class="acc">' + "".join(f'<details><summary><span class="q">{escape(t) if t else gk(1)}</span><span class="pm">{ico("plus")}</span></summary><div class="ans">{body()}</div></details>' for t in titles) + "</div>"

def pdf_btn(label="Day PDF"):
    return btn(label, "#", "sm timber", "dl", ext=True)

def ext_note():
    return ''

# ------------------------------------------------------------ PLAN
def schedule():
    tabs = "".join(f'<button role="tab" id="t-d{i}" data-hash="day-{i+1}" aria-controls="p-d{i}" aria-selected="{str(i == 0).lower()}" tabindex="{0 if i == 0 else -1}"><b>{d}</b></button>' for i, d in enumerate(DAYS))
    def day(i):
        rows = "".join(f'<li class="tl-row fade"><time>{t}</time><span class="dot"></span><div class="tl-bd"><span class="pill">{ico(ic)}</span>{gk(2)}</div></li>'
                       for t, ic in [("4:00", "sun"), ("5:00", "food"), ("6:00", "users"), ("7:00", "mask"), ("8:30", "mask"), ("10:00", "clock")])
        return f'''<div role="tabpanel" id="p-d{i}" aria-labelledby="t-d{i}"{"" if i == 0 else " hidden"}><div class="split top">
  <ol class="timeline">{rows}</ol>
  <aside class="prog"><div class="dg-map">{site_map()}</div><div class="bd">{h2("Day Guide")}{gk(2)}<div class="btns">{btn("Download PDF", "#", "", "dl", ext=True)}{btn("Save to phone", "#", "timber", "phone", ext=True)}</div></div></aside>
</div></div>'''
    body = f'''
{page_title("Schedule / Calendar", "Plan", "stage", "dusk", 390)}
<section class="band birch"><div class="wrap">
  <div class="head">{h2("Season")}</div>
  <div class="cal-strip fade">{"".join(f'<a class="cday" href="#day-{(k % 3) + 1}"><span>{d}</span><b></b>{gk(1, "sm")}</a>' for k, d in enumerate(DAYS * 3))}</div>
</div></section>
<section class="band birch2" id="days"><div class="wrap">
  <div class="tabs" role="tablist" aria-label="Days">{tabs}</div>
  {"".join(day(i) for i in range(3))}
</div></section>
{day_guides()}
{cta_band("stage", "dusk", 391, TICKETS() + btn("Getting There", "getting-there.html", "timber", "pin"))}
'''
    page("schedule.html", "Schedule / Calendar", body, "SGS schedule: season calendar strip, day tabs with a timed flow of events and a downloadable program-and-map PDF per day.")


def getting_there():
    body = f'''
<section class="split-hero forest"><div class="copy">{crumbs("Plan", "Getting There & Location")}<h1>Getting There &amp; Location</h1>{gk(2)}
  <div class="btns">{btn("Open in Google Maps", "#", "", "map", ext=True)}{btn("Directions", "#", "ghost", "ar", ext=True)}</div></div>
  <div class="map">{art("map", "day", 410)}<span class="pinmk">{ico("pin")}</span></div></section>
<nav class="subnav wood-d" aria-label="On this page"><div class="wrap"><a href="#address">{ico("pin")}Address</a><a href="#parking">{ico("car")}Parking</a><a href="#access">{ico("access")}Accessibility</a><a href="#site-map">{ico("map")}Site map</a></div></nav>
<section class="band birch" id="address"><div class="wrap split">
  <div>{h2("Address")}{gk(3)}<div class="info"><span class="ic">{ico("pin")}</span>{gk(2)}</div></div>
  <div class="grid g2">{"".join(f'<div class="stat fade"><span class="ic">{ico(i)}</span><b class="n"></b>{gk(1, "sm")}</div>' for i in ["car", "users", "clock", "access"])}</div>
</div></section>
<section class="band birch2" id="parking"><div class="wrap split rev">
  <div class="framed wide fade">{art("map", "day", 411)}</div>
  <div>{h2("Parking")}{gk(4)}{acc_items(["Main lot", "Overflow", "Drop-off", "Rideshare & bikes"])}</div>
</div></section>
<section class="band wood-d" id="access"><div class="wrap">
  <div class="head">{h2("Accessibility")}</div>
  <div class="grid g4">{"".join(f'<div class="feat fade"><span class="ic">{ico(i)}</span>{gk(3)}</div>' for i in ["access", "car", "seat", "users"])}</div>
  <div class="btns" style="margin-top:30px">{btn("Accessibility questions", "contact.html", "", "mail")}</div>
</div></section>
<section class="band birch" id="site-map"><div class="wrap split top">
  <div class="sm-big">{site_map(True)}</div><div>{h2("Site map")}{legend()}</div>
</div></section>
{day_guides()}
'''
    page("getting-there.html", "Getting There & Location", body, "SGS getting there: map hero with Google Maps link, address, parking accordion, accessibility features and a downloadable site map.")


def tickets():
    tiers = "".join(f'''<div class="tier-card fade{' feat-card' if n == 1 else ''}"><span class="pill">{ico("seat")}<span>{t}</span></span><div class="price"><b></b></div>{gk(3)}{TICKETS("sm")}</div>'''
                    for n, t in enumerate(["Lawn", "Reserved", "Premium", "Family"]))
    body = f'''
<section class="hero short">{art("stage", "dusk", 420)}<div class="wrap">{crumbs("Plan", "Seating / Tickets")}<h1>Seating / Tickets</h1></div></section>
<section class="band birch"><div class="wrap split">
  <div class="seatmap fade" role="img" aria-label="Seating chart">
    <div class="stage-bar">Stage</div>
    {"".join(f'<div class="zone z{k}"><span>{n}</span></div>' for k, n in enumerate(["Premium", "Reserved", "Lawn"]))}
  </div>
  <div>{h2("Seating tiers")}{gk(4)}<div class="legend">{"".join(f'<span><i class="sw{k}"></i>{n}</span>' for k, n in enumerate(["Premium", "Reserved", "Lawn"]))}</div></div>
</div></section>
<section class="band birch2"><div class="wrap">
  <div class="head">{h2("Prices")}</div>
  <div class="grid g4">{tiers}</div>
</div></section>
<section class="band birch" id="buy"><div class="wrap">
  <div class="head">{h2("Buy Tickets")}<span class="pill">{ico("shield")}<span>Ticket platform — vendor TBD</span></span></div>
  <div class="embed fade"><div class="embed-bar"><i></i><i></i><i></i></div><div class="embed-in">{ico("ticket")}{gk(2, "sm c")}<div class="btns" style="justify-content:center">{btn("Continue to checkout", "checkout.html", "", "ar")}</div></div></div>
</div></section>
<section class="band birch2"><div class="wrap">{h2("Ticket FAQs")}{acc_items(["", "", "", ""])}<div class="btns" style="margin-top:24px">{btn("All FAQs", "faqs.html", "timber", "ar")}</div></div></section>
'''
    page("tickets.html", "Seating / Tickets", body, "SGS tickets landing page: seating chart and tiers, price cards, embedded ticket-vendor checkout area and ticket FAQs.")


def dining():
    vendors = "".join(f'<div class="card fade">{art("dining", "golden", 430 + k)}<div class="bd"><span class="pill">{ico("food")}</span>{gk(3)}<a class="btn sm timber" href="#" target="_blank" rel="noopener">{ico("ext")}<span>Menu</span></a></div></div>' for k in range(6))
    body = f'''
<section class="split-hero forest"><div class="copy">{crumbs("Plan", "Dining")}<h1>Dining</h1>{gk(3)}
  <span class="pill big">{ico("users")}<span>Open to all park guests — no ticket needed</span></span></div>
  {art("dining", "golden", 429)}</section>
<section class="band birch"><div class="wrap">
  <div class="head">{h2("Food vendors")}</div><div class="grid g3">{vendors}</div>
</div></section>
<section class="band wood-d"><div class="wrap split">
  <div>{h2("Beverages & ID checks")}{gk(4)}</div>
  <div class="grid g2">{"".join(f'<div class="feat fade"><span class="ic">{ico(i)}</span>{gk(3)}</div>' for i in ["glass", "id", "clock", "shield"])}</div>
</div></section>
{day_guides("Day Guides", False)}
{cta_band("dining", "dusk", 439, TICKETS() + btn("Schedule", "schedule.html", "timber", "cal"))}
'''
    page("dining.html", "Dining", body, "SGS dining: open-to-all notice, food vendor cards with menus, alcohol and ID check information and links to the daily PDFs.")


def faqs():
    cats = [("event", "The event", 5), ("venue", "Venue", 4), ("tickets", "Tickets", 4), ("dining", "Dining", 3), ("access", "Accessibility", 3)]
    link_ans = lambda: f'{gk(3)}<p class="inline-link"><a href="#">Link</a></p>'
    body = f'''
{page_title("FAQs", "Plan", "meadow", "day", 440)}
<section class="band birch"><div class="wrap legal">
  <nav class="toc" aria-label="Categories"><label class="srch"><span class="sr">Search FAQs</span>{ico("grid")}<input type="search" placeholder="Search" data-faq-search></label><ol>{"".join(f'<li><a href="#{i}">{l}</a></li>' for i, l, _ in cats)}</ol></nav>
  <div>{"".join(f'<section id="{i}" class="faq-cat"><h2>{l}</h2>{acc_items([""] * n, link_ans)}</section>' for i, l, n in cats)}</div>
</div></section>
{cta_band("trail", "day", 441, btn("Contact Us", "contact.html", "", "mail"))}
'''
    page("faqs.html", "FAQs", body, "SGS FAQs: searchable, categorised collapsible questions with links in answers and a sticky category list.")

# ------------------------------------------------------------ EXPLORE
def performances():
    crew = lambda n, seed: '<div class="grid g4 mini">' + "".join(f'<button class="person" type="button" aria-haspopup="dialog" aria-label="Open bio">{art("portrait", "dusk", seed + k)}{gk(2, "sm")}</button>' for k in range(n)) + "</div>"
    def play(n, aud, ic):
        groups = [("Directors", 2), ("Designers", 4), ("Cast", 8), ("Crew", 4)]
        acc = "".join(f'<details><summary><span class="q">{g}</span><span class="pm">{ico("plus")}</span></summary><div class="ans">{crew(c, 500 + n * 40 + j * 10)}</div></details>' for j, (g, c) in enumerate(groups))
        return f'''<article class="play band {'birch' if n % 2 == 0 else 'birch2'}" id="play-{n+1}"><div class="wrap">
  <div class="split{' rev' if n % 2 else ''}"><div class="framed wide fade">{art("poster", "dusk", 450 + n)}</div>
  <div><div class="btns"><span class="pill">{ico(ic)}<span>{aud}</span></span><span class="pill">{ico("cal")}</span></div><div class="bar-title"></div>{gk(4)}
  <div class="btns">{TICKETS()}{btn("Cast & crew", "performance-detail.html", "timber", "users")}{btn("Day Guides", "schedule.html#day-guides", "timber", "map")}</div></div></div>
  <div class="acc" style="margin-top:40px">{acc}</div>
</div></article>'''
    plays = "".join(play(n, a, i) for n, (a, i) in enumerate([("Adult", "mask"), ("Family", "family"), ("Adult", "mask")]))
    body = f'''
<section class="hero">{art("stage", "night", 449)}<div class="wrap">{crumbs("Explore", "Performances")}<h1>Performances</h1></div></section>
<nav class="subnav wood-d" aria-label="Productions"><div class="wrap">{"".join(f'<a href="#play-{k}">{ico("mask")}Play {k}</a>' for k in (1, 2, 3))}<a href="#storytellers">{ico("users")}Storytellers</a></div></nav>
{plays}
<section class="band wood-d" id="storytellers"><div class="wrap">
  <div class="head">{h2("Storytelling Presenters")}</div>{crew(4, 600)}
</div></section>
{cta_band("stage", "dusk", 459, TICKETS())}
<dialog class="bio" id="bio" aria-label="Bio"><button class="x" type="button" aria-label="Close">{ico("x")}</button>
  <div class="bio-in"><div class="art"></div><div class="tx">{gk(1, "lg")}{gk(1, "sm")}{gk(6)}</div></div></dialog>
'''
    page("performances.html", "Performances", body, "SGS performances: each play with image, adult or family tag, plot blurb and collapsible directors, designers, cast and crew bios, plus storytelling presenters.")


def gallery():
    reel = "".join(f'<figure class="slide">{art("stage", "dusk", 470 + k)}{f"<span class=play-b>{ico(chr(112)+chr(108)+chr(97)+chr(121))}</span>" if k % 3 == 1 else ""}<figcaption>{gk(1)}{gk(1, "sm")}</figcaption></figure>' for k in range(8))
    grid = "".join(f'<figure class="g-item fade{" v" if k % 4 == 2 else ""}">{art("forest", "dusk", 480 + k)}{f"<span class=play-b>{ico(chr(112)+chr(108)+chr(97)+chr(121))}</span>" if k % 4 == 2 else ""}<figcaption>{gk(1, "sm")}</figcaption></figure>' for k in range(12))
    body = f'''
{page_title("Gallery", "Explore", "stage", "dusk", 469)}
<section class="band birch" data-car><div class="wrap">
  <div class="head">{h2("Works")}<div class="arrows"><button type="button" data-prev aria-label="Previous">{ico("al")}</button><button type="button" data-next aria-label="Next">{ico("ar")}</button></div></div>
</div><div class="car reel" tabindex="0" aria-label="Works">{reel}</div><div class="dots" aria-hidden="true"></div></section>
<section class="band birch2"><div class="wrap">
  <div class="head">{h2("Photos & Videos")}<div class="tabs filt" role="group" aria-label="Filter"><button aria-pressed="true" data-f="all">All</button><button aria-pressed="false" data-f="p">Photos</button><button aria-pressed="false" data-f="v">Videos</button></div></div>
  <div class="masonry">{grid}</div>
</div></section>
'''
    page("gallery.html", "Gallery", body, "SGS gallery: horizontal Works-style carousel and a filterable photo and video grid with captions.")

# ------------------------------------------------------------ EAST GOSHEN
def about():
    body = f'''
<section class="hero">{art("forest", "day", 490)}<div class="wrap">{crumbs("About")}<h1>About</h1></div></section>
<section class="band birch" id="east-goshen"><div class="wrap split"><div>{h2("East Goshen")}{gk(5, "lg")}</div><div class="framed tall fade">{art("trail", "day", 491)}</div></div></section>
<section class="band wood-d"><div class="wrap"><div class="grid g4">{"".join(f'<div class="stat fade"><b class="n"></b>{gk(1, "sm")}</div>' for _ in range(4))}</div></div></section>
<section class="band wood-d" id="amphitheater"><div class="wrap">
  <div class="head">{h2("See our Amphitheater")}<div class="btns amp-views"><button class="btn sm" type="button" data-view="orbit" aria-pressed="true"><span>Orbit</span></button><button class="btn sm ghost" type="button" data-view="seat" aria-pressed="false"><span>From a seat</span></button><button class="btn sm ghost" type="button" data-view="top" aria-pressed="false"><span>Top</span></button></div></div>
  <div class="amp" id="amp" role="img" aria-label="Interactive 3D model of the amphitheater: drag to rotate"><canvas></canvas><span class="amp-hint">Drag to rotate</span></div>
</div></section>
<section class="band birch2"><div class="wrap split rev"><div>{h2("The park")}{gk(5)}{btn("Getting There", "getting-there.html", "timber", "pin")}</div><div class="framed wide fade">{art("meadow", "day", 492)}</div></div></section>
<section class="band birch" data-car><div class="wrap">
  <div class="head">{h2("Voices")}<div class="arrows"><button type="button" data-prev aria-label="Previous">{ico("al")}</button><button type="button" data-next aria-label="Next">{ico("ar")}</button></div></div>
  <div class="car" tabindex="0" aria-label="Testimonials">{"".join(f'<figure class="quote">{ico("quote")}{gk(3)}<figcaption><span class="av"></span>{gk(1, "sm")}</figcaption></figure>' for _ in range(5))}</div><div class="dots" aria-hidden="true"></div>
</div></section>
<section class="band birch2"><div class="wrap"><div class="grid g3">{"".join(f'<a class="card fade" href="{h}">{art("stage", "dusk", 493 + k)}<div class="bd"><h3>{t}</h3>{gk(2)}<span class="btn sm timber" aria-hidden="true"><span>Open</span></span></div></a>' for k, (t, h) in enumerate([("Vision & Mission", "vision-mission.html"), ("Our Team", "team.html"), ("Press", "press.html")]))}</div></div></section>
{cta_band("forest", "dusk", 499, TICKETS() + btn("Contact Us", "contact.html", "timber", "mail"))}
'''
    page("about.html", "About", body, "SGS East Goshen page (About), with an interactive 3D amphitheater model: hero, East Goshen and park story blocks, statistics strip, testimonial slider and links to Vision, Team and Press.")


def press():
    items = "".join(f'''<article class="press-item fade">{art("stage", "dusk", 510 + k)}<div class="bd"><div class="pub"></div><time></time><div class="bar-title sm"></div>{gk(2)}
  <div class="btns">{btn("Read article", "#", "sm", "ext", ext=True)}{btn("PDF", "#", "sm timber", "dl", ext=True)}</div></div></article>''' for k in range(6))
    body = f'''
{page_title("Press", "About", "stage", "dusk", 509)}
<section class="band birch"><div class="wrap">
  <article class="press-feature fade">{art("stage", "night", 508)}<div class="bd"><div class="pub"></div><div class="bar-title"></div>{gk(3)}<div class="btns">{btn("Read article", "#", "", "ext", ext=True)}{btn("PDF", "#", "timber", "dl", ext=True)}</div></div></article>
</div></section>
<section class="band birch2"><div class="wrap"><div class="logobar fade">{"".join('<span class="lg"></span>' for _ in range(6))}</div>
  <div class="press-list">{items}</div>
  <div class="btns" style="justify-content:center;margin-top:34px"><button class="btn timber" type="button"><span>Load more</span></button></div>
</div></section>
<section class="band birch"><div class="wrap split"><div>{h2("Media inquiries")}{gk(2)}</div><div class="btns">{btn("Contact Us", "contact.html", "", "mail")}{btn("Press kit", "#", "timber", "dl", ext=True)}</div></div></section>
'''
    page("press.html", "Press", body, "SGS press page: featured article, publication logo bar and a list of articles with images, teaser titles, links and archived PDFs.")


def cookies():
    rows = [("Strictly necessary", True), ("Analytics", False), ("Marketing", False)]
    body = f'''
{page_title("Cookie Preferences", None, "meadow", "day", 520)}
<section class="band birch"><div class="wrap" style="max-width:860px">
  {gk(3)}
  <form class="form ck-page" aria-label="Cookie preferences">
    {"".join(f'<div class="ck-row"><div><strong>{n}</strong>{gk(1, "sm")}</div><label class="sw"><input type="checkbox"{" checked disabled" if on else " data-opt"} aria-label="{n}"><span></span></label></div>' for n, on in rows)}
    <div class="btns"><button class="btn" type="button" data-ck="save"><span>Save</span></button><button class="btn timber" type="button" data-ck="all"><span>Accept all</span></button><button class="btn timber" type="button" data-ck="none"><span>Reject all</span></button></div>
  </form>
  <div style="margin-top:40px">{h2("Cookies we use")}
  <table class="tbl"><thead><tr><th>Name</th><th>Provider</th><th>Purpose</th><th>Expiry</th></tr></thead><tbody>{"".join("<tr>" + "<td><i></i></td>" * 4 + "</tr>" for _ in range(5))}</tbody></table></div>
</div></section>'''
    page("cookies.html", "Cookie Preferences", body, "SGS cookie preferences page: consent toggles for necessary, analytics and marketing cookies and a cookie table.")


def modules():
    body = f'''
{page_title("Modules", None, "stage", "dusk", 530)}
<section class="band birch"><div class="wrap"><div class="lbl-tag">Hero — full width</div></div></section>
<section class="hero short">{art("forest", "dusk", 531)}<div class="wrap"><h1 style="font-size:clamp(40px,6vw,72px)">Hero</h1>{TICKETS()}</div></section>
<section class="band birch"><div class="wrap"><div class="lbl-tag">Hero — split screen</div></div></section>
<section class="split-hero forest"><div class="copy"><h1>Hero</h1>{gk(3)}</div>{art("meadow", "day", 532)}</section>
<section class="band birch"><div class="wrap"><div class="lbl-tag">Hero — text only</div></div></section>
<section class="page-title birch2"><div class="wrap"><h1>Hero</h1>{gk(2)}</div></section>
<section class="band birch"><div class="wrap"><div class="lbl-tag">Feature grid</div><div class="grid g3">{"".join(f'<div class="feat fade"><span class="ic">{ico(i)}</span>{gk(3)}</div>' for i in ["mask", "food", "users"])}</div></div></section>
<section class="band birch2" data-car><div class="wrap"><div class="head"><div class="lbl-tag">Testimonial slider</div><div class="arrows"><button type="button" data-prev aria-label="Previous">{ico("al")}</button><button type="button" data-next aria-label="Next">{ico("ar")}</button></div></div>
  <div class="car" tabindex="0" aria-label="Testimonials">{"".join(f'<figure class="quote">{ico("quote")}{gk(3)}<figcaption><span class="av"></span>{gk(1, "sm")}</figcaption></figure>' for _ in range(4))}</div><div class="dots" aria-hidden="true"></div></div></section>
<section class="band birch"><div class="wrap"><div class="lbl-tag">Logo bar</div><div class="logobar">{"".join('<span class="lg"></span>' for _ in range(6))}</div></div></section>
<section class="band birch2"><div class="wrap"><div class="lbl-tag">Accordion FAQ</div>{acc_items(["", "", ""])}</div></section>
<section class="band wood-d"><div class="wrap"><div class="lbl-tag">Statistics callouts</div><div class="grid g4">{"".join(f'<div class="stat fade"><b class="n"></b>{gk(1, "sm")}</div>' for _ in range(4))}</div></div></section>
<section class="band birch"><div class="wrap"><div class="lbl-tag">Embedded video</div><div class="video fade">{art("stage", "night", 533)}<button class="play-b big" type="button" aria-label="Play video">{ico("play")}</button></div></div></section>
'''
    page("modules.html", "Modules", body, "SGS module library: full-width, split and text-only heroes, feature grid, testimonial slider, logo bar, accordion, stats and video block.")

MORE = (schedule, getting_there, tickets, dining, faqs, performances, gallery, about, press, cookies, modules)

# ------------------------------------------------------------ Day Guides (map + schedule per date, printable)
PINS = [(1, "Main stage", 300, 150), (2, "Storytelling grove", 150, 95), (3, "Dining & bar · ID check", 455, 120),
        (4, "Restrooms", 230, 215), (5, "First aid", 395, 225), (6, "Entrance & box office", 300, 305),
        (7, "Parking", 120, 300), (8, "Accessible drop-off", 470, 300)]

def site_map(big=False, cls="smap"):
    pins = "".join(f'<g class="pin"><circle cx="{x}" cy="{y}" r="{13 if big else 11}"/><text x="{x}" y="{y + 4}">{n}</text></g>' for n, _, x, y in PINS)
    trees = "".join(f'<circle class="tr" cx="{x}" cy="{y}" r="{r}"/>' for x, y, r in [(40, 40, 22), (75, 70, 16), (560, 50, 24), (530, 210, 18), (40, 200, 20), (580, 300, 16), (200, 30, 14), (420, 40, 15)])
    return f'''<svg class="{cls}" viewBox="0 0 600 340" role="img" aria-label="Site map with numbered locations">
<rect class="gr" width="600" height="340"/>{trees}
<path class="rd" d="M0 300 H600"/><path class="pth" d="M300 305 C300 260 300 220 300 190 M300 190 C250 160 200 120 150 95 M300 190 C360 160 420 140 455 120 M300 240 C270 230 240 220 230 215 M300 240 C340 235 370 230 395 225 M300 305 L470 300"/>
<path class="amp" d="M210 170 A90 60 0 0 1 390 170 L360 170 A60 38 0 0 0 240 170 Z"/><rect class="stg" x="262" y="160" width="76" height="22" rx="4"/>
<rect class="lot" x="60" y="270" width="120" height="58" rx="6"/>{pins}
<g class="nrth"><path d="M570 14 l8 22 l-8 -6 l-8 6 z"/><text x="570" y="50">N</text></g></svg>'''

def legend():
    return '<ol class="legend-list">' + "".join(f"<li><b>{n}</b>{escape(t)}</li>" for n, t, _, _ in PINS) + "</ol>"

def guide_sheet(day="Fri"):
    times = [("4:00", "Gates open"), ("5:00", "Dining opens"), ("6:00", "Storytelling"), ("7:00", "Performance"), ("8:30", "Intermission"), ("10:00", "Gates close")]
    tl = "".join(f'<li><time>{t}</time><span>{escape(s)}</span>{gk(1, "sm")}</li>' for t, s in times)
    return f'''<article class="sheet" aria-label="Day Guide preview">
  <header class="sheet-h"><span class="mk"></span><div><b>Day Guide</b><span>{day} · date TBD</span></div><span class="pg-tag">Printable · A4 / Letter</span></header>
  <div class="sheet-map">{site_map(True)}</div>
  <div class="sheet-b"><div><h3>Map key</h3>{legend()}</div><div><h3>Schedule of events</h3><ol class="sheet-tl">{tl}</ol></div></div>
  <footer class="sheet-f"><span class="qr" aria-hidden="true"></span><div>{gk(2, "sm")}</div></footer>
</article>'''

def day_guides(title="Day Guides", intro=True):
    cards = "".join(f'''<article class="dg fade"><div class="dg-map">{site_map()}</div><div class="dg-bd"><span class="pill">{ico("cal")}<span>{d}</span></span>{gk(1, "sm")}
  <div class="btns">{btn("Download PDF", "#", "sm", "dl", ext=True)}{btn("Save to phone", "#", "sm timber", "phone", ext=True)}<button class="btn sm timber" type="button" onclick="window.print()">{ico("doc")}<span>Print</span></button></div></div></article>''' for d in DAYS)
    return f'''<section class="band birch2" id="day-guides"><div class="wrap">
  <div class="head">{h2(title)}<span class="pill">{ico("map")}<span>Map + schedule, one per date</span></span></div>
  {gk(2) if intro else ""}
  <div class="grid g3">{cards}</div>
  <details class="sheet-wrap"><summary class="btn timber">{ico("doc")}<span>Preview a Day Guide</span></summary>{guide_sheet()}</details>
</div></section>'''

import os
VARIANT = os.environ.get("SGS_VARIANT", "")

def _prow(role, seed, as_char=False):
    sub = "as Character · pending" if as_char else "Name pending"
    return (f'<details class="prow"><summary><span class="av">{art("portrait", "dusk", seed)}</span><span class="q"><b>{role}</b><small>{sub}</small></span>'
            f'<span class="cnt">Pending</span><span class="pm">{ico("plus")}</span></summary>'
            f'<div class="ans"><div class="pr-body"><div class="pr-art">{art("portrait", "dusk", seed)}</div><div class="pr-tx">{gk(1, "lg")}{gk(4)}'
            f'<a class="btn sm timber" href="#">{ico("mail")}<span>Email</span></a></div></div></div></details>')

def _group(title, n, role, seed, as_char=False, open_=False):
    rows = "".join(_prow(role, seed + k, as_char) for k in range(n))
    return (f'<details><summary><span class="q">{title}</span><span class="cnt">{n}</span><span class="pm">{ico("plus")}</span></summary>'
            f'<div class="ans"><div class="acc rows">{rows}</div></div></details>')

def _play_groups(base, first_open=True):
    spec = [("Cast", 8, "Actor", True), ("Directors", 2, "Director", False), ("Designers", 4, "Designer", False), ("Storytellers", 4, "Storyteller", False), ("Crew", 4, "Crew", False)]
    return '<div class="acc nested">' + "".join(_group(t, n, r, base + i * 20, a) for i, (t, n, r, a) in enumerate(spec)) + "</div>"

def cast_dir_b():
    plays = [("Play One", "Family", "Mon · Wed · Fri · Sun", 600, True), ("Play Two", "Adult", "Tue · Thu · Sat", 700, False)]
    top = ""
    for name, aud, nights, base, op in plays:
        top += (f'<details class="top"><summary><span class="q"><b>{name}</b><small>{aud} · {nights}</small></span><span class="cnt">22 people</span><span class="pm">{ico("plus")}</span></summary>'
                f'<div class="ans">{_play_groups(base, op)}<div class="acc nested"><details><summary><span class="q">Play page &amp; tickets</span><span class="cnt">2 links</span><span class="pm">{ico("plus")}</span></summary><div class="ans"><p class="more-links">{btn("Play page", "performance-detail.html", "timber", "ar")}{btn("Buy tickets", "tickets.html", "", "ticket")}</p></div></details></div></div></details>')
    top += (f'<details class="top"><summary><span class="q"><b>Producers & event planners</b><small>Company-wide, not tied to one play</small></span><span class="cnt">6 people</span><span class="pm">{ico("plus")}</span></summary>'
            f'<div class="ans"><div class="acc nested">{_group("Producers", 3, "Producer", 800)}{_group("Event planners", 3, "Event planner", 830)}</div></div></details>')
    body = f'''
{page_title("Cast & Crew", "About", "stage", "dusk", 410)}
<section class="band birch"><div class="wrap cast-acc">
  <div class="cast-tools"><p>Choose a play to see its cast, creatives and crew. Names are pending announcement.</p><div class="btns"><button type="button" class="chip" data-acc-all="open">Expand all</button><button type="button" class="chip" data-acc-all="close">Collapse all</button></div></div>
  <div class="acc top-acc">{top}</div>
</div></section>
<dialog class="bio" id="bio" aria-label="Profile"><button class="x" type="button" aria-label="Close">{ico("x")}</button>
  <div class="bio-in"><div class="art" data-art="portrait" data-pal="dusk" data-seed="1"></div>
  <div class="tx">{gk(1, "lg")}{gk(1, "sm")}{gk(6)}<a class="btn sm timber" href="#">{ico("mail")}<span>Email</span></a></div></div></dialog>
'''
    page("cast.html", "Cast & Crew", body, "SGS cast and crew organised by play in expandable sections, like the FAQs.")


def cast_dir():
    if VARIANT == "B": return cast_dir_b()
    roles = [("Producers", 3), ("Event planners", 3), ("Directors", 2), ("Designers", 4), ("Actors", 12), ("Storytellers", 4), ("Crew", 8)]
    chips = '<button type="button" class="chip on" data-role="all">All</button>' + "".join(f'<button type="button" class="chip" data-role="{r.lower().replace(" ", "-")}">{r}</button>' for r, _ in roles)
    cards, seed = [], 400
    for r, n in roles:
        for k in range(n):
            seed += 1
            play = "" if r in ("Producers", "Event planners", "Crew") else (" play1" if k % 2 == 0 else " play2")
            cards.append(f'<li class="cc" data-kind="person" data-role="{r.lower().replace(" ", "-")}" data-play="{"both" if not play else play.strip()}"><button class="person fade" type="button" data-seed="{seed}" aria-haspopup="dialog" aria-label="Open profile">{art("portrait", "dusk", seed)}<span class="role">{r[:-1] if r.endswith("s") else r}</span>{gk(1)}<span class="pend">Pending</span><span class="more">{ico("plus")}View profile</span></button></li>')
    for pl in ("1", "2"):
        for k in range(8):
            seed += 1
            cards.append(f'<li class="cc" data-kind="character" data-role="characters" data-play="play{pl}" hidden><button class="person fade" type="button" data-seed="{seed}" aria-haspopup="dialog" aria-label="Open character">{art("portrait", "golden", seed)}<span class="role">Character · Play {"One" if pl == "1" else "Two"}</span>{gk(1)}<span class="pend">Pending</span><span class="more">{ico("plus")}View character</span></button></li>')
    body = f'''
{page_title("Cast & Crew", "About", "stage", "dusk", 410)}
<section class="band birch"><div class="wrap cast-dir" id="castdir">
  <div class="cast-bar">
    <div class="seg" role="tablist" aria-label="View"><button type="button" class="on" data-view="person" role="tab" aria-selected="true">People</button><button type="button" data-view="character" role="tab" aria-selected="false">Characters</button></div>
    <label class="srch"><span class="sr">Search</span><input type="search" placeholder="Search name or role" aria-label="Search cast and crew"></label>
    <label class="sel"><span class="sr">Play</span><select aria-label="Filter by play"><option value="all">Both plays</option><option value="play1">Play One</option><option value="play2">Play Two</option></select></label>
  </div>
  <div class="chips" role="group" aria-label="Role">{chips}</div>
  <p class="cast-count" aria-live="polite"></p>
  <ul class="grid g4 cast-grid">{"".join(cards)}</ul>
  <p class="cast-empty" hidden>No one matches yet. Names are pending announcement.</p>
</div></section>
<dialog class="bio" id="bio" aria-label="Profile"><button class="x" type="button" aria-label="Close">{ico("x")}</button>
  <div class="bio-in"><div class="art" data-art="portrait" data-pal="dusk" data-seed="1"></div>
  <div class="tx">{gk(1, "lg")}{gk(1, "sm")}{gk(6)}<a class="btn sm timber" href="#">{ico("mail")}<span>Email</span></a></div></div></dialog>
'''
    page("cast.html", "Cast & Crew", body, "SGS cast and crew directory: e-commerce style cards for producers, event planners, directors, designers, actors, storytellers, crew and characters, filterable and searchable, all pending.")


def performance_detail():
    groups = [("Directors", 2), ("Designers", 4), ("Cast", 12), ("Storytellers", 4), ("Crew", 8)]
    tabs = "".join(f'<button role="tab" id="t-g{i}" data-hash="{g.lower()}" aria-controls="p-g{i}" aria-selected="{str(i == 0).lower()}" tabindex="{0 if i == 0 else -1}">{g}</button>' for i, (g, _) in enumerate(groups))
    pans = "".join(f'<div role="tabpanel" id="p-g{i}" aria-labelledby="t-g{i}"{"" if i == 0 else " hidden"}><div class="grid g4">' + "".join(
        f'<button class="person fade" type="button" aria-haspopup="dialog" aria-label="Open bio">{art("portrait", "dusk", 700 + i * 20 + k)}{gk(2)}<span class="more">{ico("plus")}Bio</span></button>' for k in range(n)) + "</div></div>" for i, (g, n) in enumerate(groups))
    team_block = f'<div class="tabs" role="tablist" aria-label="Team">{tabs}</div>{pans}'
    if VARIANT == "B":
        team_block = _play_groups(720)
    body = f'''
<section class="split-hero forest"><div class="copy">{crumbs("Explore", "Performances", "Play")}<h1>Play title</h1>
  <div class="btns"><span class="pill">{ico("mask")}<span>Adult</span></span><span class="pill">{ico("clock")}<span>Runtime</span></span><span class="pill">{ico("cal")}<span>Dates</span></span></div>{gk(3)}
  <div class="btns">{TICKETS()}{btn("Day Guides", "schedule.html#day-guides", "ghost", "map")}</div></div>{art("poster", "dusk", 690)}</section>
<section class="band birch"><div class="wrap split top">
  <div>{h2("Synopsis")}{gk(6)}</div>
  <aside class="feat"><span class="ic">{ico("shield")}</span><h3 style="margin:0">Audience advisory</h3>{gk(3)}</aside>
</div></section>
<section class="band birch2" id="team"><div class="wrap">
  <div class="head">{h2("Cast & creative team")}</div>
  {team_block}
</div></section>
<section class="band birch"><div class="wrap">{h2("Dates & times")}<div class="grid g3">{"".join(f'<div class="feat fade"><span class="ic">{ico("cal")}</span><b>{d}</b>{gk(1, "sm")}{TICKETS("sm")}</div>' for d in DAYS)}</div></div></section>
{cta_band("stage", "dusk", 691, btn("All performances", "performances.html", "", "al"))}
<dialog class="bio" id="bio" aria-label="Bio"><button class="x" type="button" aria-label="Close">{ico("x")}</button>
  <div class="bio-in"><div class="art"></div><div class="tx">{gk(1, "lg")}{gk(1, "sm")}{gk(6)}</div></div></dialog>
'''
    page("performance-detail.html", "Play", body, "SGS performance detail sub-page: play hero with audience tag, synopsis, advisory, tabbed cast and creative team bios, dates and tickets.")

MORE = MORE + (performance_detail,)

# ------------------------------------------------------------ 12/11/26 call: real holding copy
NIGHTS = [("Mon", "July 12", "Story A", "Family"), ("Tue", "July 13", "Story B", "Adult"), ("Wed", "July 14", "Story C", "Family"),
          ("Thu", "July 15", "Story D", "Adult"), ("Fri", "July 16", "Story E", "Family"), ("Sat", "July 17", "Story F", "Adult"),
          ("Sun", "July 18", "Story A", "Family")]
PLAYNAME = {"Adult": "Play Two", "Family": "Play One"}
AUD = {"Adult": "Adult audience · mature content", "Family": "General audience · family friendly"}
DAYS = [f"{d} {dt}" for d, dt, _, _ in NIGHTS]
RUNSHEET = [("5:00 / 5:30 pm", "Doors open · Foodie Village opens"), ("7:30 pm", "Opening act · VIP storyteller"), ("8:00 pm", "Headline show"), ("10:30 pm", "Show ends")]
ADDRESS = "East Goshen Park Amphitheatre, East Goshen Township Park, 1661 Paoli Pike, West Chester, PA 19380"
LINKS = [("Township map", "map"), ("East Goshen Parks & Rec", "ext"), ("East Goshen Township", "ext"), ("Friends of East Goshen", "ext")]

def guide_sheet(day=DAYS[0]):
    n = NIGHTS[DAYS.index(day)]
    tl = "".join(f'<li><time>{t}</time><span>{escape(s)}</span></li>' for t, s in RUNSHEET)
    return f'''<article class="sheet" aria-label="Day Guide preview">
  <header class="sheet-h"><span class="mk"></span><div><b>Day Guide</b><span>{n[0]}, {n[1]}, 2027 · {n[2]} / {PLAYNAME[n[3]]}</span></div><span class="pg-tag">Printable · A4 / Letter</span></header>
  <div class="sheet-map">{site_map(True)}</div>
  <div class="sheet-b"><div><h3>Map key</h3>{legend()}</div><div><h3>Schedule of events</h3><ol class="sheet-tl">{tl}</ol></div></div>
  <footer class="sheet-f"><span class="qr" aria-hidden="true"></span><div><small>{escape(ADDRESS)}</small></div></footer>
</article>'''

def day_guides(title="Day Guides", intro=True):
    cards = "".join(f'''<article class="dg fade"><div class="dg-map">{site_map()}</div><div class="dg-bd"><span class="pill">{ico("cal")}<span>{d} {dt}</span></span><small>{st} · {PLAYNAME[a]} · {a}</small>
  <div class="btns">{btn("Download PDF", "#", "sm", "dl", ext=True)}{btn("Save to phone", "#", "sm timber", "phone", ext=True)}<button class="btn sm timber" type="button" onclick="window.print()">{ico("doc")}<span>Print</span></button></div></div></article>''' for d, dt, st, a in NIGHTS)
    return f'''<section class="band birch2" id="day-guides"><div class="wrap">
  <div class="head">{h2(title)}<span class="pill">{ico("map")}<span>Map + schedule of events, one per night</span></span></div>
  <div class="grid g4">{cards}</div>
  <details class="sheet-wrap"><summary class="btn timber">{ico("doc")}<span>Preview a Day Guide</span></summary>{guide_sheet()}</details>
</div></section>'''

def season_facts():
    return f'''<div class="grid g4">{"".join(f'<div class="stat fade"><span class="ic">{ico(i)}</span><b class="n" style="font-size:22px">{escape(a)}</b><small>{escape(b)}</small></div>' for i, a, b in [
        ("cal", "July 12–18, 2027", "Rain dates July 19–25"), ("clock", "Doors 5:00 / 5:30 pm", "Foodie Village opens"), ("mask", "Opening acts 7:30 pm", "VIP storyteller"), ("mask", "Headline show 8–10:30 pm", "Play One or Play Two")])}</div>'''

def schedule():
    tabs = "".join(f'<button role="tab" id="t-d{i}" data-hash="day-{i+1}" aria-controls="p-d{i}" aria-selected="{str(i == 0).lower()}" tabindex="{0 if i == 0 else -1}"><b>{d}</b> {dt}</button>' for i, (d, dt, _, _) in enumerate(NIGHTS))
    def day(i):
        d, dt, st, a = NIGHTS[i]
        rows = "".join(f'<li class="tl-row fade"><time>{t}</time><span class="dot"></span><div class="tl-bd"><b>{escape(s if "Opening" not in s else "Opening act · " + st)}</b>{"<small>" + PLAYNAME[a] + " · " + AUD[a] + "</small>" if "Headline" in s else ""}</div></li>' for t, s in RUNSHEET)
        return f'''<div role="tabpanel" id="p-d{i}" aria-labelledby="t-d{i}"{"" if i == 0 else " hidden"}><div class="split top">
  <ol class="timeline">{rows}</ol>
  <aside class="prog"><div class="dg-map">{site_map()}</div><div class="bd">{h2("Day Guide")}<small>{d}, {dt} 2027 · map + schedule of events</small><div class="btns">{btn("Download PDF", "#", "", "dl", ext=True)}{btn("Save to phone", "#", "timber", "phone", ext=True)}</div></div></aside>
</div></div>'''
    strip = "".join(f'<a class="cday" href="#day-{k+1}"><span>{d}</span><b>{dt.split()[1]}</b><small>{st} / {PLAYNAME[a]}</small><small>{a}</small></a>' for k, (d, dt, st, a) in enumerate(NIGHTS))
    body = f'''
{page_title("Schedule / Calendar", "Plan", "stage", "dusk", 390)}
<section class="band birch"><div class="wrap">
  <div class="head">{h2("July 12–18, 2027")}<span class="pill">{ico("sun")}<span>Rain dates July 19–25, 2027</span></span></div>
  {season_facts()}
  <div class="cal-strip fade" style="margin-top:30px">{strip}</div>
  <p><small>7 nights in a row: 4 general audience (family friendly) and 3 adult (mature content). Each night opens with a VIP storyteller. All dates TBD.</small></p>
</div></section>
<section class="band birch2" id="days"><div class="wrap">
  <div class="tabs" role="tablist" aria-label="Nights">{tabs}</div>
  {"".join(day(i) for i in range(7))}
</div></section>
{day_guides()}
{cta_band("stage", "dusk", 391, TICKETS() + btn("Getting There", "getting-there.html", "timber", "pin"))}
'''
    page("schedule.html", "Schedule / Calendar", body, "SGS schedule: July 12-18 2027, seven nights with storyteller and play per night, run sheet and printable Day Guides.")

def getting_there():
    body = f'''
<section class="split-hero forest"><div class="copy">{crumbs("Plan", "Getting There & Location")}<h1>Getting There &amp; Location</h1><p>{escape(ADDRESS)}</p>
  <div class="btns">{btn("Township map", "#", "", "map", ext=True)}{btn("Directions", "#", "ghost", "ar", ext=True)}</div></div>
  <div class="map">{art("map", "day", 410)}<span class="pinmk">{ico("pin")}</span></div></section>
<nav class="subnav wood-d" aria-label="On this page"><div class="wrap"><a href="#address">{ico("pin")}Address</a><a href="#parking">{ico("car")}Parking</a><a href="#access">{ico("access")}Accessibility</a><a href="#site-map">{ico("map")}Site map</a></div></nav>
<section class="band birch" id="address"><div class="wrap split">
  <div>{h2("East Goshen Park Amphitheatre")}<div class="info"><span class="ic">{ico("pin")}</span><span>1661 Paoli Pike<br>West Chester, PA 19380</span></div>
    <div class="btns" style="margin-top:20px">{"".join(btn(l, "#", "sm timber", i, ext=True) for l, i in LINKS)}</div></div>
  <div class="grid g2">{"".join(f'<div class="stat fade"><span class="ic">{ico(i)}</span><b class="n" style="font-size:20px">{escape(a)}</b></div>' for i, a in [("clock", "Doors 5:00 / 5:30 pm"), ("food", "Foodie Village"), ("car", "Parking on site"), ("access", "ADA shuttle")])}</div>
</div></section>
<section class="band birch2" id="parking"><div class="wrap split rev">
  <div class="framed wide fade">{art("map", "day", 411)}</div>
  <div>{h2("Parking")}{acc_items(["Main lot", "Overflow", "Valet", "Rideshare drop-off & pick-up"])}</div>
</div></section>
<section class="band wood-d" id="access"><div class="wrap">
  <div class="head">{h2("Accessibility")}</div>
  <div class="grid g4">{"".join(f'<div class="feat fade"><span class="ic">{ico(i)}</span><b>{t}</b></div>' for i, t in [("access", "ADA shuttle"), ("car", "Accessible drop-off"), ("seat", "Accessible seating"), ("users", "Cooling tent")])}</div>
  <div class="btns" style="margin-top:30px">{btn("Accessibility questions", "contact.html", "", "mail")}</div>
</div></section>
<section class="band birch" id="site-map"><div class="wrap split top">
  <div class="sm-big">{site_map(True)}</div><div>{h2("Site map")}{legend()}</div>
</div></section>
{day_guides()}
'''
    page("getting-there.html", "Getting There & Location", body, "SGS getting there: East Goshen Park Amphitheatre address and links, parking, accessibility, site map and per-night Day Guides.")

PRICES = [("VIP Cabana", "seats 4–6", "$446.00", "$667.09"), ("East Goshen Resident Lottery", "50 free tickets per night; any left, first come, first served", "Free", "Free"),
          ("Student", "21 and under", "$11.77", "$13.98"), ("Senior", "65 and older", "$11.77", "$13.98"), ("Military", "", "$11.77", "$13.98"), ("Adult", "", "$15.64", "$20.60")]

def tickets():
    rows = "".join(f'<tr><th scope="row">{t}{f" <small>({n})</small>" if n else ""}</th><td>{wd}</td><td>{we}</td></tr>' for t, n, wd, we in PRICES)
    body = f'''
<section class="hero short">{art("stage", "dusk", 420)}<div class="wrap">{crumbs("Plan", "Seating / Tickets")}<h1>Seating / Tickets</h1></div></section>
<section class="band birch"><div class="wrap split">
  <div class="seatmap fade" role="img" aria-label="Seating chart">
    <div class="stage-bar">Stage</div>
    {"".join(f'<div class="zone z{k}"><span>{n}</span></div>' for k, n in enumerate(["VIP Cabanas", "Lawn · bring a blanket or chair", "Lawn"]))}
  </div>
  <div><p class="lead">Because the arts should be accessible to everyone, Sycamore Grove Stage has worked with our partners to ensure ticket pricing remains affordable with opportunities for residents to participate in a free ticket lottery. . . .</p>{h2("Pricing tiers")}<table class="tbl"><thead><tr><th>Ticket</th><th>Weekday</th><th>Weekend</th></tr></thead><tbody>{rows}</tbody></table>
  <p><small>This is not final, these are placeholder calculations.</small></p></div>
</div></section>
<section class="band birch2"><div class="wrap">
  <div class="grid g3">
    <div class="feat fade"><span class="ic">{ico("ticket")}</span><b>50 free tickets per night</b><small>Each day allows up to 50 free tickets: first come, first served.</small></div>
    <div class="feat fade"><span class="ic">{ico("sun")}</span><b>In the event of weather cancellations</b><small>1) No refund if the ticket can be applied to another future performance the same week. 2) 50% refund if unable to fulfill.</small></div>
    <div class="feat fade"><span class="ic">{ico("cal")}</span><b>Exchanges</b><small>Exchanges pending availability, with upgrade charges for higher demand performance evenings.</small></div>
  </div>
</div></section>
<section class="band birch" id="buy"><div class="wrap">
  <div class="head">{h2("Buy Tickets")}<span class="pill">{ico("shield")}<span>Ticket platform — vendor TBD</span></span></div>
  <div class="embed fade"><div class="embed-bar"><i></i><i></i><i></i></div><div class="embed-in">{ico("ticket")}<div class="btns" style="justify-content:center">{btn("Resident code", "checkout.html", "timber", "users")}{btn("Continue to checkout", "checkout.html", "", "ar")}</div></div></div>
</div></section>
<section class="band birch2"><div class="wrap">{h2("Ticket FAQs")}{acc_items(["Free resident tickets", "Rain & weather", "Exchanges & upgrades", "Cabanas"])}<div class="btns" style="margin-top:24px">{btn("All FAQs", "faqs.html", "timber", "ar")}</div></div></section>
'''
    page("tickets.html", "Seating / Tickets", body, "SGS tickets: cabanas and lawn seating, weekday and weekend prices, 50 free resident tickets nightly, weather and exchange policy, checkout.")

def vote():
    cards = "".join(f'''<label class="vote"><input type="radio" name="prod" value="{k}" aria-label="Production {k.upper()}">
  <div class="card"><span class="tick">{ico("check")}</span>{art("poster", "dusk", 90 + n, "", "aspect-ratio:3/4")}<div class="bd"><b>Production {k.upper()}</b><div class="bar"><b></b></div></div></div></label>''' for n, k in enumerate("abcd"))
    body = f'''
{page_title("Vote", "Explore", "poster", "dusk", 95)}
<section class="band birch" id="vote"><div class="wrap">
  <div class="head">{h2("What should we stage next?")}<span class="pill">{ico("vote")}<span>One vote per person</span></span></div>
  <form class="voteform" aria-label="Vote for a production"><fieldset style="border:0;margin:0;padding:0"><legend class="sr">Productions</legend><div class="grid g4">{cards}</div></fieldset>
  <div class="row2" style="max-width:640px;margin-top:26px">{fld("Email", "email", True, auto="email")}{fld("ZIP code", auto="postal-code")}</div>
  <label class="chk"><input type="checkbox"><span>East Goshen resident</span></label>
  <div class="btns" style="margin-top:24px"><button class="btn" type="submit" disabled>{ico("vote")}<span>Cast vote</span></button>
    <span class="thanks pill" hidden role="status" style="font-size:16px;padding:12px 18px">{ico("check")}<span>Vote counted</span></span></div></form>
</div></section>
{cta_band("stage", "dusk", 96, btn("Get Involved", "get-involved.html", "", "ar") + btn("Newsletter", "contact.html#newsletter", "timber", "mail"))}
'''
    page("vote.html", "Vote", body, "SGS voting page: pick the next production, email and residency, live results bars.")

MORE = tuple({"schedule": schedule, "getting_there": getting_there, "tickets": tickets}.get(f.__name__, f) for f in MORE) + (vote,)

# ------------------------------------------------------------ on-site checkout (no outside links)
TIX = [("adult", "Adult", "", 15.64, 20.60), ("student", "Student", "21 and under", 11.77, 13.98), ("senior", "Senior", "65 and older", 11.77, 13.98), ("military", "Military", "", 11.77, 13.98)]

def checkout():
    steps = ["Night", "Seating", "Tickets", "Details", "Payment", "Done"]
    stepper = '<ol class="co-steps">' + "".join(f'<li data-s="{i}"{" class=\"cur\"" if i == 0 else ""}><b>{i + 1}</b><span>{s}</span></li>' for i, s in enumerate(steps)) + "</ol>"
    nights = "".join(f'''<label class="co-night{" sold" if i == 5 else ""}"><input type="radio" name="night" value="{i}" data-we="{1 if d in ("Fri", "Sat", "Sun") else 0}" data-lbl="{d} {dt}" data-aud="{a}"{" disabled" if i == 5 else ""}>
  <span class="cn-d">{d}</span><b>{dt.split()[1]}</b><small>{PLAYNAME[a]} · {a}</small><small>{"Sold out" if i == 5 else ("Weekend" if d in ("Fri", "Sat", "Sun") else "Weekday")}</small></label>''' for i, (d, dt, st, a) in enumerate(NIGHTS))
    cabanas = "".join(f'<button type="button" class="cab{" taken" if k in (2, 7) else ""}" data-cab="C{k + 1}"{" disabled" if k in (2, 7) else ""} aria-pressed="false" aria-label="Cabana C{k + 1}">C{k + 1}</button>' for k in range(10))
    tix = "".join(f'''<div class="co-tix" data-wd="{wd}" data-we="{we}"><div><b>{t}</b>{f"<small>{n}</small>" if n else ""}<small class="pr">${wd:.2f}</small></div>
  <div class="qty"><button type="button" data-d="-1" aria-label="Fewer {t} tickets">−</button><output data-k="{k}">0</output><button type="button" data-d="1" aria-label="More {t} tickets">+</button></div></div>''' for k, t, n, wd, we in TIX)
    body = f'''
<section class="page-title birch2"><div class="wrap">{crumbs("Buy Tickets")}<h1>Buy Tickets</h1><p>July 12–18, 2027 · East Goshen Park Amphitheatre</p><div class="btns">{btn("See the checkout flow map", "checkout-flow.html", "ghost", "ar")}</div></div></section>
<section class="band birch co"><div class="wrap">
  {stepper}
  <div class="co-grid">
  <form class="co-main" id="co" novalidate>
    <fieldset class="co-p" data-p="0"><legend>{h2("Choose a night")}</legend><div class="co-nights">{nights}</div>
      <div class="co-res" id="co-res"><div class="co-res-h"><b>East Goshen resident?</b><small>Enter your resident code for the resident rate</small></div>
        <div class="co-res-f"><input class="inp" id="co-code" placeholder="EG-XXXX-XXXX" autocomplete="off" aria-label="Resident code" maxlength="14"><button type="button" class="btn timber sm" id="co-apply">Apply code</button></div>
        <p class="co-res-m" id="co-res-m" role="status"></p>
        <details class="co-res-r"><summary>Don’t have a code? Request one</summary>
          <div class="row2">{fld("Full name", req=False, auto="name")}{fld("Email", "email", False, auto="email")}</div>
          <div class="row2">{fld("Street address in East Goshen", auto="street-address")}{fld("ZIP code", auto="postal-code")}</div>
          <p><small>One code per household, checked against the Township’s address list. Your code is emailed within 2 business days. Demo code: <b>EG-2027-DEMO</b></small></p>
          <button type="button" class="btn ghost sm" id="co-req">Send my request</button><p class="co-res-m" id="co-req-m" role="status"></p></details></div></fieldset>
    <fieldset class="co-p" data-p="1" hidden><legend>{h2("Where would you like to sit?")}</legend>
      <div class="co-modes" role="radiogroup" aria-label="Seating type">
        <label class="co-mode on"><input type="radio" name="mode" value="lawn" checked><span><b>Lawn · general admission</b><small>Bring a blanket or low chair. Pick your ticket types next.</small><i>From $11.77</i></span></label>
        <label class="co-mode"><input type="radio" name="mode" value="cab"><span><b>VIP Cabana <em>optional upgrade</em></b><small>A private pod for 4–6 guests near the stage.</small><i>$446.00 weekday · $667.09 weekend</i></span></label></div>
      <div class="co-seat" id="co-seat" hidden><div class="co-map" role="group" aria-label="Cabana map"><div class="stage-bar">Stage</div><div class="cabs">{cabanas}</div></div>
      <div class="legend"><span><i class="sw0"></i>Available</span><span><i class="sw1"></i>Selected</span><span><i class="sw2"></i>Taken</span></div>
      <p><small>Pick the cabana(s) you want. Changed your mind? Switch back to Lawn above.</small></p></div></fieldset>
    <fieldset class="co-p" data-p="2" hidden><legend>{h2("Tickets")}</legend><div class="co-tixl">{tix}</div><p class="co-rnote" id="co-rnote" hidden></p><p class="co-err" hidden role="alert">Add at least one ticket or a cabana.</p></fieldset>
    <fieldset class="co-p" data-p="3" hidden><legend>{h2("Your details")}</legend>
      <div class="row2">{fld("First name", req=True, auto="given-name")}{fld("Last name", req=True, auto="family-name")}</div>
      <div class="row2">{fld("Email", "email", True, auto="email")}{fld("Phone", "tel", auto="tel")}</div>
      {fld("ZIP code", req=True, auto="postal-code")}
      <label class="chk"><input type="checkbox"><span>Send me the newsletter</span></label></fieldset>
    <fieldset class="co-p" data-p="4" hidden><legend>{h2("Payment")}</legend><p class="co-free" id="co-free" hidden><b>No payment due.</b> Your resident rate covers this order.</p><div id="co-payfields">
      <div class="co-pay"><button type="button" class="btn timber wallet">Apple Pay</button><button type="button" class="btn timber wallet">Google Pay</button></div>
      <p class="co-or"><span>or pay by card</span></p>
      {fld("Name on card", req=True, auto="cc-name")}{fld("Card number", req=True, auto="cc-number")}
      <div class="row2">{fld("Expiry (MM/YY)", req=True, auto="cc-exp")}{fld("Security code", req=True, auto="cc-csc")}</div>
      <label class="chk"><input type="checkbox" required><span>I accept the weather policy: no refund if my ticket can move to another night that week; 50% refund otherwise.</span></label>
      <p><small>{ico("shield")} Secure payment processed inside this page by the ticketing platform (TBD). No redirect.</small></p></div></fieldset>
    <div class="co-p co-done" data-p="5" hidden><span class="co-ok">{ico("check")}</span>{h2("You’re going!")}<p>Order <b id="co-no">SGS-27-0000</b> · tickets sent to your email.</p>
      <div class="co-qr" aria-label="Ticket QR code"></div>
      <div class="btns">{btn("Add to Apple Wallet", "#", "timber", "phone")}{btn("Add to Google Wallet", "#", "timber", "phone")}{btn("Day Guide PDF", "#", "", "dl")}</div></div>
    <div class="co-nav"><button type="button" class="btn ghost" id="co-back" hidden>Back</button><button type="button" class="btn" id="co-next">Continue</button></div>
  </form>
  <aside class="co-sum" aria-live="polite"><h3>Order summary</h3><p class="co-hold">Seats held for <b id="co-timer">10:00</b></p>
    <dl id="co-lines"><div><dt>Night</dt><dd>—</dd></div></dl>
    <div class="co-tot"><span>Fees</span><b id="co-fee">$0.00</b></div><div class="co-tot big"><span>Total</span><b id="co-total">$0.00</b></div>
    <p><small>Exchanges pending availability; upgrade charges may apply. Placeholder prices.</small></p></aside>
  </div>
</div></section>
'''
    page("checkout.html", "Buy Tickets", body, "SGS on-site checkout: choose a night, VIP cabana or lawn seats, ticket types, details, payment and confirmation with mobile tickets. No outside links.")


# ------------------------------------------------------------ checkout flow map (review page for clients)
def checkout_flow():
    bar = lambda w="100%", h=8, c="": f'<i class="fb {c}" style="width:{w};height:{h}px"></i>'
    def wire(k):
        if k == 0: return '<div class="fw"><div class="fw-r">' + "".join(f'<b class="fw-sq{" dim" if i == 5 else (" on" if i == 1 else "")}"></b>' for i in range(7)) + '</div>' + bar("70%") + '<span class="fw-chk"></span></div>'
        if k == 1: return '<div class="fw"><div class="fw-stage">Stage</div><div class="fw-g">' + "".join(f'<b class="fw-sq s{" dim" if i in (2, 7) else (" on" if i == 4 else "")}"></b>' for i in range(10)) + '</div><div class="fw-lawn">Lawn</div></div>'
        if k == 2: return '<div class="fw">' + "".join(f'<div class="fw-row">{bar("46%")}<span class="fw-q"><u>−</u><em>{n}</em><u>+</u></span></div>' for n in (2, 1, 0, 0)) + '</div>'
        if k == 3: return '<div class="fw"><div class="fw-2">' + bar("100%", 20) + bar("100%", 20) + '</div><div class="fw-2">' + bar("100%", 20) + bar("100%", 20) + '</div>' + bar("48%", 20) + '</div>'
        if k == 4: return '<div class="fw"><div class="fw-2"><b class="fw-btn"></b><b class="fw-btn"></b></div>' + bar("100%", 20) + bar("100%", 20) + '<div class="fw-2">' + bar("100%", 20) + bar("100%", 20) + '</div><b class="fw-btn pay"></b></div>'
        return '<div class="fw fw-ok"><span class="fw-c"></span><div class="fw-qr"></div><div class="fw-2"><b class="fw-btn"></b><b class="fw-btn"></b></div></div>'
    steps = [
        ("Night", "Pick one of the 7 nights (Mon–Sun). The play, audience tag and weekday or weekend price show on each tile.",
         ["Sold-out nights are disabled, not hidden", "Resident? Enter your unique code for the resident rate (up to 4 free lawn tickets per code, 50 per night)", "Rain dates are not sold here"], "Choose a night"),
        ("Seating", "Lawn is selected by default. A VIP cabana is an optional upgrade: choosing it reveals the map, and switching back to Lawn clears it.",
         ["Nobody is steered to the cabana: both options show their price up front", "Cabana seats 4–6 · $446 weekday, $667.09 weekend (placeholder)", "Taken cabanas are greyed out · seats are held 10 minutes once chosen"], "Choose seats"),
        ("Tickets", "Set how many Adult, Student, Senior and Military tickets. A cabana can be bought with zero lawn tickets. Total updates live.",
         ["Student: 21 and under · Senior: 65+", "A valid resident code takes the lawn price to $0.00 for up to 4 tickets and shows the discount line", "Cannot continue with nothing selected"], "Lawn tickets"),
        ("Details", "Name, email, phone and ZIP. Email is where the tickets go.",
         ["Guest checkout only, no account", "Optional newsletter tick-box", "Errors appear under the field and move focus"], "Your details"),
        ("Payment", "Apple Pay, Google Pay or card, all inside this page. A fully free resident order skips card entry.",
         ["Weather policy must be accepted before paying", "Button reads Pay + the total", "Fees are shown before this step, not after"], "Payment"),
        ("Done", "Order number, ticket QR code, wallet buttons and the Day Guide PDF for the chosen night.",
         ["Tickets are also emailed", "Add to Apple Wallet and Google Wallet", "Links to exchange and to the Day Guide"], "You’re going"),
    ]
    cards = "".join(f'''<article class="fm-step"><header><span class="fm-n">{i + 1}</span><h3>{t}</h3></header>{wire(i)}<p>{d}</p>
  <ul>{"".join(f"<li>{n}</li>" for n in notes)}</ul></article>''' for i, (t, d, notes, _) in enumerate(steps))
    entries = ["Header · Buy Tickets (every page)", "Homepage · Tickets beat", "Homepage · Plays carousel (per night)", "Seating / Tickets page", "Performance detail · Buy Tickets", "Day Guide · Buy for this date", "Partners · sponsor ticket link"]
    ent = "".join(f'<li>{e}</li>' for e in entries)
    branches = [
        ("East Goshen resident code", "The resident rate", ["Each household gets one unique, single-use code, emailed after the Township checks the address", "Entered on step 1 and checked straight away: valid, already used, or not on the list", "Valid code: up to 4 free lawn tickets, 50 per night, discount shown as its own line", "No code? Request one from the same step, no account needed", "Free orders skip card entry and say No payment due"]),
        ("Night sold out", "Nothing left to buy", ["Tile is disabled with Sold out", "Offer the waitlist: email only", "Suggest the next available night"]),
        ("Seat hold expired", "10-minute timer runs out", ["Banner explains what happened", "Cabana goes back on the map", "Choices are kept, one tap to re-hold"]),
        ("Payment declined", "Card or wallet failed", ["Stay on Payment with a clear message", "Nothing is charged, hold keeps running", "Try another card or wallet"]),
        ("Weather and exchanges", "Rain, or a change of plans", ["Link from the confirmation email", "Move to another night that week, pending availability", "Upgrade charge shown before confirming", "Otherwise 50% refund per policy"]),
        ("Accessibility and help", "Always available", ["Accessible seating is requested in Details", "Phone and email help in the summary column", "Keyboard-only and screen-reader friendly"]),
    ]
    br = "".join(f'''<article class="fm-br"><h3>{t}</h3><small>{sub}</small><ul>{"".join(f"<li>{n}</li>" for n in notes)}</ul></article>''' for t, sub, notes in branches)
    after = ["Confirmation page (step 6)", "Email within a minute: tickets, QR, order number", "Reminder 24 hours before the night", "Day-of: Day Guide PDF, parking, gates open", "After: thank you plus newsletter and the vote"]
    af = "".join(f'<li>{a}</li>' for a in after)
    body = f'''
<section class="page-title birch2"><div class="wrap">{crumbs("Checkout flow")}<h1>Checkout flow</h1><p>Every screen and state of buying tickets, all inside the site. Nothing sends people to an outside vendor.</p>
  <div class="btns">{btn("Try the live checkout", "checkout.html", "", "ticket")}{btn("See Seating / Tickets", "tickets.html", "ghost", "ar")}</div></div></section>
<section class="band birch"><div class="wrap">{h2("Ways in")}
  <ul class="fm-in">{ent}</ul><p class="fm-arrow" aria-hidden="true">↓ all of them land on step 1 of the same checkout</p></div></section>
<section class="band birch2"><div class="wrap">{h2("The path to a ticket")}<p class="fm-lead">Six steps with an order summary on the right the whole way: night, seats, price and total update as you go, plus a 10-minute seat timer.</p>
  <div class="fm-steps">{cards}</div></div></section>
<section class="band birch"><div class="wrap">{h2("Other paths and edge cases")}<div class="fm-brs">{br}</div></div></section>
<section class="band birch2"><div class="wrap">{h2("After you buy")}<ol class="fm-after">{af}</ol>
  <div class="fm-dec"><h3>Open decisions</h3><ul><li>Ticketing platform to power the embedded checkout: not chosen yet (Leap recommended)</li><li>Whether Seating / Tickets stays locked in February while Buy Tickets works</li><li>Fee model: shown inside the price, or added on top</li><li>How East Goshen residency is checked for the free tickets</li><li>Prices on these pages are placeholders</li></ul></div></div></section>
'''
    page("checkout-flow.html", "Checkout flow", body, "SGS checkout flow map: entry points, the six-step on-site purchase path, other paths and edge cases, and what happens after purchase.")

def vision():
    vals = [("users", "Free & affordable", "A blend of free and affordable tickets so the whole community can come."),
            ("mask", "Local talent", "Local talent on stage and behind the scenes."),
            ("star" if "star" in _I else "sun", "Stories that last", "Classical plays and storytelling that have stood the test of time."),
            ("map", "Respect the land", "Treating East Goshen Park with respect and care."),
            ("hands", "Volunteer for all ages", "Cultural volunteer experiences for every age."),
            ("phone", "Digital-free zone", "An evening to put the phone away and be present.")]
    body = f'''
<section class="hero">{art("forest", "dusk", 130)}<div class="wrap">{crumbs("About", "Vision & Mission")}<h1>Vision &amp; Mission</h1></div></section>
<section class="band birch"><div class="wrap split"><div class="framed tall fade">{art("trail", "day", 131)}</div><div>{h2("Vision")}
  <p class="lead">A professional-quality outdoor theater in East Goshen Park: classical plays and storytelling under the trees, for residents of East Goshen, greater West Chester and the Main Line.</p>
  <p>An annual event that returns each summer and grows with the needs and dreams of East Goshen Township.</p></div></div></section>
<section class="band forest2"><div class="wrap"><div class="center fade"><p class="quote-xl">“Two productions, seven nights, one park.”</p></div></div></section>
<section class="band birch2"><div class="wrap split rev"><div class="framed tall fade">{art("stage", "dusk", 132)}</div><div>{h2("Mission")}
  <p class="lead">Provide free and affordable tickets so a wide range of the community can attend, featuring local talent on stage and behind the scenes, performing theatrical works that have stood the test of time.</p>
  <p>Contemporary and professional, with a bare black stage, rich lighting, atmospherics, costumes and props: the storytelling and the audience’s imagination do the rest.</p></div></div></section>
<section class="band birch"><div class="wrap"><div class="head">{h2("What we stand for")}</div><div class="grid g3">{"".join(f'<div class="feat fade"><span class="ic">{ico(i)}</span><b>{t}</b><small>{d}</small></div>' for i, t, d in vals)}</div></div></section>
{cta_band("dining", "dusk", 136, btn("Get Involved", "get-involved.html", "", "ar") + btn("Our Team", "team.html", "timber", "users"))}
'''
    page("vision-mission.html", "Vision & Mission", body, "SGS Vision and Mission: professional outdoor theater in East Goshen Park, free and affordable tickets, local talent, respect for the land, digital-free evenings.")

MORE = MORE + (checkout, checkout_flow, vision, cast_dir)

# ------------------------------------------------------------ ABOUT + EAST GOSHEN (deck content, 3D amphitheater)
def _feats(items, cols="g3"):
    return f'<div class="grid {cols}">' + "".join(f'<div class="feat fade"><span class="ic">{ico(i)}</span><b>{t}</b><small>{d}</small></div>' for i, t, d in items) + "</div>"

def about():
    prog = [("mask", "Two shows, one season", "Two productions rotate across the week: one family friendly, one for mature audiences."),
            ("star" if "star" in _I else "sun", "Classics, made current", "Plays that have stood the test of time, with the option to contemporize the setting."),
            ("users", "Storytellers each night", "A different storyteller opens each evening before the play.")]
    design = [("moon" if "moon" in _I else "sun", "A bare black stage", "An all-black set with interchangeable pieces lets the words and the audience's imagination lead."),
              ("sun", "Light & atmosphere", "The budget goes where it shows: lighting, low fog and textured light."),
              ("leaf", "Costumes & props", "Premium costumes and props carry the period and the place.")]
    how = [("users", "Bring a blanket", "Lawn seating on picnic blankets and low lawn chairs, with VIP cabanas beside the stage."),
           ("phone", "Digital-free evening", "Phones away: the show is the screen."),
           ("leaf", "Contemporary, not costume-party", "A professional, contemporary feel. Soft-pack water welcome; beer and wine by purchase only.")]
    body = f'''
<section class="hero">{art("forest", "dusk", 490)}<div class="wrap">{crumbs("About")}<h1>About</h1></div></section>
<section class="band birch"><div class="wrap split"><div>{h2("Theater in the park")}
  <p class="lead">A professional outdoor theater season in East Goshen Park: seven nights each July, two plays, a storyteller every evening.</p>
  {btn("East Goshen & the amphitheater", "east-goshen.html", "", "pin")}</div><div class="framed tall fade">{art("stage", "dusk", 491)}</div></div></section>
<section class="band birch2" id="programming"><div class="wrap"><div class="head">{h2("Programming")}</div>{_feats(prog)}</div></section>
<section class="band wood-d" id="design"><div class="wrap"><div class="head">{h2("Design")}</div>{_feats(design)}</div></section>
<section class="band birch" id="how-it-works"><div class="wrap"><div class="head">{h2("How an evening works")}</div>{_feats(how)}
  <div class="btns">{btn("Getting There", "getting-there.html", "timber", "pin")}{btn("FAQs", "faqs.html", "timber", "ar")}</div></div></section>
<section class="band birch2"><div class="wrap"><div class="grid g3">{"".join(f'<a class="card fade" href="{h}">{art("stage", "dusk", 493 + k)}<div class="bd"><h3>{t}</h3><span class="btn sm timber" aria-hidden="true"><span>Open</span></span></div></a>' for k, (t, h) in enumerate([("East Goshen", "east-goshen.html"), ("Vision & Mission", "vision-mission.html"), ("Our Team", "team.html")]))}</div></div></section>
{cta_band("forest", "dusk", 499, TICKETS() + btn("Contact Us", "contact.html", "timber", "mail"))}
'''
    page("about.html", "About", body, "About SGS: theater in East Goshen Park, programming (two rotating plays), design (bare black stage, light and atmosphere), how an evening works.")

GROUND_PLAN = '''<svg class="gplan" viewBox="0 0 600 420" role="img" aria-label="Ground plan of the amphitheater site">
<rect width="600" height="420" fill="#eef1e6"/>
<path d="M120 90 Q300 20 480 90 L520 330 Q300 400 80 330Z" fill="#cfe0b8" stroke="#8aa36b"/>
<g fill="#5f7f45">''' + "".join(f'<circle cx="{300+230*__import__("math").cos(a/20*6.283)}" cy="{220+175*__import__("math").sin(a/20*6.283)}" r="13"/>' for a in range(20) if not 3 < a < 7) + '''</g>
<rect x="240" y="60" width="120" height="46" rx="4" fill="#222"/><text x="300" y="88" fill="#fff" font-size="12" text-anchor="middle">1 Stage (SAM 450)</text>
<g fill="#fff" stroke="#999">''' + "".join(f'<rect x="{x}" y="70" width="22" height="22" rx="11"/>' for x in (190, 214, 364, 388)) + '''</g>
<text x="210" y="62" font-size="10" text-anchor="middle">2 Cabanas</text><text x="400" y="62" font-size="10" text-anchor="middle">2 Cabanas</text>
<text x="300" y="215" font-size="13" text-anchor="middle" fill="#3d5a2a">3 Lawn bowl</text>
<path d="M60 395 L560 395" stroke="#c44" stroke-width="5" stroke-dasharray="10 6"/><text x="300" y="386" font-size="10" text-anchor="middle" fill="#c44">Fire lane</text>
<g font-size="10"><rect x="30" y="300" width="70" height="40" fill="#fff" stroke="#777"/><text x="65" y="324" text-anchor="middle">4 Entry</text>
<rect x="500" y="290" width="80" height="50" fill="#fff" stroke="#777"/><text x="540" y="318" text-anchor="middle">5 Food Village</text>
<rect x="520" y="200" width="60" height="34" fill="#fff" stroke="#777"/><text x="550" y="221" text-anchor="middle">6 Restrooms</text>
<rect x="20" y="190" width="70" height="34" fill="#fff" stroke="#777"/><text x="55" y="211" text-anchor="middle">7 ADA parking</text>
<rect x="420" y="18" width="150" height="30" fill="#fff" stroke="#777"/><text x="495" y="37" text-anchor="middle">8 Staff &amp; cast (fenced)</text></g>
<path d="M300 300 l0 -18 m-6 6 l6 -6 6 6" stroke="#333" fill="none"/></svg>'''

FB64 = open(__import__("pathlib").Path(__file__).parent / "scrolly/amp3d/fallback.b64").read()

def east_goshen():
    partner = [("hands", "Free & affordable", "Free and affordable programming, with a potential East Goshen resident discount."),
               ("users", "Local jobs & volunteers", "Volunteer roles for all ages; skilled locals can audition or apply for paid positions."),
               ("star" if "star" in _I else "sun", "Revenue for the Township", "Additional revenue that scales only as far as the Township wishes."),
               ("leaf", "Non-profit partnership", "East Goshen's non-profit status supports grants, donations, in-kind sponsors and tax-exempt purchases."),
               ("map", "Permits", "Permit discounts to be determined with the Township."),
               ("mail", "Co-promotion", "Exclusive co-promotion that builds the park's and the theater's presence online.")]
    arrive = [("Bag check", "Licensed, non-armed security with bag check and magnetometer."), ("Scan & wristband", "Gated QR check-in, ID check and 21+ / under-21 wristbands."),
              ("Settle in", "Ushers guide you to the lawn or your cabana; cooling tent and Food Village nearby."), ("Weather", "Professionally monitored; winds of 35 mph or more stop the show.")]
    body = f'''
<section class="hero">{art("meadow", "dusk", 600)}<div class="wrap">{crumbs("About", "East Goshen")}<h1>East Goshen</h1></div></section>
<section class="band birch" id="east-goshen"><div class="wrap split"><div>{h2("A theater in the park")}
  <p class="lead">Sycamore Grove performs in the amphitheater at East Goshen Park, in partnership with East Goshen Township.</p>
  <div class="btns">{btn("East Goshen Township", "#", "timber", "ar")}{btn("Getting There", "getting-there.html", "timber", "pin")}</div></div><div class="framed tall fade">{art("trail", "day", 601)}</div></div></section>
<section class="band wood-d" id="amphitheater"><div class="wrap">
  <div class="head">{h2("See our Amphitheater")}</div>
  <div class="amp3d" tabindex="0" aria-label="Interactive 3D model of the amphitheater">
    <div class="amp3d-view"></div><div class="amp3d-fb" hidden><img alt="Still view of the amphitheater: stage, lawn seating, string lights and sycamores at dusk" src="data:image/jpeg;base64,{FB64}"><p>Your browser has WebGL turned off, so the interactive 3D model can't run. This is a still of the same scene. Turn on hardware acceleration in your browser settings to explore it.</p></div><div class="amp3d-labels" hidden></div><p class="amp3d-status">Loading 3D…</p>
    <div class="amp3d-bar">
      <div class="seg" role="group" aria-label="View"><button type="button" data-view="perch" aria-pressed="true">Lookout</button><button type="button" data-view="inside" aria-pressed="false">Go inside</button><button type="button" data-view="stage" aria-pressed="false">From the stage</button><button type="button" data-view="map" aria-pressed="false">Map</button></div>
      <div class="seg" role="group" aria-label="Time"><button type="button" data-time="dusk" aria-pressed="true">8 PM</button><button type="button" data-time="night" aria-pressed="false">8:30 PM</button></div>
      <button type="button" class="ib" data-music aria-pressed="false">♪ Music</button><button type="button" class="ib" data-expand>⤢ Expand</button>
    </div>
    <div class="amp3d-walk" aria-label="Walk"><button type="button" data-walk="w">▲</button><button type="button" data-walk="a">◀</button><button type="button" data-walk="s">▼</button><button type="button" data-walk="d">▶</button></div>
    <p class="amp3d-hint">Drag to look around · WASD or arrows to walk</p>
  </div>
  <p class="amp3d-credit"><small>Wireframe model. Lights, lamps, tables and shrubs: Poly Haven (CC0). Music is generated live in your browser.</small></p>
</div></section>
<section class="band birch2" id="location"><div class="wrap"><div class="head">{h2("Location")}</div><div class="grid g2">
  <div class="feat fade"><span class="ic">{ico("pin")}</span><b>Amphitheater · Blue Stage</b><small>Main venue. Power tie-in and restrooms nearby, parking for up to 648 guests, and the sun sets behind the stage at showtime.</small></div>
  <div class="feat fade"><span class="ic">{ico("leaf")}</span><b>Sycamore Grove · Green Stage</b><small>Second stage, opened only if a night sells past 648. Needs a generator, portable restrooms, crosswalk support and extra parking.</small></div>
</div></div></section>
<section class="band birch" id="site-plan"><div class="wrap split"><div>{h2("Site plan")}
  <ol class="keylist"><li>Stage</li><li>VIP cabanas</li><li>Lawn bowl</li><li>Entry · bag check · box office</li><li>Food Village</li><li>Restrooms</li><li>Accessible parking & drop-off</li><li>Staff & cast (privacy fence)</li></ol>
  {btn("Day Guides", "schedule.html", "timber", "ar")}</div><div class="fade">{GROUND_PLAN}</div></div></section>
<section class="band wood-d" id="arrival"><div class="wrap"><div class="head">{h2("Arrival, step by step")}</div><div class="grid g4">{"".join(f'<div class="stat fade"><b class="n">{k+1}</b><b>{t}</b><small>{d}</small></div>' for k, (t, d) in enumerate(arrive))}</div></div></section>
<section class="band birch2" id="partnership"><div class="wrap"><div class="head">{h2("Township partnership")}</div>{_feats(partner)}
  <div class="btns">{btn("Partners & Supporters", "partners.html", "timber", "ar")}</div></div></section>
{cta_band("stage", "dusk", 609, TICKETS() + btn("About", "about.html", "timber", "ar"))}
<script src="assets/amp3d.js"></script>
'''
    page("east-goshen.html", "East Goshen", body, "East Goshen Park: interactive 3D amphitheater (lookout, walk inside, stage view, map, dusk/night, ambient music), location, site plan, arrival steps and the Township partnership.")

MORE = tuple(about if f.__name__ == "about" else f for f in MORE) + (east_goshen,)
