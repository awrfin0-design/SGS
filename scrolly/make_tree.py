#!/usr/bin/env python3
"""Generate the placeholder sycamore-tree mark (pieces, veins, header SVG masks). Output: scrolly/tree_data.js + prints CSS."""
import json, math, urllib.parse
from pathlib import Path

LOBES = [(0, 1.3, .30), (-48, 1.05, .27), (48, 1.05, .27), (-98, .72, .22), (98, .72, .22)]
f2 = lambda v: round(v, 3)

def leaf(x, y, ang, sc):
    a = math.radians(ang); ca, sa = math.cos(a), math.sin(a)
    T = lambda p: (x + sc * (p[0] * ca - p[1] * sa), y + sc * (p[0] * sa + p[1] * ca))
    d, v, pts = [], [], []
    for th, L, w in LOBES:
        t = math.radians(th); dx, dy = math.sin(t), -math.cos(t); px, py = math.cos(t), math.sin(t)
        tip = (dx * L, dy * L); c1 = (dx * L * .5 + px * w * 1.7, dy * L * .5 + py * w * 1.7); c2 = (dx * L * .5 - px * w * 1.7, dy * L * .5 - py * w * 1.7)
        P0, C1, TIP, C2 = T((0, 0)), T(c1), T(tip), T(c2)
        d.append(f"M{f2(P0[0])} {f2(P0[1])}Q{f2(C1[0])} {f2(C1[1])} {f2(TIP[0])} {f2(TIP[1])}Q{f2(C2[0])} {f2(C2[1])} {f2(P0[0])} {f2(P0[1])}Z")
        E = T((dx * L * .84, dy * L * .84)); v.append(f"M{f2(P0[0])} {f2(P0[1])}L{f2(E[0])} {f2(E[1])}")
        for fr in (.38, .62):
            b = (dx * L * fr, dy * L * fr); q = L * .2 * (1 - fr * .3)
            for sg in (1, -1):
                a2 = t + sg * .8; e = (b[0] + math.sin(a2) * q, b[1] - math.cos(a2) * q); B, Ee = T(b), T(e)
                v.append(f"M{f2(B[0])} {f2(B[1])}L{f2(Ee[0])} {f2(Ee[1])}")
        pts += [P0, C1, TIP, C2]
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    return "".join(d), "".join(v), cx, cy

def limb(p0, p1, w0, w1, bend=.08):
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dx, dy) or 1; n = (-dy / L, dx / L)
    c = ((p0[0] + p1[0]) / 2 + n[0] * bend * L, (p0[1] + p1[1]) / 2 + n[1] * bend * L); wm = (w0 + w1) / 2
    A = (p0[0] + n[0] * w0, p0[1] + n[1] * w0); B = (p1[0] + n[0] * w1, p1[1] + n[1] * w1); C = (p1[0] - n[0] * w1, p1[1] - n[1] * w1); D = (p0[0] - n[0] * w0, p0[1] - n[1] * w0)
    cu = (c[0] + n[0] * wm, c[1] + n[1] * wm); cd = (c[0] - n[0] * wm, c[1] - n[1] * wm)
    s = f"M{f2(A[0])} {f2(A[1])}Q{f2(cu[0])} {f2(cu[1])} {f2(B[0])} {f2(B[1])}L{f2(C[0])} {f2(C[1])}Q{f2(cd[0])} {f2(cd[1])} {f2(D[0])} {f2(D[1])}Z"
    return s, [A, B, C, D, cu, cd]

def dirv(deg): t = math.radians(deg); return (math.sin(t), -math.cos(t))
pieces = []
# trunk (root flare + bark patches)
trunk = "M-.19 1.34Q-.1 .9 -.08 .38L.08 .38Q.1 .9 .19 1.34Q0 1.4 -.19 1.34Z"
bark = "".join(f"M{x-rx} {y}a{rx} {ry} 0 1 0 {2*rx} 0a{rx} {ry} 0 1 0 {-2*rx} 0Z" for x, y, rx, ry in [(-.03, .62, .022, .07), (.035, .82, .02, .06), (-.04, 1.0, .02, .07), (.03, 1.14, .022, .05), (-.02, .45, .018, .04)])
pieces.append(dict(k="wood", d=trunk, v=bark, cx=0, cy=.85))
B0 = (0, .42)
branches = [(-62, .62, .5), (-31, .74, .54), (0, .82, .58), (31, .74, .54), (62, .62, .5)]
twigs = {1: [(-82, .3, .34)], 3: [(82, .3, .34)], 2: [(-42, .32, .34), (42, .32, .34)]}
leaves = []
for i, (ang, ln, ls) in enumerate(branches):
    dv = dirv(ang); tip = (B0[0] + dv[0] * ln, B0[1] + dv[1] * ln)
    d, pts = limb(B0, tip, .06, .022, .07 * (1 if ang >= 0 else -1))
    for (ta, tl, tls) in twigs.get(i, []):
        mid = (B0[0] + dv[0] * ln * .55, B0[1] + dv[1] * ln * .55); tv = dirv(ta); tt = (mid[0] + tv[0] * tl, mid[1] + tv[1] * tl)
        td, tp = limb(mid, tt, .03, .014, .04); d += td; pts += tp; leaves.append((tt, ta, tls))
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    pieces.append(dict(k="wood", d=d, v="", cx=f2(cx), cy=f2(cy))); leaves.append((tip, ang, ls))
for (pos, ang, sc) in leaves:
    d, v, cx, cy = leaf(pos[0], pos[1], ang, sc); pieces.append(dict(k="leaf", d=d, v=v, cx=f2(cx), cy=f2(cy)))
# bounds from every number pair is overkill; use known extents
VB = (-1.35, -1.2, 2.7, 2.7)
data = dict(pieces=pieces, cx=0, cy=.1, vb=VB)
Path(__file__).with_name("tree_data.js").write_text("const TREE=" + json.dumps(data, separators=(",", ":")) + ";\n")
allp = "".join(p["d"] for p in pieces); veins = "".join(p["v"] for p in pieces if p["k"] == "leaf"); barkp = pieces[0]["v"]
vb = " ".join(map(str, VB))
filled = (f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='{vb}'><defs><mask id='m' maskUnits='userSpaceOnUse' x='{VB[0]}' y='{VB[1]}' width='{VB[2]}' height='{VB[3]}'><rect x='{VB[0]}' y='{VB[1]}' width='{VB[2]}' height='{VB[3]}' fill='#fff'/>"
          f"<path d='{veins}' stroke='#000' stroke-width='.045' fill='none' stroke-linecap='round'/><path d='{barkp}' fill='#000'/></mask></defs><path d='{allp}' fill='#000' stroke='#000' stroke-width='.02' stroke-linejoin='round' mask='url(#m)'/></svg>")
outline = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='{vb}'><path d='{allp}' fill='none' stroke='#000' stroke-width='.07' stroke-linejoin='round'/></svg>"
q = lambda x: 'url("data:image/svg+xml,' + urllib.parse.quote(x, safe="/:=' ") + '")'
css = Path(__file__).parent.parent / "website/assets/site.css"
t = css.read_text()
a = t.index(".logo{flex:none"); b = t.index(".logo:hover{transform")
new = (f".logo{{flex:none;width:56px;height:56px;display:block;background:currentColor;-webkit-mask:{q(outline)} center/contain no-repeat;mask:{q(outline)} center/contain no-repeat;transition:transform .5s var(--ease)}}\n"
       f".logo.docked,.logo:hover{{-webkit-mask-image:{q(filled)};mask-image:{q(filled)}}}\n")
t = t[:a] + new + t[b:]
css.write_text(t)
print(len(pieces), "pieces", len(json.dumps(data)) // 1024, "KB data")
