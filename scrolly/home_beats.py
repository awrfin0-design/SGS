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
EXPLORE = [("Performances", "performances.html", 0), ("Food &amp; Beverage", "dining.html", 0), ("Get Involved", "get-involved.html", 1),
           ("Vision &amp; Mission", "vision-mission.html", 1), ("Our Team", "team.html", 1), ("Partners &amp; Supporters", "partners.html", 1),
           ("East Goshen", "about.html#east-goshen", 1), ("Gallery", "gallery.html", 0), ("Press", "press.html", 0)]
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
      <a class="btn sm" href="tickets.html">Buy Tickets</a><span class="lk">Performance details{LOCK}</span></div>
  </div></article>'''

    return f'''<div class="ov" id="ov">
  <div class="b c" data-b="teaser" style="left:620px;top:640px"><p class="kick">Something is stirring . . .</p></div>

  <div class="b c" data-b="coming" style="left:620px;top:600px;width:820px;text-align:center">
    <h2 class="h">Performances Coming in July 2027</h2>
    <p class="sub">Sign up for our newsletter to ensure you don’t miss any announcements regarding schedule &amp; purchasing tickets.</p>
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
    <div class="row" style="justify-content:center;margin-top:18px"><a class="btn" href="tickets.html">Buy Tickets</a><a class="btn ghost" href="tickets.html#buy">Prices</a></div>
  </div>

  <div class="b c" data-b="video" style="left:620px;top:790px"><span class="pill">Video · added after launch</span></div>

  <div class="b c" data-b="plays" style="left:620px;top:95px;width:1100px;text-align:center">
    <h2 class="h">Seven nights, two plays</h2>
    <div class="chips" role="group" aria-label="Filter nights"><button class="chip on" data-f="all">All 7</button><button class="chip" data-f="Adult">Adult · 3</button><button class="chip" data-f="Family">Family · 4</button></div>
  </div>
  <div class="b" data-b="plays" style="left:0;top:180px;width:1240px;height:560px">
    <div class="pcar" id="pcar">{"".join(card(i, n) for i, n in enumerate(NIGHTS))}</div>
  </div>
  <div class="b c" data-b="plays" style="left:620px;top:790px"><div class="row arrows"><button class="btn ghost" id="pprev" aria-label="Previous night">‹</button><span class="pdots" id="pdots"></span><button class="btn ghost" id="pnext" aria-label="Next night">›</button></div></div>

  <div class="b c" data-b="newsletter" style="left:620px;top:470px;width:460px;text-align:center">
    <h2 class="h" style="font-size:30px">Join the Newsletter</h2>
    <form class="nl" id="nl"><input class="inp" type="email" required placeholder="Email address" aria-label="Email address"><button class="btn" type="submit">Subscribe</button></form>
    <p class="ok" hidden role="status">You’re on the list.</p>
  </div>

  <div class="b c" data-b="explore" style="left:620px;top:80px;text-align:center"><h2 class="h">Explore</h2></div>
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


def parts():
    return (overlay(), EDITOR, (HERE / "beats.css").read_text(), (HERE / "beats.js").read_text())
