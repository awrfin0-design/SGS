"""Scrolly Telling homepage, rebuilt from the 12/11/26 call notes.

Every PDF "beat" is one scene of a single sticky canvas. The canvas morphs between
consecutive VISIBLE beats, in whatever order the Beat editor sets, so beats can be
reordered, hidden and replayed live. Imported by make_deliverables.py.
"""
from pathlib import Path

HERE = Path(__file__).parent
NIGHTS = [("Mon", "July 12", "Story A", "Family"), ("Tue", "July 13", "Story B", "Adult"), ("Wed", "July 14", "Story C", "Family"),
          ("Thu", "July 15", "Story D", "Adult"), ("Fri", "July 16", "Story E", "Family"), ("Sat", "July 17", "Story F", "Adult"),
          ("Sun", "July 18", "Story A", "Family")]
EXPLORE = [("Performances", "performances.html", 1), ("Food &amp; Beverage", "dining.html", 1), ("Get Involved", "get-involved.html", 1),
           ("Vision &amp; Mission", "vision-mission.html", 1), ("Our Team", "team.html", 1), ("Partners &amp; Supporters", "partners.html", 1),
           ("East Goshen", "east-goshen.html", 1), ("Gallery of Photos &amp; Videos", "gallery.html", 1), ("Press", "press.html", 1)]
PAL = [  # sky top, sky bottom, sun, hill far, hill mid, hill near, ink, name
    ("#ffcf9e", "#ff8a6b", "#fff3c4", "#e0705c", "#c4524a", "#8f3a3d", "#2a0f12", "Coral dawn"),
    ("#120b3a", "#4b2a8c", "#e9e4ff", "#3a2478", "#2a1a5c", "#160d36", "#f1ecff", "Violet night"),
    ("#e3f0c9", "#a9cf8f", "#fffbe0", "#7fae6c", "#5d8f54", "#3b6440", "#14280f", "Sage meadow"),
    ("#2a0508", "#7a1020", "#ffd2c2", "#5a0d18", "#430a12", "#24050a", "#ffe9e4", "Crimson"),
    ("#ffe28a", "#ffb03b", "#fff7d6", "#e8902e", "#c86f22", "#8a4614", "#2b1704", "Golden hour"),
    ("#03161c", "#0e4a55", "#d6fbff", "#0c3a43", "#082a31", "#03161b", "#e4fbff", "Midnight teal"),
    ("#f3dcf4", "#d7a3d9", "#fff4fb", "#b981bc", "#93629a", "#634168", "#2a102c", "Lavender dusk"),
]
LOCK = '<span class="lock" aria-hidden="true"></span>'


def overlay():
    def tile(i, t):
        name, href, live = t
        x = [-2, -1, 0, 1, 2, -1.5, -.5, .5, 1.5][i]
        y = 300 if i < 5 else 590
        st = f'left:{620 + x * 220 - 95:.0f}px;top:{y - 115}px'
        inner = f'<span class="tn">{name}{"" if live else LOCK}</span>{"" if live else "<small>Coming soon</small>"}'
        return (f'<a class="xt" data-i="{i}" href="{href}" style="{st}">{inner}</a>' if live else
                f'<span class="xt off" data-i="{i}" style="{st}" title="Hidden until it goes live">{inner}</span>')

    def card(i, n):
        d, dt, story, aud = n
        play = "Play Two" if aud == "Adult" else "Play One"
        tag = "Adult · mature content" if aud == "Adult" else "Family · general audience"
        return f'''<article class="pc" data-i="{i}" data-aud="{aud}" tabindex="-1">
  <div class="pc-in">
    <div class="pc-f"><span class="pc-tag {aud.lower()}">{aud}</span><div class="pc-img"></div><b class="pc-d">{d} · {dt}</b><span class="pc-t">{play}</span><small>Title TBA · pre-show {story}</small><span class="pc-hint">Tap to flip</span></div>
    <div class="pc-b"><span class="pc-tag {aud.lower()}">{tag}</span><b class="pc-d">{d}, {dt}, 2027</b>
      <ul><li><span>Doors &amp; Foodie Village</span><b>5:00 / 5:30</b></li><li><span>Opening act · {story}</span><b>7:30</b></li><li><span>{play}</span><b>8:00–10:30</b></li></ul>
      <a class="btn sm" href="checkout.html">Buy Tickets</a><span class="lk">Performance details{LOCK}</span></div>
  </div></article>'''

    def slide(i, n):
        d, dt, story, aud = n
        t, b, sun, h1, h2, h3, ink, name = PAL[i]
        play = "Play Two" if aud == "Adult" else "Play One"
        tag = "Adult · mature content" if aud == "Adult" else "Family · general audience"
        stars = "".join(f'<circle cx="{(k * 97) % 1600}" cy="{(k * 53) % 420}" r="{1 + k % 3 * .6}" fill="{sun}" class="tw" style="animation-delay:{k % 7 * .4}s"/>' for k in range(40)) if aud == "Adult" else ""
        hill = lambda y, a, f, ph, c, cls: f'<path class="{cls}" fill="{c}" d="M-200 1000 L-200 {y} ' + " ".join(f"L{x} {y - a * __import__('math').sin(x * f + ph):.0f}" for x in range(-200, 1801, 40)) + ' L1800 1000Z"/>'
        return f'''<article class="ps" data-i="{i}" data-aud="{aud}" style="--pk:{ink};--pb:{b}" aria-label="{d} {dt}">
  <svg class="ps-sky" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="g{i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{t}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs>
    <rect width="1600" height="900" fill="url(#g{i})"/>{stars}
    <circle class="ps-sun" cx="{1250 - i * 35}" cy="{190 + (i % 3) * 25}" r="{80 if aud == "Family" else 54}" fill="{sun}"/>
    {hill(640, 60, .004, i, h1, "hl1")}{hill(720, 45, .007, i * 2, h2, "hl2")}{hill(800, 35, .011, i * 3, h3, "hl3")}
  </svg>
  <div class="ps-c">
    <span class="ps-tag">{tag}</span>
    <p class="ps-d">{d} · {dt}, 2027</p>
    <h3 class="ps-t">{play}</h3>
    <p class="ps-s">Title TBA · pre-show storyteller {story} · <i>{name}</i></p>
    <ul class="ps-run"><li><b>5:00 / 5:30</b>Doors &amp; Foodie Village</li><li><b>7:30</b>Opening act · {story}</li><li><b>8:00–10:30</b>{play}</li></ul>
    <div class="row"><a class="btn" href="checkout.html">Buy Tickets</a><span class="ps-lk">Performance details{LOCK}</span></div>
  </div>
</article>'''

    return f'''<div class="pfull b" data-b="plays" id="pfull">
  <div class="pf-track" id="pcar">{"".join(slide(i, n) for i, n in enumerate(NIGHTS))}</div>
  <div class="pf-top"><b>Seven nights, two plays</b><div class="chips" role="group" aria-label="Filter nights"><button class="chip on" data-f="all">All 7</button><button class="chip" data-f="Adult">Adult · 3</button><button class="chip" data-f="Family">Family · 4</button></div></div>
  <div class="pf-bot"><button class="pf-ar" id="pprev" aria-label="Previous night">‹</button><span class="pdots" id="pdots"></span><button class="pf-ar" id="pnext" aria-label="Next night">›</button></div>
</div>
<div class="ov" id="ov">
  <div class="b c" data-b="teaser" style="left:620px;top:640px"><p class="kick">Something is stirring . . .</p></div>

  <div class="b c" data-b="coming" style="left:620px;top:600px;width:820px;text-align:center">
    <h2 class="h" data-blow>Performances Coming in July 2027</h2>
    <p class="sub">Sign up for our newsletter to ensure you don’t miss any announcements regarding schedule &amp; purchasing tickets</p>
    <div class="row" style="justify-content:center;margin-top:22px"><a class="btn" href="#" data-go="newsletter">Join the newsletter</a></div>
  </div>

  <div class="b c" data-b="dates" style="left:620px;top:250px;width:1100px;text-align:center">
    <h2 class="h">July 12–18, 2027</h2>
    <p class="sub">Doors 5:00 / 5:30 pm · Opening Acts 7:30 pm · Headline Show 8–10:30 pm<br>East Goshen Park Amphitheatre · 1661 Paoli Pike, West Chester, PA 19380</p>
  </div>
  <div class="b" data-b="dates" style="left:0;top:445px;width:1240px">
    {"".join(f'<div class="dd" style="left:{620 + (i - 3) * 150 - 59}px"><b>{d}</b><span>{dt.split()[1]}</span><small>{a}</small></div>' for i, (d, dt, _, a) in enumerate(NIGHTS))}
  </div>
  <div class="b c" data-b="dates" style="left:620px;top:690px"><div class="row"><a class="btn ghost" href="schedule.html">Schedule</a><a class="btn ghost" href="getting-there.html">Getting There</a><span class="pill">Rain dates July 19–25</span></div></div>

  <div class="b c" data-b="tickets" style="left:620px;top:500px;width:520px;text-align:center">
    <h2 class="h">Tickets</h2><p class="sub">50 free tickets every night for East Goshen residents.</p>
    <div class="row" style="justify-content:center;margin-top:18px"><a class="btn" href="checkout.html">Buy Tickets</a><a class="btn ghost" href="tickets.html#buy">Prices</a></div>
  </div>

  <div class="b c" data-b="video" style="left:620px;top:790px"><span class="pill">Video · added after launch</span></div>

  <div class="b c" data-b="newsletter" style="left:620px;top:470px;width:460px;text-align:center">
    <h2 class="h" style="font-size:30px">Join the Newsletter</h2>
    <form class="nl" id="nl"><input class="inp" type="email" required placeholder="Email address" aria-label="Email address"><button class="btn" type="submit">Subscribe</button></form>
    <p class="ok" hidden role="status">You’re on the list.</p>
  </div>

  <div class="b c" data-b="explore" style="left:620px;top:104px;text-align:center"><h2 class="h" style="font-size:44px">Explore</h2></div>
  <div class="b" data-b="explore" id="xgrid" style="left:0;top:0;width:1240px;height:860px">{"".join(tile(i, t) for i, t in enumerate(EXPLORE))}</div>

  <div class="b c" data-b="social" style="left:620px;top:130px;text-align:center"><h2 class="h">Follow along</h2>
    <div class="row" style="justify-content:center;margin-top:14px">{"".join(f'<a class="btn ghost sm" href="#">{s}</a>' for s in ["Instagram", "Facebook", "YouTube", "TikTok"])}</div></div>
</div>'''


EDITOR = '''<aside class="bed" id="bed" aria-label="Beat editor">
  <button class="bed-t" id="bedT" aria-expanded="false" aria-controls="bedP">Beats</button>
  <div class="bed-p" id="bedP" hidden>
    <div class="bed-h"><b>Homepage beats</b><small>Drag, renumber or hide. Review tool, not part of the site.</small></div>
    <div class="bed-pre" role="group" aria-label="Presets"><button data-pre="jan">January</button><button data-pre="feb">February</button><button data-pre="all">All on</button></div>
    <ol class="bed-l" id="bedL"></ol>
    <div class="bed-a"><button id="bedPlay" class="pri">▶ Play from top</button><button id="bedReset">Reset</button></div>
  </div>
</aside>'''


def MEADOW():
    a = HERE / "assets"
    js = (HERE / "meadow.js").read_text()
    for k, f in (("__GROUND__", "ground"), ("__SKY__", "sky"), ("__LOGO__", "logo"), ("__LOGOBIG__", "logo_big")):
        js = js.replace(k, (a / f"{f}.b64").read_text().strip())
    for f in a.glob("tex_*.b64"):
        js = js.replace("__TEX_" + f.stem[4:] + "__", f.read_text().strip())
    return js


def parts():
    return (overlay(), EDITOR, (HERE / "beats.css").read_text(), (HERE / "tree_data.js").read_text() + "\n" + (HERE / "beats.js").read_text() + "\n" + (HERE / "waltz.js").read_text() + "\n" + (HERE / "willow.js").read_text() + "\n" + MEADOW())

WILLOW = '''<div id="world">
  <div class="w-stage"><canvas id="s2d" aria-hidden="true"></canvas><canvas id="wcv" aria-hidden="true"></canvas>
    <div id="wFrameBg" aria-hidden="true"></div><div id="wFrame" aria-hidden="true"><img id="wFrameImg" alt="" draggable="false"><div class="fw-title"><b>Sycamore Grove</b><small>Stage</small></div></div>
    <div class="w-ui"><button type="button" id="wEnter">Enter</button><small>or scroll to part the willows</small></div>
    <div class="w-kick" id="wKick"></div>
    <canvas id="wLogo" aria-hidden="true"></canvas><div id="wMark" aria-hidden="true"><b>Sycamore Grove</b><small>Stage</small></div></div>
  <section id="willow" aria-label="Intro: willow curtain"></section>'''
