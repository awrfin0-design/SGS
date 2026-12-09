#!/usr/bin/env python3
"""Build the SGS Phase 1 wireframe site into ./site.

Every page shares one header, footer and cookie dialog so the global layout
stays consistent. Run:  python3 build.py
"""
from pathlib import Path
from html import escape

OUT = Path(__file__).parent / "site"
DUE = "January 18, 2027"

PH_LABEL = {2: "Phase 2 · Feb", 3: "Post-March"}
PH_TITLE = {2: "Phase 2 page (February) — not built yet",
            3: "Post-March template — built later, hidden until activated"}

# ---------------------------------------------------------------- navigation
# (label, file or None, phase, one-line description)
NAV = [
    ("Plan", "Everything you need before you go", [
        ("Schedule / Calendar", None, 2, "Daily flow of events + printable PDFs"),
        ("Getting There & Location", None, 2, "Directions, parking, accessibility"),
        ("Seating / Tickets", None, 2, "Seating tiers, prices, purchase"),
        ("Dining", None, 2, "Food vendors, bar, ID policy"),
        ("FAQs", None, 2, "Answers about the event and venue"),
    ]),
    ("Explore", "The performances and how to take part", [
        ("Performances", None, 2, "Plays, storytellers, cast & crew"),
        ("Get Involved", "get-involved.html", 1, "Vote, audition, work, volunteer, donate"),
        ("Partners & Supporters", "partners.html", 1, "Sponsors, grants, patrons, donors"),
        ("Gallery", None, 3, "Photos and video"),
    ]),
    ("About", "Who we are", [
        ("Vision & Mission", "vision-mission.html", 1, "Why SGS exists"),
        ("Our Team", "team.html", 1, "Executive and admin team"),
        ("Contact Us", "contact.html", 1, "Questions and inquiries"),
        ("East Goshen", None, 2, "EG page"),
        ("Press", None, 3, "Articles and press archive"),
        ("Privacy Policy", "privacy.html", 1, "How we handle your data"),
    ]),
]

PAGES = [  # review-bar jump list
    ("index.html", "Cover: sitemap & phase key"),
    ("home.html", "Homepage"),
    ("get-involved.html", "Get Involved"),
    ("partners.html", "Partners & Supporters"),
    ("vision-mission.html", "Vision & Mission"),
    ("team.html", "Our Team"),
    ("contact.html", "Contact Us"),
    ("privacy.html", "Privacy Policy"),
    ("terms.html", "Terms of Service"),
    ("404.html", "404 Error"),
    ("components.html", "Hero + module library"),
]


# ---------------------------------------------------------------- helpers
def ph(label, cls=""):
    return f'<div class="ph {cls}" role="img" aria-label="Placeholder: {escape(label)}"><span>{escape(label)}</span></div>'

def tx(n=3, cls=""):
    return f'<div class="tx {cls}" aria-hidden="true">' + "<i></i>" * n + "</div>"

def note(html):
    return f'<aside class="note"><b>Note:</b> {html}</aside>'

def tag(text):
    return f'<span class="tag">{escape(text)}</span>'

def link(label, href, phase=1, cls=""):
    """Phase 1 = live link. Phase 2/3 = grayed, not clickable."""
    if phase == 1:
        return f'<a class="{cls}" href="{href}">{escape(label)}</a>'
    return (f'<span class="{cls} off" aria-disabled="true" title="{PH_TITLE[phase]}">'
            f'{escape(label)}</span>')

def btn(label, href="#", cls="", phase=1, ext=False):
    if phase != 1:
        return (f'<a class="btn {cls}" href="#" aria-disabled="true" title="{PH_TITLE[phase]}">'
                f'{escape(label)}</a>')
    t = ' target="_blank" rel="noopener"' if ext else ""
    return f'<a class="btn {cls}" href="{href}"{t}>{escape(label)}</a>'

def fld(label, kind="text", req=False, hint="", opts=None, full=False, rows=None):
    fid = "f-" + "".join(c for c in label.lower() if c.isalnum())[:24] + f"-{fld.n}"
    fld.n += 1
    star = ' <span class="req" aria-hidden="true">*</span>' if req else ""
    r = " required" if req else ""
    h = f"<small id='{fid}-h'>{hint}</small>" if hint else ""
    d = f' aria-describedby="{fid}-h"' if hint else ""
    if kind == "select":
        o = "".join(f"<option>{escape(x)}</option>" for x in opts)
        ctl = f'<select id="{fid}"{r}{d}><option value="">Select…</option>{o}</select>'
    elif kind == "textarea":
        ctl = f'<textarea id="{fid}"{r}{d}></textarea>'
    elif kind == "file":
        return (f'<div class="fld"><label for="{fid}">{escape(label)}{star}</label>'
                f'<div class="drop"><span><b>Upload {escape(label.lower())}</b><br>PDF, DOC or JPG · max 10 MB</span>'
                f'<input type="file" id="{fid}"{r}{d}></div>{h}</div>')
    else:
        auto = {"email": "email", "tel": "tel"}.get(kind, "")
        ac = f' autocomplete="{auto}"' if auto else ""
        ctl = f'<input type="{kind}" id="{fid}"{r}{d}{ac}>'
    return f'<div class="fld"><label for="{fid}">{escape(label)}{star}</label>{ctl}{h}</div>'
fld.n = 0

def checks(legend, opts):
    boxes = "".join(f'<label class="chk"><input type="checkbox"> {escape(o)}</label>' for o in opts)
    return f'<fieldset class="fld"><legend>{escape(legend)}</legend><div class="chks">{boxes}</div></fieldset>'

CAPTCHA = '<div class="captcha" aria-label="Spam protection placeholder"><i></i> Spam protection (e.g. Turnstile / reCAPTCHA)</div>'

def ok_state(msg):
    return (f'<div class="ok" role="status"><h3>Thank you!</h3><p>{msg}</p>'
            f'<button type="button" class="btn sm ghost" data-reset>Submit another</button></div>')

def hero_full(title, sub, ctas, label="Full-width background image / video", crumbs=None):
    c = f'<div class="crumbs">{crumbs}</div>' if crumbs else ""
    return f'''<section class="hero-full">{ph(label)}
  <div class="wrap"><div class="hero-card">{tag("Hero A · Full-width background")}{c}
    <h1>{title}</h1><p class="lede">{sub}</p><div class="btns">{ctas}</div></div></div></section>'''

def hero_split(title, sub, ctas, label="Visual (image / video)", crumbs=None):
    c = f'<div class="crumbs">{crumbs}</div>' if crumbs else ""
    return f'''<section class="wrap hero-split"><div>{tag("Hero B · Split screen")}{c}
    <h1>{title}</h1><p class="lede">{sub}</p><div class="btns">{ctas}</div></div>{ph(label)}</section>'''

def hero_text(title, sub, crumbs=None, extra=""):
    c = f'<div class="crumbs">{crumbs}</div>' if crumbs else ""
    return f'''<section class="hero-text"><div class="wrap">{tag("Hero C · Text-only (interior)")}{c}
    <h1>{title}</h1><p class="lede">{sub}</p>{extra}</div></section>'''

def crumbs(*parts):
    out = ['<a href="home.html">Home</a>']
    out += [escape(p) for p in parts]
    return " / ".join(out)


# ---------------------------------------------------------------- chrome
def review_bar(current):
    opts = "".join(
        f'<option value="{f}"{" selected" if f == current else ""}>{escape(t)}</option>'
        for f, t in PAGES)
    return f'''<div class="rv" role="region" aria-label="Wireframe review bar (not part of the site)"><div class="wrap">
  <span><b>SGS wireframes</b> · Phase 1 · due {DUE}</span>
  <span class="lg"><span><i class="sw" style="background:#fff"></i>Phase 1 (live)</span><span style="color:#8a8a8a"><i class="sw" style="background:#777"></i>Phase 2 / post-March (grayed)</span></span>
  <span class="sp"><label for="jump" class="sr">Jump to page</label><select id="jump">{opts}</select>
  <button type="button" id="notes-btn" aria-pressed="true">Annotations</button></span>
</div></div>'''

def header(current):
    lis = []
    for i, (group, blurb, kids) in enumerate(NAV):
        live = any(k[2] == 1 for k in kids)
        rows = []
        for label, href, phase, desc in kids:
            if phase == 1:
                cur = ' aria-current="page"' if href == current else ""
                rows.append(f'<li><a class="ml" href="{href}"{cur}><strong>{escape(label)}</strong><small>{escape(desc)}</small></a></li>')
            else:
                rows.append(f'<li><span class="ml off" aria-disabled="true" title="{PH_TITLE[phase]}"><strong data-ph="{PH_LABEL[phase]}">{escape(label)}</strong><small>{escape(desc)}</small></span></li>')
        gid = f"m-{group.lower()}"
        feat = ph("Featured image / promo slot", "feat")
        lis.append(f'''<li class="mi"><button class="mt{'' if live else ' off'}" aria-expanded="false" aria-controls="{gid}"{'' if live else ' title="All Plan pages arrive in Phase 2 (February)"'}>{group}</button>
  <div class="mega" id="{gid}"><div class="wrap mega-in"><div><h3>{group}</h3><p class="muted" style="font-size:14px">{blurb}</p></div>
  <ul>{''.join(rows)}</ul><div class="feat">{feat}</div></div></div></li>''')
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="hdr"><div class="wrap hdr-in">
  <a class="logo" href="home.html" aria-label="SGS — home">LOGO</a>
  <nav class="nav" id="primary-nav" aria-label="Primary"><ul class="menu">{''.join(lis)}</ul></nav>
  <a class="btn cta" href="#" title="Destination: Seating / Tickets landing page (Phase 2)">Buy Tickets</a>
  <button class="burger" aria-expanded="false" aria-controls="primary-nav"><span></span><b class="sr">Open menu</b></button>
</div></header>'''

def footer():
    cols = []
    for group, _, kids in NAV:
        items = "".join(f"<li>{link(l, h, p)}</li>" for l, h, p, _ in kids)
        cols.append(f"<div><h3>{group}</h3><ul>{items}</ul></div>")
    return f'''<footer class="ftr">
  <div class="wrap top">
    <div><h2>Join the newsletter</h2><p>Season announcements, ticket releases and ways to get involved.</p>
      <form class="inline-form" aria-label="Newsletter signup"><label class="sr" for="nl-f">Email address</label>
        <input type="email" id="nl-f" placeholder="Email address" autocomplete="email" required>
        <button class="btn" type="submit">Sign up</button>
        <div class="ok" role="status" style="flex-basis:100%;color:#111">You're on the list. Check your inbox to confirm.</div></form>
      {note("Newsletter list syncs to <b>Constant Contact</b>. Double opt-in + spam protection.")}</div>
    <div class="tix"><p style="margin-left:auto">Performances, dining and community under the trees.</p>
      <a class="btn" href="#" title="Destination: Seating / Tickets (Phase 2)">Buy Tickets</a></div>
  </div>
  <div class="wrap mid">
    <div class="fl"><a class="logo" href="home.html" aria-label="SGS — home">LOGO</a>
      <div class="social" aria-label="Social media">
        <a href="#" target="_blank" rel="noopener" aria-label="Instagram (opens in new window)">IG</a>
        <a href="#" target="_blank" rel="noopener" aria-label="Facebook (opens in new window)">FB</a>
        <a href="#" target="_blank" rel="noopener" aria-label="YouTube (opens in new window)">YT</a>
        <a href="#" target="_blank" rel="noopener" aria-label="TikTok (opens in new window)">TT</a>
      </div></div>
    {''.join(cols)}
  </div>
  <div class="wrap">{note("Footer sitemap mirrors the primary nav. Grayed items become links as each phase goes live. Social platforms TBD; all open in a new window.")}</div>
  <div class="wrap bot">
    <span>© 2027 SGS. All rights reserved.</span>
    <nav aria-label="Legal"><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms of Service</a>
      <button type="button" data-ck="prefs">Cookie Preferences</button></nav>
  </div>
</footer>
<div class="cookie" id="cookie" hidden role="region" aria-label="Cookie consent">
  <p>We use cookies to run this site and, with your permission, to measure traffic (Google Analytics). <a href="privacy.html#cookies">Learn more</a></p>
  <button class="btn sm ghost" type="button" data-ck="prefs">Preferences</button>
  <button class="btn sm ghost" type="button" data-ck="none">Reject non-essential</button>
  <button class="btn sm" type="button" data-ck="all">Accept all</button>
</div>
<dialog class="ck" id="ck-dlg" aria-labelledby="ck-h"><div class="in">
  <h2 id="ck-h" style="font-size:24px">Cookie preferences</h2>
  <p style="font-size:15px">Choose which cookies SGS may use. You can change this any time from the footer.</p>
  <div class="ck-row"><div><strong>Strictly necessary</strong><p>Required for the site and forms to work.</p></div><label class="sw2"><input type="checkbox" checked disabled aria-label="Strictly necessary (always on)"><span></span></label></div>
  <div class="ck-row"><div><strong>Analytics</strong><p>Google Analytics: anonymous traffic and performance.</p></div><label class="sw2"><input type="checkbox" data-opt aria-label="Analytics cookies"><span></span></label></div>
  <div class="ck-row"><div><strong>Marketing</strong><p>Newsletter and campaign measurement.</p></div><label class="sw2"><input type="checkbox" data-opt aria-label="Marketing cookies"><span></span></label></div>
  <div class="btns"><button class="btn" type="button" data-ck="save">Save choices</button><button class="btn ghost" type="button" data-ck="all">Accept all</button></div>
</div></dialog>'''

def page(fname, title, body, desc):
    html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} — SGS wireframe</title>
<meta name="claude:search" content="{escape(desc)}">
<link rel="stylesheet" href="assets/wf.css">
</head><body>
{review_bar(fname)}
{header(fname)}
<main id="main">
{body}
</main>
{footer()}
<script src="assets/wf.js"></script>
</body></html>
'''
    (OUT / fname).write_text(html)


# ================================================================ PAGES
def home():
    ann_cards = "".join(f'''<article class="card">{ph("Announcement image")}<div class="bd">
      <span class="kicker">{k}</span><h3>{t}</h3>{tx(2,"sm")}<div class="btns"><a class="btn sm ghost" href="#">Read more</a></div></div></article>'''
        for k, t in [("News", "Announcement headline"), ("Auditions", "Auditions are open"),
                     ("Community", "Meet-up announcement"), ("Partners", "Welcoming a new partner"),
                     ("Season", "Season announcement")])
    explore = [("Performances", None, 2), ("Dining", None, 2),
               ("Get Involved", "get-involved.html", 1), ("About Us", "vision-mission.html", 1)]
    wins = ""
    for label, href, phz in explore:
        if phz == 1:
            wins += f'<a class="win" href="{href}">{ph(label + " image")}<span class="lbl">{label} <span aria-hidden="true">→</span></span></a>'
        else:
            wins += f'<span class="win is-p2" aria-disabled="true" title="{PH_TITLE[phz]}">{ph(label + " image")}<span class="lbl">{label} <span class="chip p2">Phase 2</span></span></span>'
    body = f'''
<section class="reveal" id="reveal" aria-label="Opening">
  {note("<b>Scroll-through opening</b> (ref: medicinefestival.com feel). Full-bleed image/video panels part on scroll to expose the logo, then the hero copy and primary CTA settle in. Static fallback for reduced-motion users.")}
  <div class="reveal-stick">
    <div class="reveal-logo">LOGO</div>
    <div class="curtain l"><span>Opening image / video (left)</span></div>
    <div class="curtain r"><span>Opening image / video (right)</span></div>
    <div class="reveal-copy wrap"><h1>Hero headline</h1><p class="lede">One-line season tagline. Premiere season 2027.</p>
      <div class="btns" style="justify-content:center"><a class="btn" href="#" title="Destination: Seating / Tickets (Phase 2)">Buy Tickets</a><a class="btn ghost" href="#explore">Explore</a></div></div>
    <p class="reveal-hint">Scroll ↓</p>
  </div>
</section>

<section class="band" id="identity"><div class="wrap center">{tag("1 · Brand identity copy")}
  <p class="statement">Brand identity statement: an immersive outdoor evening of theatre, storytelling, dining and community.</p>
  {tx(3)}
</div></section>

<section class="band alt" id="announcements"><div class="wrap">{tag("2 · Announcements carousel (with links)")}
  <div data-car class="car-wrap"><div class="sec-head"><h2>Announcements</h2>
    <div class="car-ctl"><button type="button" data-prev aria-label="Previous announcements">←</button><button type="button" data-next aria-label="Next announcements">→</button></div></div>
    <div class="car" tabindex="0" aria-label="Announcements, use arrow keys to scroll">{ann_cards}</div></div>
  {note("Cards are CMS entries: image, label, headline, teaser, link (internal or external; external opens in a new window). Add, reorder, schedule, hide.")}
</div></section>

<section class="band dark" id="dates"><div class="wrap">{tag("3 · Performance dates / times / location banner")}
  <div class="facts"><div><div class="k">Dates</div><div class="v">Season dates TBD</div></div>
    <div><div class="k">Times</div><div class="v">Gates · Dining · Showtime</div></div>
    <div><div class="k">Location</div><div class="v">Venue name, town</div></div></div>
  <div class="btns"><span class="btn ghost off-btn" aria-disabled="true" title="{PH_TITLE[2]}">Getting There (Phase 2)</span><span class="btn ghost off-btn" aria-disabled="true" title="{PH_TITLE[2]}">Full schedule (Phase 2)</span></div>
</div></section>

<section class="band" id="tickets"><div class="wrap split">{ph("Ticket promo image")}<div>{tag("4 · Buy tickets")}
  <h2>Tickets for the 2027 season</h2>{tx(3)}
  <div class="btns"><a class="btn" href="#" title="Destination: Seating / Tickets (Phase 2)">Buy Tickets</a></div>
  {note("Links to the <b>Seating / Tickets</b> landing page (Phase 2) which integrates the ticket vendor (TBD). Until then this can point to a 'tickets on sale soon' state or the vendor directly.")}
</div></div></section>

<section class="band alt" id="video"><div class="wrap">{tag("5 · Video (added after launch)")}
  <div class="hidden-slot"><strong>Video block: hidden at launch</strong>Embedded video module (YouTube/Vimeo or hosted). Built now, toggled on in the CMS post-launch.</div>
</div></section>

<section class="band" id="newsletter"><div class="wrap split"><div>{tag("6 · Join the newsletter")}
  <h2>Be the first to know</h2><p>Ticket releases, auditions, volunteer calls and meet-ups.</p></div>
  <form class="form" aria-label="Newsletter signup">
    <div class="row2">{fld("First name")}{fld("Email address", "email", True)}</div>
    <label class="chk"><input type="checkbox" required> I agree to receive emails from SGS. Unsubscribe any time.</label>
    <div><button class="btn" type="submit">Sign up</button></div>
    {ok_state("You're on the list. Check your inbox to confirm your subscription.")}
  </form>
</div></section>

<section class="band alt" id="explore"><div class="wrap">{tag("7 · Explore panel (window links)")}
  <div class="sec-head"><h2>Explore</h2></div>
  <div class="grid g4">{wins}</div>
  {note("Performances and Dining tiles are grayed until their Phase 2 pages go live. About Us → Vision &amp; Mission.")}
</div></section>

<section class="band" id="gallery"><div class="wrap">{tag("8 · Gallery of photos & videos (added after launch)")}
  <div class="hidden-slot"><strong>Gallery strip: hidden at launch</strong>Horizontal photo/video strip linking to the Gallery page (post-March template).</div>
</div></section>

<section class="band dark" id="convert"><div class="wrap center">{tag("Bottom conversion banner")}
  <h2>Join us under the trees in 2027</h2><p>Theatre, storytelling, dining and community, all in one evening outdoors.</p>
  <div class="btns" style="justify-content:center"><a class="btn" href="#" title="Destination: Seating / Tickets (Phase 2)">Buy Tickets</a><a class="btn ghost" href="get-involved.html">Get Involved</a></div>
</div></section>
<div class="wrap">{note("<b>Homepage sections are modular:</b> the order of sections 1–8 can be changed or any section hidden from the CMS without a developer.")}</div>
'''
    page("home.html", "Homepage", body,
         "Lo-fi grayscale wireframe of the SGS homepage: scroll-reveal opening, brand copy, announcements carousel, dates banner, tickets, newsletter, explore panel and conversion banner.")


def get_involved():
    sub = [("vote", "Vote"), ("audition", "Audition"), ("work", "Work"), ("volunteer", "Volunteer"),
           ("donate", "Donate"), ("meetups", "Meet-ups"), ("tickets", "Tickets")]
    subnav = "".join(f'<a href="#{i}">{l}</a>' for i, l in sub)
    prods = "".join(f'''<article class="card">{ph("Production image")}<div class="bd"><span class="kicker">Under consideration</span>
      <h3>Production title {n}</h3>{tx(2,"sm")}<span class="chip">Family</span></div></article>''' for n in "ABC")
    roles = "".join(f"<details><summary>{r}</summary><div class='ans'>{tx(3,'sm')}</div></details>" for r in
                    ["Role / track title", "Role / track title", "Storyteller presenters"])
    jobs = "".join(f"<details><summary>{r} <span class='chip'>Seasonal</span></summary><div class='ans'>{tx(3,'sm')}<p class='muted'>Dates · Hours · Pay / stipend</p></div></details>" for r in
                   ["Position title (production)", "Position title (front of house)", "Position title (operations)"])
    vols = "".join(f'<article class="card"><div class="bd"><h3>{r}</h3>{tx(2,"sm")}</div></article>' for r in
                   ["Front of house & ushers", "Hospitality & dining", "Set-up & strike", "Community outreach"])
    meet = "".join(f'''<div class="event"><div class="date"><small>Mon</small>00</div><div><h3>Meet-up title</h3>
      <p class="muted" style="margin:0 0 6px">Time · Location</p>{tx(1,"sm")}<a href="#">Details</a></div></div>''' for _ in range(3))

    def apply_form(kind, extra):
        return f'''<form class="form" aria-label="{kind} signup">
  <h3>{kind} signup</h3>
  <div class="row2">{fld("First name", req=True)}{fld("Last name", req=True)}</div>
  <div class="row2">{fld("Email", "email", True)}{fld("Phone", "tel")}</div>
  {extra}
  {fld("Tell us about yourself", "textarea")}
  {fld("Resume", "file", hint="Optional for volunteers")}
  <label class="chk"><input type="checkbox"> Sign me up for the SGS newsletter</label>
  {CAPTCHA}
  <div><button class="btn" type="submit">Submit</button></div>
  {ok_state("We've received your submission and emailed you a confirmation. Our team will be in touch.")}
</form>'''

    body = f'''
{hero_split("Get Involved", "Vote on productions, audition, work or volunteer with us, support our non-profit partner and meet the community.",
            '<a class="btn" href="#vote">Vote now</a><a class="btn ghost" href="#audition">Audition</a>', crumbs=crumbs("Explore", "Get Involved"))}
<nav class="subnav" aria-label="On this page"><div class="wrap">{subnav}</div></nav>
<div class="wrap">{note("Sticky in-page navigation: each area is an anchored section so visitors reach any one within two clicks from the main nav.")}</div>

<section class="band" id="vote"><div class="wrap">{tag("Feature grid + external form link")}
  <div class="sec-head"><div><h2>Vote for this year's productions</h2><p>Help choose what we stage next. Voting closes [date].</p></div>
    <a class="btn" href="#" target="_blank" rel="noopener">Cast your vote</a></div>
  <div class="grid g3">{prods}</div>
  {note("Voting via <b>Google Form</b> (opens in new window) or a native one-vote-per-email poll stored in Supabase. Decision needed.")}
</div></section>

<section class="band alt" id="audition"><div class="wrap split" style="align-items:start"><div>{tag("Info + accordion + signup form")}
  <h2>Audition for roles</h2><p>Audition dates, how it works and what to prepare.</p>{tx(3)}
  <div class="acc">{roles}</div></div>
  {apply_form("Audition", fld("Role(s) of interest", "select", True, opts=["Any role", "Role / track A", "Role / track B", "Storyteller"]) + fld("Headshot", "file"))}
</div></section>

<section class="band" id="work"><div class="wrap split" style="align-items:start"><div>{tag("Open positions (accordion) + signup form")}
  <h2>Work with us</h2><p>Paid seasonal positions across production, front of house and operations.</p>
  <div class="acc">{jobs}</div></div>
  {apply_form("Job application", fld("Position", "select", True, opts=["Position (production)", "Position (front of house)", "Position (operations)", "General interest"]))}
</div></section>

<section class="band alt" id="volunteer"><div class="wrap">{tag("Feature grid + signup form")}
  <h2>Volunteer</h2><p>Give a few evenings, meet great people and see the show come together.</p>
  <div class="grid g4" style="margin-bottom:32px">{vols}</div>
  <div style="max-width:760px">{apply_form("Volunteer", checks("Areas of interest", ["Front of house", "Hospitality & dining", "Set-up & strike", "Outreach"]) + checks("Availability", ["Weekdays", "Weekends", "Evenings", "Whole season"]))}</div>
  {note("Audition, Work and Volunteer share one form component with different fields. Submissions write to Supabase (uploads to Storage), trigger a confirmation email to the applicant and a notification to the right team inbox.")}
</div></section>

<section class="band dark" id="donate"><div class="wrap split">{ph("Donate image")}<div>{tag("CTA band, external link")}
  <h2>Donate</h2><p>Support SGS through our non-profit partner organization.</p>
  <div class="btns"><a class="btn" href="#" target="_blank" rel="noopener">Donate via our non-profit partner</a></div>
  <p style="font-size:14px;opacity:.8;margin-top:12px">Opens the partner's donation page in a new window.</p></div></div></section>

<section class="band" id="meetups"><div class="wrap side"><div>{tag("Announcement list")}<h2>Meet-ups</h2><p>Community gatherings, info sessions and open rehearsals.</p></div>
  <div>{meet}</div></div></section>

<section class="band alt" id="tickets"><div class="wrap center">{tag("CTA band")}
  <h2>Ready to join us?</h2><p>Get your tickets for the 2027 season.</p>
  <div class="btns" style="justify-content:center"><a class="btn" href="#" title="Destination: Seating / Tickets (Phase 2)">Buy Tickets</a></div></div></section>
'''
    page("get-involved.html", "Get Involved", body,
         "Lo-fi wireframe of the SGS Get Involved page: voting, auditions, jobs and volunteer signup forms with resume upload, donate link, meet-ups and tickets call to action.")


def partners():
    tiers = [("egt", "EGT", "lg", 3), ("egp", "EGP", "lg", 4), ("foeg", "FoEG", "", 6),
             ("sponsors", "Sponsors", "", 8), ("grants", "Grants", "", 4),
             ("patrons", "Patrons", "sm", 0), ("donors", "Donors", "sm", 0)]
    subnav = "".join(f'<a href="#{i}">{l}</a>' for i, l, _, _ in tiers)
    secs = ""
    for i, (sid, name, size, n) in enumerate(tiers):
        alt = " alt" if i % 2 else ""
        if n:
            logos = "".join(f'<a href="#" target="_blank" rel="noopener" aria-label="Partner name (opens in new window)">{ph("Logo", "logo")}</a>' for _ in range(n))
            content = f'<div class="logos {size}">{logos}</div>'
        else:
            names = "".join("<li>Name / organization</li>" for _ in range(12))
            content = f'<ul class="names">{names}</ul>'
        secs += f'''<section class="band{alt}" id="{sid}"><div class="wrap side"><div><h2>{name}</h2>{tx(3,"sm")}<a href="#" target="_blank" rel="noopener">Learn more</a></div>
  <div>{content}</div></div></section>'''
    body = f'''
{hero_text("Partners & Supporters", "SGS is made possible by the partners, funders and neighbours below. Thank you.", crumbs("Explore", "Partners & Supporters"))}
<nav class="subnav" aria-label="Sponsorship levels"><div class="wrap">{subnav}</div></nav>
<div class="wrap">{note("<b>Every element on this page is CMS-editable:</b> each level's heading, copy, link and its logos (logo, name, URL, alt text). Levels can be added, reordered or hidden; partners can be moved between levels. Logo links open in a new window. Patrons and Donors default to name lists, and logos can be switched on per level.")}</div>
{secs}
<section class="band dark"><div class="wrap split"><div><h2>Become a partner</h2><p>Sponsorship, grants and giving opportunities for the 2027 season.</p></div>
  <div class="btns" style="justify-content:flex-end"><a class="btn" href="contact.html">Contact us</a></div></div></section>
'''
    page("partners.html", "Partners & Supporters", body,
         "Lo-fi wireframe of the SGS Partners and Supporters page: sponsorship levels EGT, EGP, FoEG, Sponsors, Grants, Patrons and Donors with logo grids, name lists and a contact call to action.")


def vision():
    vals = "".join(f'<article class="card">{ph("Image")}<div class="bd"><h3>Value / pillar {n}</h3>{tx(2,"sm")}</div></article>' for n in range(1, 4))
    body = f'''
{hero_full("Vision & Mission", "A short framing line about why SGS exists.", "", crumbs=crumbs("About", "Vision & Mission"))}
<section class="band"><div class="wrap split">{ph("Vision image")}<div>{tag("Image + header + copy")}<span class="kicker">Our vision</span>
  <h2>Vision headline</h2>{tx(5)}</div></div></section>
<section class="band alt"><div class="wrap split rev">{ph("Mission image")}<div>{tag("Image + header + copy (reversed)")}<span class="kicker">Our mission</span>
  <h2>Mission headline</h2>{tx(5)}</div></div></section>
<section class="band"><div class="wrap">{tag("Pull statement")}<p class="statement">A single sentence that sums up the mission, set large.</p></div></section>
<section class="band alt"><div class="wrap">{tag("Feature grid")}<h2>What guides us</h2><div class="grid g3">{vals}</div></div></section>
<section class="band dark"><div class="wrap split"><div><h2>Be part of the story</h2><p>Meet the team behind SGS or find a way to get involved.</p></div>
  <div class="btns" style="justify-content:flex-end"><a class="btn" href="get-involved.html">Get Involved</a><a class="btn ghost" href="team.html">Our Team</a></div></div></section>
<div class="wrap">{note("Built entirely from modules (image, header, paragraph copy). The team can add, remove or reorder blocks and swap the left/right image placement.")}</div>
'''
    page("vision-mission.html", "Vision & Mission", body,
         "Lo-fi wireframe of the SGS Vision and Mission page: full-width hero, alternating image and text blocks for vision and mission, a pull statement and a values grid.")


def team():
    def person():
        return f'''<article class="card person">{ph("Headshot", "sq")}<div class="bd">
  <h3>First Last</h3><span class="ttl">Position title</span>
  <details><summary>Read bio</summary>{tx(4,"sm")}</details>
  <span class="mail">name@sgs-domain.org</span></div></article>'''
    body = f'''
{hero_text("Our Team", "The executive and administrative team bringing SGS to life.", crumbs("About", "Our Team"))}
<section class="band"><div class="wrap">{tag("People grid · group 1")}<h2>Executive team</h2><div class="grid g4">{"".join(person() for _ in range(4))}</div></div></section>
<section class="band alt"><div class="wrap">{tag("People grid · group 2")}<h2>Administration</h2><div class="grid g4">{"".join(person() for _ in range(4))}</div></div></section>
<div class="wrap">{note("Each person: headshot, name, title, bio (expandable), contact email (shown as text and as a link). Positions and groups can be added and reordered in the CMS as the company grows.")}</div>
<section class="band dark"><div class="wrap split"><div><h2>Want to work with us?</h2><p>See open positions and volunteer roles.</p></div>
  <div class="btns" style="justify-content:flex-end"><a class="btn" href="get-involved.html#work">Open positions</a><a class="btn ghost" href="contact.html">Contact us</a></div></div></section>
'''
    page("team.html", "Our Team", body,
         "Lo-fi wireframe of the SGS Our Team page: grids of people cards with headshot, name, title, expandable bio and contact email, grouped into executive and administration.")


def contact():
    types = ["General question", "Tickets & box office", "Partnerships & sponsorship", "Press & media",
             "Get involved (auditions, jobs, volunteering)", "Accessibility", "Other"]
    route = "".join(f"<tr><td>{t}</td><td>inbox@… (TBD)</td></tr>" for t in types)
    body = f'''
{hero_text("Contact Us", "Questions, ideas or partnership inquiries: we'd love to hear from you.", crumbs("About", "Contact Us"))}
<section class="band"><div class="wrap split split-form">
  <div>{tag("Inquiry form")}
  <form class="form" aria-label="Contact inquiry">
    <div class="row2">{fld("First name", req=True)}{fld("Last name", req=True)}</div>
    <div class="row2">{fld("Email", "email", True)}{fld("Phone", "tel")}</div>
    {fld("What is this about?", "select", True, opts=types, hint="Routes your message to the right person.")}
    {fld("Subject", req=True)}
    {fld("Message", "textarea", True)}
    <label class="chk"><input type="checkbox"> Also sign me up for the SGS newsletter</label>
    {CAPTCHA}
    <p class="muted" style="font-size:13px;margin:0">By submitting you agree to our <a href="privacy.html">Privacy Policy</a>.</p>
    <div><button class="btn" type="submit">Send message</button></div>
    {ok_state("Thanks, your message is on its way. A copy has been emailed to you and we aim to reply within 2 business days.")}
  </form>
  {note("<b>Routing logic:</b> submission → Supabase table → email to the inbox mapped to the inquiry type + auto-reply to sender. Newsletter checkbox → Constant Contact.<table class='rt'><tr><th>Inquiry type</th><th>Routes to</th></tr>" + route + "</table>")}
  </div>
  <aside style="display:grid;gap:24px">
    <div class="card"><div class="bd"><h3>Reach us directly</h3>
      <p><strong>Email</strong><br>info@sgs-domain.org</p><p><strong>Phone</strong><br>(000) 000-0000</p>
      <p><strong>Mailing address</strong><br>Street address<br>Town, State ZIP</p></div></div>
    <div class="card"><div class="bd"><h3>Follow along</h3><p>Social links (open in a new window).</p>
      <div class="btns" style="margin-top:6px"><a class="btn sm ghost" href="#" target="_blank" rel="noopener">Instagram</a><a class="btn sm ghost" href="#" target="_blank" rel="noopener">Facebook</a></div></div></div>
    <div class="card"><div class="bd"><h3>Newsletter</h3><p>Season news straight to your inbox.</p>
      <form class="inline-form" aria-label="Newsletter signup"><label class="sr" for="nl-c">Email address</label><input type="email" id="nl-c" placeholder="Email address" required><button class="btn" type="submit">Sign up</button>
      <div class="ok" role="status" style="flex-basis:100%">You're on the list.</div></form></div></div>
    <div class="card is-p2"><div class="bd"><h3>Visiting us?</h3><p>Directions, parking and accessibility.</p>
      <div><span class="chip p2">Getting There: Phase 2</span></div></div></div>
  </aside>
</div></section>
'''
    page("contact.html", "Contact Us", body,
         "Lo-fi wireframe of the SGS Contact Us page: inquiry form with routing by inquiry type, spam protection and newsletter opt-in, plus direct contact details and a newsletter signup.")


def legal(fname, title, intro, sections, desc):
    toc = "".join(f'<li><a href="#{sid}">{escape(h)}</a></li>' for sid, h, _ in sections)
    body_secs = "".join(f'<section id="{sid}"><h2>{escape(h)}</h2>{extra}{tx(5)}{tx(3)}</section>' for sid, h, extra in sections)
    body = f'''
{hero_text(title, intro, crumbs(title), '<p class="muted">Last updated: [date]</p>')}
<section class="band"><div class="wrap side">
  <nav class="toc" aria-label="Contents"><strong style="display:block;margin-bottom:8px">Contents</strong><ol>{toc}</ol></nav>
  <div class="legal">{note("Long-form rich-text page, edited in the CMS. Final copy supplied by SGS / counsel. Sticky contents list on desktop; collapses above the text on mobile.")}{body_secs}</div>
</div></section>
'''
    page(fname, title, body, desc)


def privacy():
    legal("privacy.html", "Privacy Policy", "How SGS collects, uses and protects your information.", [
        ("collect", "Information we collect", ""),
        ("use", "How we use your information", ""),
        ("cookies", "Cookies & analytics", '<p><button class="btn sm ghost" type="button" data-ck="prefs">Manage cookie preferences</button></p>'),
        ("newsletter", "Newsletter & email", ""),
        ("forms", "Forms & uploaded files", ""),
        ("tickets", "Ticket purchases (third party)", ""),
        ("links", "Third-party links", ""),
        ("retention", "Data retention & security", ""),
        ("rights", "Your choices & rights", ""),
        ("children", "Children's privacy", ""),
        ("changes", "Changes to this policy", ""),
        ("contact", "Contact us", '<p><a href="contact.html">Contact SGS</a></p>'),
    ], "Lo-fi wireframe of the SGS Privacy Policy page: text-only header, sticky contents list and long-form legal sections including cookies and analytics.")


def terms():
    legal("terms.html", "Terms of Service", "The terms that apply when you use the SGS website.", [
        ("acceptance", "Acceptance of terms", ""),
        ("use", "Use of the site", ""),
        ("tickets", "Tickets & purchases", ""),
        ("submissions", "Your submissions & uploads", ""),
        ("ip", "Intellectual property", ""),
        ("links", "External links", ""),
        ("disclaimer", "Disclaimers", ""),
        ("liability", "Limitation of liability", ""),
        ("law", "Governing law", ""),
        ("changes", "Changes to these terms", ""),
        ("contact", "Contact us", '<p><a href="contact.html">Contact SGS</a></p>'),
    ], "Lo-fi wireframe of the SGS Terms of Service page: text-only header, sticky contents list and long-form legal sections.")


def not_found():
    body = f'''
<section class="nf"><div class="wrap">{tag("Custom 404")}
  <div class="big" aria-hidden="true">404</div>
  <h1>This page wandered off the trail</h1>
  <p class="lede" style="margin-inline:auto">The page you're looking for doesn't exist or has moved.</p>
  <div class="btns" style="justify-content:center"><a class="btn" href="home.html">Back to home</a><a class="btn ghost" href="#" title="Destination: Seating / Tickets (Phase 2)">Buy Tickets</a><a class="btn ghost" href="contact.html">Contact us</a></div>
  {note("Served for any unknown URL with a real 404 status. Keeps the full header and footer so visitors can navigate on.")}
</div></section>'''
    page("404.html", "Page not found", body,
         "Lo-fi wireframe of the SGS custom 404 error page with links back to home, tickets and contact.")


def components():
    faq = "".join(f"<details><summary>Question {n}?</summary><div class='ans'>{tx(3,'sm')}<a href='#'>Answer can include links</a></div></details>" for n in range(1, 5))
    quotes = "".join(f'<div class="quote"><div class="q" aria-hidden="true">“</div>{tx(3)}<strong>Name</strong><div class="muted">Role / context</div></div>' for _ in range(4))
    body = f'''
{hero_text("Hero + module library", "Reusable building blocks for every page. The CMS lets the team mix and match these to build new pages.", crumbs("Components"))}
<section class="band tight"><div class="wrap"><h2>Hero section framework</h2><p>Three hero templates. Every page starts with one.</p></div></section>
{hero_full("Hero A: full-width background", "Image or video background with headline, subhead and up to two buttons. Used on Home and feature pages.", '<a class="btn" href="#">Primary CTA</a><a class="btn ghost" href="#">Secondary</a>')}
{hero_split("Hero B: split screen", "Text left, visual right; stacks on mobile with the visual first.", '<a class="btn" href="#">Primary CTA</a>')}
{hero_text("Hero C: text-only", "Minimal header for interior and utility pages (legal, team, contact).", crumbs("Section", "Page"))}

<section class="band alt"><div class="wrap">{tag("Module · Feature grid")}<h2>Feature grid</h2>
  <div class="grid g3">{"".join(f'<article class="card">{ph("Image")}<div class="bd"><h3>Feature title</h3>{tx(2,"sm")}<div class="btns"><a class="btn sm ghost" href="#">Link</a></div></div></article>' for _ in range(3))}</div>
  {note("2, 3 or 4 columns; image optional.")}</div></section>

<section class="band"><div class="wrap">{tag("Module · Testimonial slider")}
  <div data-car class="car-wrap"><div class="sec-head"><h2>Testimonial slider</h2><div class="car-ctl"><button type="button" data-prev aria-label="Previous">←</button><button type="button" data-next aria-label="Next">→</button></div></div>
  <div class="car" tabindex="0" aria-label="Testimonials">{quotes}</div></div>
  {note("Populated only with real, approved quotes after the premiere season.")}</div></section>

<section class="band alt"><div class="wrap">{tag("Module · Logo bar")}<h2>Logo bar</h2>
  <div class="grid g6">{"".join(ph("Logo", "logo") for _ in range(6))}</div></div></section>

<section class="band"><div class="wrap side"><div>{tag("Module · Accordion FAQ")}<h2>Accordion</h2><p>Add, reorder, link inside answers.</p></div><div class="acc">{faq}</div></div></section>

<section class="band alt"><div class="wrap">{tag("Module · Statistics callout")}<h2>Statistics callout</h2>
  <div class="stats">{"".join('<div><div class="n">00</div><div>Stat label</div></div>' for _ in range(4))}</div>
  {note("Figures entered by the team; shown as 00 until real numbers exist.")}</div></section>

<section class="band"><div class="wrap">{tag("Module · Embedded video")}<h2>Embedded video</h2><div style="max-width:900px">{ph("Video embed (16:9)", "vid")}</div>
  {note("Lazy-loaded: poster image first, player on click (protects page speed).")}</div></section>

<section class="band alt"><div class="wrap">{tag("Module · Image + text")}<div class="split">{ph("Image")}<div><h2>Image + text</h2>{tx(4)}<div class="btns"><a class="btn" href="#">Button</a></div></div></div></div></section>

<section class="band"><div class="wrap">{tag("Module · Hidden / scheduled slot")}<div class="hidden-slot"><strong>Hidden module</strong>Any module can be built now and hidden until it's ready (e.g. Video, Gallery, Press).</div></div></section>

<section class="band dark"><div class="wrap center">{tag("Module · CTA band")}<h2>Call-to-action band</h2><p>Short supporting line.</p>
  <div class="btns" style="justify-content:center"><a class="btn" href="#">Primary</a><a class="btn ghost" href="#">Secondary</a></div></div></section>
'''
    page("components.html", "Hero + module library", body,
         "Lo-fi wireframe library for the SGS site: three hero templates and reusable modules such as feature grid, testimonial slider, logo bar, accordion, statistics, video and CTA band.")


def cover():
    def tree_item(label, href, phase, desc):
        if phase == 1:
            return f'<li><a href="{href}"><strong>{escape(label)}</strong></a> <span class="muted">· {escape(desc)}</span></li>'
        return f'<li class="off" title="{PH_TITLE[phase]}"><strong>{escape(label)}</strong> <span class="chip p2">{PH_LABEL[phase]}</span></li>'
    cols = "".join(
        f'<div class="card"><div class="bd"><h3>{g.upper()}</h3><ul style="padding-left:18px;margin:0;display:grid;gap:8px">{"".join(tree_item(*k) for k in kids)}</ul></div></div>'
        for g, _, kids in NAV)
    util = [("Homepage", "home.html", 1, "Opening reveal + 8 modular sections"),
            ("Terms of Service", "terms.html", 1, "Legal"), ("Cookie Preferences", "#", 1, "Banner + dialog (footer link)"),
            ("404 Error", "404.html", 1, "Custom not-found"), ("Hero + module library", "components.html", 1, "Building blocks")]
    util_html = "".join(tree_item(*u) for u in util).replace('href="#"', 'href="#" data-ck="prefs"')
    body = f'''
<section class="hero-text"><div class="wrap">
  <span class="kicker">Sycamore Grove · SGS · Website wireframes</span>
  <h1>Phase 1 site skeleton</h1>
  <p class="lede">Low-fidelity, brand-neutral wireframes for the January deliverable ({DUE}). Phase 1 pages are built and linked in black. Phase 2 (February) and post-March pages appear in the navigation as grayed names only.</p>
  <div class="btns"><a class="btn" href="home.html">Start at the homepage</a><a class="btn ghost" href="components.html">Hero + module library</a></div>
</div></section>

<section class="band"><div class="wrap">
  <div class="sec-head"><h2>Sitemap &amp; phase key</h2>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><span class="chip">Phase 1 · January (built)</span><span class="chip p2">Phase 2 · Feb (grayed)</span><span class="chip p2">Post-March template (grayed)</span></div></div>
  <div class="grid g4">{cols}<div class="card"><div class="bd"><h3>GLOBAL / UTILITY</h3><ul style="padding-left:18px;margin:0;display:grid;gap:8px">{util_html}</ul></div></div></div>
</div></section>

<section class="band alt"><div class="wrap grid g2" style="gap:40px">
  <div><h2>Global layout (every page)</h2>
    <ul style="display:grid;gap:8px;padding-left:18px">
      <li>Header: logo placeholder → Home, Plan / Explore / About mega-menus, persistent <b>Buy Tickets</b> button.</li>
      <li>Sticky on scroll; collapses to an accessible hamburger menu at tablet/mobile widths (≤ 960px).</li>
      <li>Hero framework: full-width background (A), split screen (B), text-only (C).</li>
      <li>Modular content blocks: feature grid, testimonial slider, logo bar, accordion, statistics, embedded video, CTA band.</li>
      <li>Footer: newsletter signup, Buy Tickets, multi-column sitemap, social icons, Privacy · Terms · Cookie Preferences, © notice.</li>
      <li>External links and PDFs open in a new window (marked ↗).</li>
    </ul></div>
  <div><h2>Built in to the skeleton</h2>
    <ul style="display:grid;gap:8px;padding-left:18px">
      <li>Mobile-first, responsive at desktop, tablet and phone widths.</li>
      <li>WCAG 2.1 AA groundwork: skip link, keyboard menus (Esc closes), visible focus, labelled form fields, 44px targets, reduced-motion fallback.</li>
      <li>Forms: Supabase storage + email routing, resume uploads, spam protection, success states.</li>
      <li>Newsletter → Constant Contact. Analytics → Google Analytics behind cookie consent.</li>
      <li>Every section is CMS-editable and can be reordered or hidden.</li>
      <li>Blue notes are the annotation layer; toggle them with <b>Annotations</b> in the top bar.</li>
    </ul></div>
</div></section>

<section class="band"><div class="wrap"><h2>Open questions for SGS</h2>
  <div class="acc">
    <details><summary>Where should Buy Tickets point before the Tickets page (Phase 2) exists?</summary><div class="ans"><p>Options: straight to the ticket vendor, a "tickets on sale soon" holding state with newsletter signup, or hide until February.</p></div></details>
    <details><summary>Voting: Google Form link or a native poll?</summary><div class="ans"><p>A Google Form is fastest; a native poll keeps visitors on site and stores votes in Supabase.</p></div></details>
    <details><summary>Partner levels EGT / EGP / FoEG: full names and order?</summary><div class="ans"><p>Shown as abbreviations from the RFP. Confirm the display names and the ranking.</p></div></details>
    <details><summary>Inquiry types and destination inboxes for the contact form</summary><div class="ans"><p>The routing table on Contact Us is a starting proposal.</p></div></details>
    <details><summary>Social platforms to include in the footer</summary><div class="ans"><p>Placeholders: Instagram, Facebook, YouTube, TikTok.</p></div></details>
  </div></div></section>
'''
    page("index.html", "Sitemap & phase key", body,
         "Cover page for the SGS Phase 1 website wireframes: sitemap with phase key, global layout notes and open questions. Phase 1 pages link to clickable lo-fi grayscale wireframes.")


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for fn in (cover, home, get_involved, partners, vision, team, contact, privacy, terms, not_found, components):
        fn()
    print("built:", sorted(p.name for p in OUT.glob("*.html")))
