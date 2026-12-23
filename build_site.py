#!/usr/bin/env python3
"""Build the themed SGS Phase 1 website into ./website.

Text is limited to what a working site needs to operate: navigation, page and
section titles, buttons and form labels. Copy areas are shown as greeked lines
until the copywriting arrives. Run:  python3 build_site.py
"""
from pathlib import Path
from html import escape

OUT = Path(__file__).parent / "website"
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">')

# --------------------------------------------------------------- icons
_I = {
    "ch": '<path d="M6 9l6 6 6-6"/>',
    "ar": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "al": '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    "lock": '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
    "star": '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    "moon": '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    "map": '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
    "leaf": '<path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15z"/><path d="M5 19L14 10"/>',
    "cal": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "pin": '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    "ticket": '<path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 0 0-4V6H3z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
    "mail": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    "phone": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
    "check": '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    "x": '<path d="M6 6l12 12M18 6L6 18"/>',
    "up": '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    "heart": '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    "vote": '<path d="M4 13h16v7H4z"/><path d="M8 13V5h8v8"/><path d="M10 9l1.5 1.5L14 8"/>',
    "mask": '<path d="M4 5h9v6a4.5 4.5 0 0 1-9 0z"/><path d="M11 9h9v6a4.5 4.5 0 0 1-9 0"/><path d="M6.5 9h.01M10 9h.01M14 13h.01M17.5 13h.01"/>',
    "work": '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
    "hands": '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v5M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V5.5a1.5 1.5 0 0 1 3 0V12"/><path d="M16 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L3.5 14a1.5 1.5 0 0 1 2.4-1.8L7 13.5"/>',
    "users": '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 0 1 6 4.8"/>',
    "cookie": '<path d="M12 3a9 9 0 1 0 9 9 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3z"/><path d="M8.5 10.5h.01M14 15h.01M9 15.5h.01"/>',
    "shield": '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    "ig": '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    "fb": '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8a0 0 0 0 1 0 0z"/>',
    "yt": '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/>',
    "tt": '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.8 2.4 4.5 5 4.8"/>',
}
def ico(name, cls="ico"):
    return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{_I[name]}</svg>'

LEAF = '<svg class="leaf" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 4.6 4.8-1.4-1.6 4.8L22 12l-4.6 2 1.6 4.8-4.8-1.4L12 22l-2.2-4.6-4.8 1.4 1.6-4.8L2 12l4.6-2L5 5.2l4.8 1.4z" fill="currentColor"/></svg>'
SOON = {2: "Coming February", 3: "Coming after launch"}
LOCKED = set()

# --------------------------------------------------------------- nav
NAV = [
    ("Plan", [("Schedule / Calendar", "schedule.html", 1), ("Getting There & Location", "getting-there.html", 1),
              ("Seating / Tickets", "tickets.html", 1), ("Dining", "dining.html", 1), ("FAQs", "faqs.html", 1)], ("dining", "golden", 4)),
    ("Explore", [("Performances", "performances.html", 1), ("Get Involved", "get-involved.html", 1),
                 ("Partners & Supporters", "partners.html", 1), ("Gallery", "gallery.html", 1)], ("stage", "dusk", 5)),
    ("About", [("Vision & Mission", "vision-mission.html", 1), ("Our Team", "team.html", 1), ("Cast & Crew", "cast.html", 1),
               ("Contact Us", "contact.html", 1), ("East Goshen", "east-goshen.html", 1), ("Press", "press.html", 1),
               ("Privacy Policy", "privacy.html", 1)], ("trail", "day", 6)),
]

# --------------------------------------------------------------- helpers
def art(kind, pal="dusk", seed=1, cls="", style=""):
    st = f' style="{style}"' if style else ""
    return f'<div class="art {cls}" data-art="{kind}" data-pal="{pal}" data-seed="{seed}"{st}></div>'

def gk(n=3, cls=""):
    return f'<div class="gk {cls}" aria-hidden="true">' + "<i></i>" * n + "</div>"

def edge(fill):
    return ''
    return f'<div class="edge" data-art="edge" data-fill="{fill}" data-seed="{sum(map(ord, fill)) % 97}"></div>'

def h2(text, cls=""):
    return f'<h2 class="sh {cls}"><span>{escape(text)}</span></h2>'

def btn(label, href="#", cls="", icon=None, ext=False, attrs=""):
    t = ' target="_blank" rel="noopener"' if ext else ""
    i = ico(icon) if icon else ""
    return f'<a class="btn {cls}" href="{href}"{t}{attrs}>{i}<span>{escape(label)}</span></a>'

TICKETS = lambda cls="": btn("Buy Tickets", "checkout.html", cls, "ticket")

def crumbs(*parts):
    return '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a>' + "".join(f"<span aria-hidden='true'>/</span><span>{escape(p)}</span>" for p in parts) + "</nav>"

_n = [0]
def fld(label, kind="text", req=False, opts=None, auto=""):
    _n[0] += 1
    fid = f"f{_n[0]}"
    star = ' <span class="req" aria-hidden="true">*</span>' if req else ""
    r = " required" if req else ""
    ac = f' autocomplete="{auto}"' if auto else ""
    msg = f'<span class="msg" id="{fid}m">Required</span>' if req else ""
    db = f' aria-describedby="{fid}m"' if req else ""
    if kind == "select":
        ctl = f'<select id="{fid}"{r}{db}><option value=""></option>' + "".join(f"<option>{escape(o)}</option>" for o in opts) + "</select>"
    elif kind == "textarea":
        ctl = f'<textarea id="{fid}"{r}{db}></textarea>'
    elif kind == "file":
        return (f'<div class="fld"><label for="{fid}">{escape(label)}{star}</label><label class="drop" for="{fid}">{ico("up")}'
                f'<span class="fn"></span><input type="file" id="{fid}" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"></label></div>')
    else:
        ctl = f'<input type="{kind}" id="{fid}"{r}{ac}{db}>'
    return f'<div class="fld"><label for="{fid}">{escape(label)}{star}</label>{ctl}{msg}</div>'

def chips(legend, opts):
    return (f'<fieldset class="fld"><legend>{escape(legend)}</legend><div class="chips">'
            + "".join(f'<label><input type="checkbox"><span>{escape(o)}</span></label>' for o in opts) + "</div></fieldset>")

ROBOT = f'<label class="robot"><input type="checkbox" required><span>I’m not a robot</span>{ico("shield")}</label>'

def done(again=True):
    a = '<div class="btns" style="justify-content:center;margin-top:18px"><button type="button" class="btn sm timber" data-again><span>Send another</span></button></div>' if again else ""
    return f'<div class="done" role="status"><div class="seal">{ico("check")}</div><h3>Thank you</h3>{gk(2, "sm c")}{a}</div>'

# --------------------------------------------------------------- chrome
def header(current):
    lis = []
    for group, kids, (k, p, s) in NAV:
        live = any(x[2] == 1 for x in kids)
        rows = []
        for label, href, ph in kids:
            if ph == 1:
                cur = ' aria-current="page"' if href == current else ""
                rows.append(f'<li><a class="ml" href="{href}"{cur}>{escape(label)}{ico("ar", "ico ar")}</a></li>')
            else:
                rows.append(f'<li><span class="ml dim" aria-disabled="true" title="{SOON[ph]}">{escape(label)}<span class="lk">{ico("lock")}</span></span></li>')
        gid = "m-" + group.lower().replace(" ", "-")
        lis.append(f'''<li class="mi"><button class="mt{'' if live else ' dim'}" aria-expanded="false" aria-controls="{gid}">{group}{ico("ch", "ico ch")}</button>
<div class="mega wood-d" id="{gid}"><div class="wrap mega-in"><ul>{"".join(rows)}</ul><div class="art" data-art="{k}" data-pal="{p}" data-seed="{s}"></div></div></div></li>''')
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="hdr wood-d"><div class="wrap hdr-in">
  <a class="logo" href="index.html" aria-label="SGS home"></a>
  <nav class="nav" id="primary-nav" aria-label="Primary"><ul class="menu"><li class="mi home"><a class="mt" href="index.html"{' aria-current="page"' if current == "index.html" else ""}>Home</a></li>{"".join(lis)}</ul></nav>
  {TICKETS("cta")}
  <button class="burger" aria-expanded="false" aria-controls="primary-nav"><i></i><i></i><i></i><span class="sr">Open menu</span></button>
</div></header>'''

def footer():
    cols = ""
    for group, kids, _ in NAV:
        lis = "".join(f'<li><a href="{h}">{escape(l)}</a></li>' if p == 1 else
                      f'<li><span class="dim" aria-disabled="true" title="{SOON[p]}">{escape(l)}</span></li>' for l, h, p in kids)
        cols += f"<div><h3>{group}</h3><ul>{lis}</ul></div>"
    soc = "".join(f'<a href="#" target="_blank" rel="noopener" aria-label="{n} (opens in a new window)">{ico(i)}</a>'
                  for i, n in [("fb", "Facebook"), ("ig", "Instagram")])
    return f'''<footer class="ftr forest">{edge("#16241b")}
  <div class="wrap top">
    <div><h2 class="sh"><span>Newsletter</span></h2>{gk(2)}
      <form class="inline" aria-label="Newsletter signup"><label class="sr" for="nl-ft">Email address</label>
        <input type="email" id="nl-ft" autocomplete="email" required placeholder="Email address">
        <button class="btn" type="submit"><span>Sign up</span></button>
        <div class="ok" role="status">{ico("check")}<span>Subscribed</span></div></form></div>
    <div class="tix">{TICKETS()}<a class="btn ghost" href="contact.html">{ico("mail")}<span>Contact Us</span></a></div>
  </div>
  <div class="wrap mid">
    <div class="fl"><a class="logo" href="index.html" aria-label="SGS home"></a><div class="social">{soc}</div></div>
    {cols}
  </div>
  <div class="wrap bot"><span>© 2027 SGS</span>
    <nav aria-label="Legal"><a href="terms.html">Terms of Service</a><a href="cookies.html">Cookie Preferences</a><a href="copyright.html">Copyright Notice</a></nav></div>
</footer>
<div class="cookie wood-d" id="cookie" hidden role="region" aria-label="Cookie consent">
  <div class="row">{ico("cookie")}<h2>Cookies</h2></div>
  <div class="btns"><button class="btn" type="button" data-ck="all"><span>Accept all</span></button>
    <button class="btn ghost" type="button" data-ck="none"><span>Reject</span></button>
    <button class="btn ghost" type="button" data-ck="prefs"><span>Preferences</span></button></div>
</div>
<dialog class="ck" id="ck-dlg" aria-labelledby="ck-h"><div class="in">
  <h2 id="ck-h" style="font-size:30px">Cookie Preferences</h2>
  <div class="ck-row"><div><strong>Strictly necessary</strong>{gk(1, "sm")}</div><label class="sw"><input type="checkbox" checked disabled aria-label="Strictly necessary, always on"><span></span></label></div>
  <div class="ck-row"><div><strong>Analytics</strong>{gk(1, "sm")}</div><label class="sw"><input type="checkbox" data-opt aria-label="Analytics"><span></span></label></div>
  <div class="ck-row"><div><strong>Marketing</strong>{gk(1, "sm")}</div><label class="sw"><input type="checkbox" data-opt aria-label="Marketing"><span></span></label></div>
  <div class="btns" style="margin-top:22px"><button class="btn timber" type="button" data-ck="save"><span>Save</span></button><button class="btn" type="button" data-ck="all"><span>Accept all</span></button></div>
</div></dialog>'''


# approved per-page copy (from the website copy workbook): purpose + key sections, shown under each page's header
COPY = {
 "schedule.html": ("Provide information on the performance schedule per day and flow of events with timing.",
   ["Links to a PDF per day of that day's schedule: almost like a program and map in one, to download for print or save on a mobile device."]),
 "performances.html": ("An overview of the various plays being performed as well as the Storytelling Presenters.",
   ["A blurb about each play's plot and appropriate viewer audience (adult vs family).", "Images, names and bios for Directors, Designers, Cast, Storytellers and Crew (collapsible; may need its own sub-page)."]),
 "getting-there.html": ("Ensure guests know where to go, parking info, etc.",
   ["Accessibility information.", "A map of the location (perhaps a Google Maps link)."]),
 "dining.html": ("Ensure guests know there are food and beverage options which will be accessible even without a ticket, so general park goers can enjoy.",
   ["Key information about the food vendors.", "Alcoholic beverages and ID checks.", "Links to the same daily PDFs as the Schedule."]),
 "faqs.html": ("The ability to answer FAQs about the event, venue, etc.",
   ["Add and reorder questions as needed, with hyperlinks in the answers.", "Permanent FAQ list with the answer collapsible below each question."]),
 "get-involved.html": ("This is the main page where people are directed to get involved: vote for the productions being considered for this year, audition for roles, work in various positions, volunteer in various positions, donate to our non-profit partner organization (link to their donation page), announcements for meet-ups, and buy tickets.",
   ["Clear sections for information, sign up, and calls to action.", "Some sort of voting ability, or an integration and link to a Google Form.", "Audition, work and volunteer areas need a signup form to collect info and upload a resume, etc."]),
 "partners.html": ("This page highlights all corporate partnerships to include sponsorship levels with the following designations: EGT, EGP, FoEG, Sponsors, Grants, Patrons, Donors.",
   ["A section for each, with the ability to add logos, copy, and links.", "Every element editable by the team, as these lists are living and changing in real time.", "A Contact Us call to action linking to that page."]),
 "vision-mission.html": ("This page will highlight the vision and mission of SGS.", ["Areas for images, headers, and paragraph copy."]),
 "team.html": ("This page will highlight the key executive and admin positions of the company.",
   ["Every individual has a headshot, title, bio, and contact email address.", "Ability to add additional positions as the company grows, and to reorder."]),
 "east-goshen.html": ("This page will highlight the township and elaborate on our partnership with East Goshen.",
   ["Space for copy, logos and images, with areas to link to the Township and Parks Department website.", "Areas for images, headers, and paragraph copy."]),
 "press.html": ("This page will highlight all press articles.",
   ["Images, periodical logos, teaser titles, and links to the full story or PDFs of the articles for a permanent historical archive.", "Built now; activated after the website is live. Add and reorder articles."]),
 "gallery.html": ("This page will highlight video and still photos of the productions, with titles or information below each image.",
   ["Add and reorder images and video.", "Open to a carousel-style scrolling presentation like the current company website's Works page.", "Built now; activated after the website is live."]),
 "contact.html": ("Provide frictionless ways for inquiries to reach us with questions or to sign up for our newsletter.",
   ["Custom inquiry form (with routing logic to a database and email generation)."]),
}

def inject(fname, body):
    n = copy_note(fname)
    i = body.find("</section>")
    return body if not n or i < 0 else body[:i + 10] + n + body[i + 10:]

def copy_note(fname):
    if fname not in COPY:
        return ""
    purpose, keys = COPY[fname]
    lis = "".join(f"<li>{escape(k)}</li>" for k in keys)
    return (f'<section class="band birch copy-note"><div class="wrap"><p class="lead"><b>Purpose.</b> {escape(purpose)}</p>'
            f'<details class="cn" open><summary>Key sections</summary><ul>{lis}</ul></details></div></section>')

def page(fname, title, body, desc, footer_gap=True):
    html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} | SGS</title>
<meta name="claude:search" content="{escape(desc)}">
<meta name="description" content="">
{FONTS}
<link rel="stylesheet" href="assets/site.css">
</head><body>
{header(fname)}
<main id="main">
{inject(fname, body)}
</main>
{footer()}
<script src="assets/site.js"></script>
</body></html>
'''
    import re as _re
    head, sep, rest = html.partition('<main id="main">')
    if fname not in LOCKED: rest = _re.sub(r'<a class="([^"]*)" href="(%s)"' % "|".join(_re.escape(x) for x in LOCKED),
                   lambda m: f'<a class="{m.group(1)} locked" href="#" aria-disabled="true" title="Coming soon"', rest)
    (OUT / fname).write_text(head + sep + rest)

def page_title(title, sec, kind, pal, seed, surface="birch2"):
    return f'''<section class="page-title {surface}">{art(kind, pal, seed)}<div class="wrap" style="position:relative">
  {crumbs(sec, title) if sec else crumbs(title)}<h1>{escape(title)}</h1>{gk(2)}</div></section>'''

def cta_band(kind, pal, seed, buttons):
    return f'''<section class="hero short">{art(kind, pal, seed)}<div class="wrap center"><div class="btns" style="justify-content:center">{buttons}</div></div></section>'''


# =============================================================== pages
def home():
    ann = "".join(f'''<a class="card" href="#">{art(k, p, s)}<div class="bd"><span class="pill">{ico(i)}</span>{gk(3)}<span class="btn sm timber" aria-hidden="true"><span>Read more</span></span></div></a>'''
                  for k, p, s, i in [("stage", "dusk", 21, "mask"), ("poster", "dusk", 22, "vote"), ("meadow", "golden", 23, "users"),
                                     ("forest", "night", 24, "ar"), ("dining", "golden", 25, "cal"), ("trail", "day", 26, "pin")])
    wins = ""
    for label, href, k, p, s in [("Performances", "performances.html", "stage", "night", 31), ("Dining", "dining.html", "dining", "golden", 32),
                                 ("Get Involved", "get-involved.html", "meadow", "day", 33), ("About Us", "about.html", "forest", "dusk", 34)]:
        if href and href not in LOCKED:
            wins += f'<a class="arch fade" href="{href}">{art(k, p, s)}<span class="lbl wood-d">{label}{ico("ar")}</span></a>'
        else:
            wins += f'<span class="arch dim fade" aria-disabled="true" title="{SOON[2]}">{art(k, p, s)}<span class="lbl wood-d">{label}<span class="lk">{ico("lock")}</span></span></span>'
    body = f'''
<section class="reveal" id="reveal" aria-label="Welcome">
  <div class="reveal-stick">
    {art("stage", "night", 7, "reveal-bg")}
    <div class="reveal-logo" role="img" aria-label="SGS"></div>
    {art("curtainL", "night", 3, "curtain l")}{art("curtainR", "night", 4, "curtain r")}
    <div class="reveal-cta">{TICKETS()}<a class="btn ghost" href="#explore"><span>Explore</span></a></div>
  </div>
</section>

<section class="band birch" id="identity"><div class="wrap"><div class="statement center fade">{gk(4, "lg c")}</div></div></section>

<section class="band birch2" id="announcements">{edge("#e6dac3")}<div class="wrap" data-car>
  <div class="head">{h2("Announcements")}<div class="arrows"><button type="button" data-prev aria-label="Previous">{ico("al")}</button><button type="button" data-next aria-label="Next">{ico("ar")}</button></div></div>
  <div class="car" tabindex="0" aria-label="Announcements">{ann}</div><div class="dots" aria-hidden="true"></div>
</div></section>

<section class="band wood-d" id="dates">{edge("#3d2c1f")}<div class="wrap">
  <div class="facts fade"><div><span class="ic">{ico("cal")}</span>{gk(2)}</div><div><span class="ic">{ico("clock")}</span>{gk(2)}</div><div><span class="ic">{ico("pin")}</span>{gk(2)}</div></div>
  <div class="btns" style="margin-top:28px">{btn("Schedule", "schedule.html", "timber", "cal")}{btn("Getting There", "getting-there.html", "timber", "pin")}</div>
</div></section>

<section class="band birch2" id="tickets"><div class="wrap split">
  <div class="framed wide fade">{art("stage", "dusk", 41)}</div>
  <div class="ticket fade"><div class="main">{h2("Tickets")}{gk(3)}{TICKETS()}</div><div class="stub">{ico("ticket")}</div></div>
</div></section>

<section class="band" id="video" hidden data-slot="Video — after launch"></section>

<section class="band forest2" id="newsletter">{art("forest", "night", 51, "", "position:absolute;inset:0;opacity:.55")}{edge("#203328")}<div class="wrap split" style="position:relative">
  <div>{h2("Newsletter")}{gk(3)}</div>
  <form class="form" aria-label="Newsletter signup">
    <div class="row2">{fld("First name", auto="given-name")}{fld("Email", "email", True, auto="email")}</div>
    <label class="chk"><input type="checkbox" required><span>{gk(1, "sm")}</span></label>
    <div>{'<button class="btn" type="submit"><span>Sign up</span></button>'}</div>
    {done(False)}
  </form>
</div></section>

<section class="band birch" id="explore"><div class="wrap">
  <div class="head">{h2("Explore")}</div>
  <div class="grid g4">{wins}</div>
</div></section>

<section class="band" id="gallery" hidden data-slot="Gallery — after launch"></section>

{cta_band("dining", "dusk", 61, TICKETS() + btn("Get Involved", "get-involved.html", "timber", "ar"))}
'''
    page("index.html", "Home", body,
         "Homepage of SGS, an outdoor theatre and storytelling company: illustrated forest scenes, a scroll-reveal opening, announcements carousel, dates strip, tickets, newsletter and arched explore links, in a warm wooden park theme.")


def get_involved():
    sub = [("vote", "Vote", "vote"), ("join", "Audition", "mask"), ("join", "Work", "work"), ("join", "Volunteer", "hands"),
           ("donate", "Donate", "heart"), ("meetups", "Meet-ups", "users"), ("gi-tickets", "Tickets", "ticket")]
    subnav = "".join(f'<a href="#{i}"' + (f' data-tab="{l.lower()}"' if i == "join" else "") + f'>{ico(ic)}{l}</a>' for i, l, ic in sub)
    votes = "".join(f'''<label class="vote"><input type="radio" name="prod" value="{k}" aria-label="Production {k.upper()}">
  <div class="card"><span class="tick">{ico("check")}</span>{art("poster", "dusk", 70 + n, "", "aspect-ratio:3/4")}<div class="bd">{gk(2)}<div class="bar"><b></b></div></div></div></label>'''
                    for n, k in enumerate("abc"))
    acc = lambda n: "".join(f'<details><summary>{gk(1)}<span class="pm">{ico("plus")}</span></summary><div class="ans">{gk(4)}</div></details>' for _ in range(n))

    def form(kind, extra, resume=True):
        return f'''<form class="form" aria-label="{kind}">
  <div class="row2">{fld("First name", req=True, auto="given-name")}{fld("Last name", req=True, auto="family-name")}</div>
  <div class="row2">{fld("Email", "email", True, auto="email")}{fld("Phone", "tel", auto="tel")}</div>
  {extra}
  {fld("Message", "textarea")}
  {fld("Resume", "file") if resume else ""}
  <label class="chk"><input type="checkbox"><span>Newsletter</span></label>
  {ROBOT}
  <div><button class="btn" type="submit"><span>Submit</span></button></div>
  {done()}
</form>'''

    panels = [
        ("audition", "Audition", "mask", 81, form("Audition", fld("Role", "select", True, ["Role A", "Role B", "Storyteller", "Any"]) + fld("Headshot", "file"))),
        ("work", "Work", "work", 82, form("Job application", fld("Position", "select", True, ["Production", "Front of house", "Operations"]))),
        ("volunteer", "Volunteer", "hands", 83, form("Volunteer", chips("Areas", ["Front of house", "Hospitality", "Set-up", "Outreach"]) + chips("Availability", ["Weekdays", "Weekends", "Evenings"]), False)),
    ]
    tabs = "".join(f'<button role="tab" id="t-{i}" data-hash="{i}" aria-controls="p-{i}" aria-selected="{str(n == 0).lower()}" tabindex="{0 if n == 0 else -1}">{l}</button>' for n, (i, l, _, _, _) in enumerate(panels))
    pans = "".join(f'''<div role="tabpanel" id="p-{i}" aria-labelledby="t-{i}"{"" if n == 0 else " hidden"}><div class="split top">
  <div>{art("stage" if i == "audition" else "dining" if i == "work" else "meadow", "dusk" if i != "volunteer" else "day", s, "framed wide")}<div class="acc" style="margin-top:34px">{acc(3)}</div></div>{f}</div></div>'''
                   for n, (i, l, ic, s, f) in enumerate(panels))
    events = "".join(f'<div class="event"><div class="cal"><b></b><i></i></div>{gk(2)}<a class="btn sm timber go" href="#"><span>Details</span></a></div>' for _ in range(3))
    body = f'''
<section class="split-hero forest"><div class="copy">{crumbs("Explore", "Get Involved")}<h1>Get Involved</h1>{gk(3)}
  <div class="btns" style="margin-top:10px"><a class="btn" href="#vote">{ico("vote")}<span>Vote</span></a><a class="btn ghost" href="#join" data-tab="audition"><span>Audition</span></a></div></div>
  {art("meadow", "golden", 80)}</section>
<nav class="subnav wood-d" aria-label="On this page"><div class="wrap">{subnav}</div></nav>

<section class="band birch" id="vote"><div class="wrap">
  <div class="head">{h2("Vote")}{btn("Full voting page", "vote.html", "timber", "ar")}</div>
  <form class="voteform" aria-label="Vote for a production"><fieldset style="border:0;margin:0;padding:0"><legend class="sr">Productions</legend><div class="grid g3">{votes}</div></fieldset>
  <div class="btns" style="margin-top:30px"><button class="btn" type="submit" disabled>{ico("vote")}<span>Cast vote</span></button>
    <span class="thanks pill" hidden role="status" style="font-size:16px;padding:12px 18px">{ico("check")}<span>Vote counted</span></span></div></form>
</div></section>

<section class="band birch2" id="join">{edge("#e6dac3")}<div class="wrap">
  <div class="tabs" role="tablist" aria-label="Ways to join">{tabs}</div>{pans}
</div></section>

<section class="band wood" id="donate">{edge("#a8743f")}<div class="wrap split">
  <div>{h2("Donate")}{gk(3)}{btn("Donate", "#", "", "heart", ext=True)}</div>
  <div class="framed wide">{art("forest", "golden", 90)}</div></div></section>

<section class="band birch" id="meetups"><div class="wrap split top">
  <div>{h2("Meet-ups")}{gk(3)}</div><div>{events}</div></div></section>

<section id="gi-tickets">{cta_band("stage", "dusk", 95, TICKETS())}</section>
'''
    page("get-involved.html", "Get Involved", body,
         "SGS Get Involved page: vote for upcoming productions, audition, job and volunteer applications with resume upload, donate, and community meet-ups, in a warm wooden park theme.")


def partners():
    tiers = [("egt", "EGT", "xl", 3), ("egp", "EGP", "lg", 4), ("foeg", "FoEG", "md", 6), ("sponsors", "Sponsors", "md", 8),
             ("grants", "Grants", "md", 4), ("patrons", "Patrons", None, 12), ("donors", "Donors", None, 15)]
    nav = "".join(f'<a href="#{i}">{l}</a>' for i, l, _, _ in tiers)
    secs = ""
    for n, (i, l, size, cnt) in enumerate(tiers):
        surf = "birch" if n % 2 == 0 else "birch2"
        if size:
            inner = f'<div class="shelf {size}">' + "".join(f'<a class="plq" href="#" target="_blank" rel="noopener" aria-label="Partner (opens in a new window)">{art("plaque", "dusk", 200 + n * 20 + k)}</a>' for k in range(cnt)) + "</div>"
        else:
            inner = '<ul class="names">' + "".join(f"<li>{gk(1)}</li>" for _ in range(cnt)) + "</ul>"
        secs += f'<section class="band {surf}" id="{i}" style="padding-block:clamp(44px,5vw,80px)"><div class="wrap tier"><div>{h2(l)}{gk(3, "sm")}</div>{inner}</div></section>'
    body = f'''
<section class="hero short">{art("forest", "golden", 110)}<div class="wrap">{crumbs("Explore", "Partners & Supporters")}<h1>Partners &amp; Supporters</h1></div></section>
<nav class="subnav wood-d" aria-label="Levels"><div class="wrap">{nav}</div></nav>
{secs}
{cta_band("meadow", "golden", 120, btn("Contact Us", "contact.html", "", "mail"))}
'''
    page("partners.html", "Partners & Supporters", body,
         "SGS Partners and Supporters page: sponsorship levels EGT, EGP, FoEG, Sponsors, Grants, Patrons and Donors shown as carved wooden plaques on timber shelves.")


def vision():
    body = f'''
<section class="hero">{art("forest", "dusk", 130)}<div class="wrap">{crumbs("About", "Vision & Mission")}<h1>Vision &amp; Mission</h1></div></section>
<section class="band birch"><div class="wrap split"><div class="framed tall fade">{art("trail", "day", 131)}</div><div>{h2("Vision")}{gk(5, "lg")}</div></div></section>
<section class="band forest2">{edge("#203328")}<div class="wrap"><div class="center fade">{gk(3, "lg c")}</div></div></section>
<section class="band birch2"><div class="wrap split rev"><div class="framed tall fade">{art("stage", "dusk", 132)}</div><div>{h2("Mission")}{gk(5, "lg")}</div></div></section>
<section class="band birch"><div class="wrap"><div class="grid g3">{"".join(f'<div class="card fade">{art(k, p, s)}<div class="bd"><span class="pill">{ico(i)}</span>{gk(3)}</div></div>' for k, p, s, i in [("stage", "night", 133, "mask"), ("dining", "golden", 134, "users"), ("meadow", "day", 135, "ar")])}</div></div></section>
{cta_band("dining", "dusk", 136, btn("Get Involved", "get-involved.html", "", "ar") + btn("Our Team", "team.html", "timber", "users"))}
'''
    page("vision-mission.html", "Vision & Mission", body,
         "SGS Vision and Mission page: illustrated forest hero, alternating image and copy blocks for vision and mission, a statement band and three values cards.")


def team():
    def grid(start, n):
        return '<div class="grid g4">' + "".join(f'<button class="person fade" type="button" data-seed="{start + k}" aria-haspopup="dialog" aria-label="Open bio">{art("portrait", "dusk", start + k)}{gk(2)}<span class="more">{ico("plus")}Bio</span></button>' for k in range(n)) + "</div>"
    body = f'''
{page_title("Our Team", "About", "forest", "golden", 140)}
<section class="band birch"><div class="wrap">{h2("Executive")}{grid(300, 4)}</div></section>
<section class="band birch2">{edge("#e6dac3")}<div class="wrap">{h2("Administration")}{grid(310, 4)}</div></section>
<section class="band birch"><div class="wrap split"><div>{h2("Cast & Crew")}{gk(2)}</div><div>{btn("Browse the cast & crew", "cast.html", "", "users")}</div></div></section>
{cta_band("stage", "dusk", 141, btn("Work with us", "get-involved.html#work", "", "work") + btn("Contact Us", "contact.html", "timber", "mail"))}
<dialog class="bio" id="bio" aria-label="Team member"><button class="x" type="button" aria-label="Close">{ico("x")}</button>
  <div class="bio-in"><div class="art" data-art="portrait" data-pal="dusk" data-seed="1"></div>
  <div class="tx">{gk(1, "lg")}{gk(1, "sm")}{gk(6)}<a class="btn sm timber" href="#">{ico("mail")}<span>Email</span></a></div></div></dialog>
'''
    page("team.html", "Our Team", body,
         "SGS Our Team page: illustrated portrait cards for executive and administration staff that open a bio dialog with an email button.")


def contact():
    types = ["General", "Tickets", "Partnerships & sponsorship", "Press & media", "Get involved", "Accessibility", "Other"]
    body = f'''
{page_title("Contact Us", "About", "trail", "day", 150)}
<section class="band birch"><div class="wrap split top" style="grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)">
  <form class="form" aria-label="Contact form">
    <div class="row2">{fld("First name", req=True, auto="given-name")}{fld("Last name", req=True, auto="family-name")}</div>
    <div class="row2">{fld("Email", "email", True, auto="email")}{fld("Phone", "tel", auto="tel")}</div>
    {fld("Topic", "select", True, types)}
    {fld("Subject", req=True)}
    {fld("Message", "textarea", True)}
    <label class="chk"><input type="checkbox"><span>Newsletter</span></label>
    {ROBOT}
    <div><button class="btn" type="submit">{ico("mail")}<span>Send</span></button></div>
    {done()}
  </form>
  <aside class="wood-d" style="border-radius:16px;padding:26px">
    <div class="info"><span class="ic">{ico("mail")}</span>{gk(1)}</div>
    <div class="info"><span class="ic">{ico("phone")}</span>{gk(1)}</div>
    <div class="info"><span class="ic">{ico("pin")}</span>{gk(2)}</div>
    <div class="social" style="margin-top:24px">{"".join(f'<a href="#" target="_blank" rel="noopener" aria-label="{n} (opens in a new window)">{ico(i)}</a>' for i, n in [("fb", "Facebook"), ("ig", "Instagram")])}</div>
    <div class="framed wide" style="margin-top:28px;box-shadow:none">{art("trail", "golden", 151)}</div>
  </aside>
</div></section>
'''
    page("contact.html", "Contact Us", body,
         "SGS Contact Us page: inquiry form with topic routing, validation and spam check, beside a wooden panel with email, phone, address and social links.")


def legal(fname, title, heads, seed, pre="s"):
    toc = "".join(f'<li><a href="#{pre}{n}">{escape(h)}</a></li>' for n, h in enumerate(heads))
    secs = "".join(f'<section id="{pre}{n}"><h2>{escape(h)}</h2>{gk(5)}{gk(3)}</section>' for n, h in enumerate(heads))
    body = f'''{page_title(title, None, "meadow", "day", seed)}
<section class="band birch"><div class="wrap legal"><nav class="toc" aria-label="Contents"><ol>{toc}</ol></nav><div>{secs}</div></div></section>'''
    page(fname, title, body, f"SGS {title} page: long-form legal text with a sticky numbered contents panel, in a warm wooden park theme.")


def copyright_notice():
    legal("copyright.html", "Copyright Notice", ["Ownership", "Permitted use", "Reporting a concern"], 165)


def privacy():
    legal("privacy.html", "Privacy Policy", ["Information we collect", "How we use it", "Cookies & analytics", "Newsletter",
          "Forms & uploads", "Ticket purchases", "Third-party links", "Retention & security", "Your rights", "Children", "Changes", "Contact"], 160)

def terms():
    legal("terms.html", "Terms of Service", ["Acceptance", "Use of the site", "Tickets & purchases", "Submissions & uploads",
          "Intellectual property", "External links", "Disclaimers", "Liability", "Governing law", "Changes", "Contact"], 170, "t")

def not_found():
    body = f'''<section class="lost">{art("lost", "night", 180)}<div class="wrap">
  <div class="num">404</div><h1 style="font-size:clamp(30px,4vw,48px)">Page not found</h1>
  <div class="btns" style="justify-content:center;margin-top:26px">{btn("Home", "index.html", "", "ar")}{btn("Contact Us", "contact.html", "timber", "mail")}</div>
</div></section>'''
    page("404.html", "Page not found", body, "SGS custom 404 page: a lost-in-the-woods night scene with crossed trail signs and links home.")


exec(open(Path(__file__).parent / "build_pages2.py").read())

if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for fn in (home, get_involved, partners, vision, team, contact, privacy, terms, copyright_notice, not_found) + MORE:
        fn()
    print("built:", sorted(p.name for p in OUT.glob("*.html")))
