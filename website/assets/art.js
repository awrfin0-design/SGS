/* SGS illustrated scenes. Fills every [data-art] element with an inline SVG.
   data-art = forest | stage | dining | trail | meadow | poster | portrait | plaque | edge | curtainL | curtainR | lost
   data-pal = dusk | night | day | golden     data-seed = any integer  */
{
  let U = 0;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const P = {
    dusk:   {sky:['#1a2738','#3d4560','#a9705a','#e8a85a'], glow:'#ffd38a', hill:['#3b4a3a','#28372b','#1a271e'], trunk:'#d8cfb8', patch:'#a39f86', leaf:'#1d2c21', ground:'#121b14'},
    night:  {sky:['#07101b','#122139','#24345a'], glow:'#fff0c4', hill:['#1c2b33','#132128','#0b151a'], trunk:'#8e8d80', patch:'#6c6c62', leaf:'#0e1915', ground:'#08100c'},
    day:    {sky:['#8dbdd1','#d4e6d6'], glow:'#fff8db', hill:['#88a56a','#63814a','#446035'], trunk:'#ece4d2', patch:'#b9b39a', leaf:'#3c5a2c', ground:'#55703a'},
    golden: {sky:['#e2a058','#f1cd8e','#f7e6c8'], glow:'#fff2c6', hill:['#8d8b4d','#646c36','#3f4b26'], trunk:'#ece0c5', patch:'#b8a988', leaf:'#3a4926', ground:'#4b5b2d'}
  };
  const W = 800, H = 520;
  const f = n => Math.round(n * 10) / 10;

  const defs = (id, p) => `<defs>
    <linearGradient id="s${id}" x1="0" y1="0" x2="0" y2="1">${p.sky.map((c, i) => `<stop offset="${i / (p.sky.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>
    <radialGradient id="g${id}"><stop offset="0" stop-color="${p.glow}" stop-opacity=".95"/><stop offset=".35" stop-color="${p.glow}" stop-opacity=".35"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient>
    <filter id="b${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>`;

  const canopy = (r, x, y, rad, col) => {
    let s = '';
    for (let i = 0; i < 6; i++) s += `<circle cx="${f(x + (r() - .5) * rad * 1.6)}" cy="${f(y + (r() - .5) * rad * .9)}" r="${f(rad * (.45 + r() * .45))}" fill="${col}"/>`;
    return s;
  };
  const treeline = (r, y, amp, col, w = W, h = H) => {
    let s = `<rect x="0" y="${y}" width="${w}" height="${h - y}" fill="${col}"/>`;
    for (let x = -30; x < w + 40; x += 22 + r() * 30) {
      const rad = 18 + r() * amp;
      s += `<circle cx="${f(x)}" cy="${f(y - r() * amp * .7)}" r="${f(rad)}" fill="${col}"/>`;
      if (r() < .18) s += `<path d="M${f(x)} ${f(y - amp * 2.2 - r() * 30)} L${f(x - 22)} ${y + 4} L${f(x + 22)} ${y + 4}Z" fill="${col}"/>`;
    }
    return s;
  };
  const trunk = (r, x, gy, h, w, p) => {
    const lean = (r() - .5) * 30;
    let s = `<path d="M${f(x - w / 2)} ${gy} C${f(x - w / 2.4)} ${f(gy - h * .5)} ${f(x - w / 4 + lean)} ${f(gy - h * .8)} ${f(x - w / 6 + lean)} ${f(gy - h)} L${f(x + w / 6 + lean)} ${f(gy - h)} C${f(x + w / 4 + lean)} ${f(gy - h * .8)} ${f(x + w / 2.4)} ${f(gy - h * .5)} ${f(x + w / 2)} ${gy}Z" fill="${p.trunk}"/>`;
    for (let i = 0; i < 7; i++) {
      const t = r(), yy = gy - h * t * .9, ww = w * (1 - t * .6);
      s += `<ellipse cx="${f(x + lean * t + (r() - .5) * ww * .4)}" cy="${f(yy)}" rx="${f(ww * (.12 + r() * .14))}" ry="${f(6 + r() * 10)}" fill="${p.patch}" opacity=".8"/>`;
    }
    s += `<path d="M${f(x + lean * .7)} ${f(gy - h * .7)} q${f(30 + r() * 30)} ${f(-30 - r() * 20)} ${f(60 + r() * 30)} ${f(-50 - r() * 20)}" stroke="${p.trunk}" stroke-width="${f(w / 6)}" fill="none" stroke-linecap="round"/>`;
    s += canopy(r, x + lean, gy - h - 10, 70 + r() * 30, p.leaf);
    return s;
  };
  const lights = (r, x1, x2, y, sag, id, n = 12) => {
    let s = `<path d="M${x1} ${y} Q${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}" stroke="#1a1410" stroke-width="1.5" fill="none" opacity=".7"/>`;
    for (let i = 1; i < n; i++) {
      const t = i / n, bx = x1 + (x2 - x1) * t, by = y + sag * 2 * 2 * t * (1 - t) * 1;
      s += `<circle cx="${f(bx)}" cy="${f(by + 5)}" r="9" fill="url(#g${id})"/><circle cx="${f(bx)}" cy="${f(by + 5)}" r="2.6" fill="#fff3cf"/>`;
    }
    return s;
  };
  const crowd = (r, y, col, w = W) => {
    let s = '';
    for (let row = 0; row < 3; row++) for (let x = -10; x < w + 20; x += 18 + r() * 14) {
      const yy = y + row * 22 + r() * 6;
      s += `<circle cx="${f(x)}" cy="${f(yy)}" r="${f(8 + r() * 3)}" fill="${col}"/><ellipse cx="${f(x)}" cy="${f(yy + 22)}" rx="${f(15 + r() * 4)}" ry="16" fill="${col}"/>`;
    }
    return s;
  };
  const fireflies = (r, n, y0, y1, id) => {
    let s = '';
    for (let i = 0; i < n; i++) s += `<circle class="ff" style="animation-delay:${f(r() * 4)}s" cx="${f(r() * W)}" cy="${f(y0 + r() * (y1 - y0))}" r="${f(1.5 + r() * 2)}" fill="#ffe28a" filter="url(#b${id})"/>`;
    return s;
  };
  const sky = (id, p, r, sun = true) => {
    let s = `<rect width="${W}" height="${H}" fill="url(#s${id})"/>`;
    if (sun) s += `<circle cx="${f(200 + r() * 400)}" cy="${f(150 + r() * 80)}" r="190" fill="url(#g${id})"/>`;
    if (p === P.night) for (let i = 0; i < 40; i++) s += `<circle cx="${f(r() * W)}" cy="${f(r() * 220)}" r="${f(.6 + r())}" fill="#fff" opacity="${f(.3 + r() * .6)}"/>`;
    return s;
  };

  const scene = {
    forest(id, p, r) {
      return sky(id, p, r) + treeline(r, 300, 40, p.hill[0]) + treeline(r, 350, 46, p.hill[1]) +
        trunk(r, 120 + r() * 60, H, 330, 46, p) + trunk(r, 640 + r() * 80, H, 380, 54, p) +
        treeline(r, 450, 30, p.hill[2]) + `<rect y="480" width="${W}" height="40" fill="${p.ground}"/>` +
        (p === P.night || p === P.dusk ? fireflies(r, 26, 260, 470, id) : '');
    },
    stage(id, p, r) {
      const sy = 330;
      let s = sky(id, p, r) + treeline(r, 250, 44, p.hill[0]) + treeline(r, 300, 40, p.hill[1]);
      s += `<path d="M230 ${sy - 170} Q400 ${sy - 250} 570 ${sy - 170}" stroke="#5b3b22" stroke-width="16" fill="none"/>`;
      s += `<rect x="236" y="${sy - 172}" width="14" height="172" fill="#6e4826"/><rect x="550" y="${sy - 172}" width="14" height="172" fill="#6e4826"/>`;
      s += `<ellipse cx="400" cy="${sy - 40}" rx="170" ry="120" fill="url(#g${id})" opacity=".8"/>`;
      s += `<rect x="190" y="${sy}" width="420" height="34" fill="#8b5a32"/>`;
      for (let x = 190; x < 610; x += 42) s += `<line x1="${x}" y1="${sy}" x2="${x}" y2="${sy + 34}" stroke="#5b3b22" stroke-width="2"/>`;
      s += `<rect x="190" y="${sy}" width="420" height="5" fill="#b07a45"/>`;
      s += `<circle cx="365" cy="${sy - 62}" r="11" fill="#1a1612"/><path d="M350 ${sy} l4 -52 h22 l4 52z" fill="#1a1612"/>`;
      s += `<circle cx="430" cy="${sy - 66}" r="11" fill="#1a1612"/><path d="M416 ${sy} l3 -56 h22 l6 56z" fill="#1a1612"/><path d="M440 ${sy - 46} l28 -22" stroke="#1a1612" stroke-width="7" stroke-linecap="round"/>`;
      s += lights(r, 0, 236, sy - 150, 40, id, 9) + lights(r, 564, W, sy - 150, 40, id, 9) + lights(r, 250, 550, sy - 190, 30, id, 11);
      s += trunk(r, 70, H, 360, 50, p) + trunk(r, 740, H, 340, 46, p);
      s += crowd(r, 420, p.ground);
      return s;
    },
    dining(id, p, r) {
      let s = sky(id, p, r) + treeline(r, 260, 42, p.hill[0]) + treeline(r, 310, 40, p.hill[1]);
      s += trunk(r, 110, 430, 300, 44, p) + trunk(r, 690, 430, 320, 48, p);
      s += `<rect y="380" width="${W}" height="${H - 380}" fill="${p.hill[2]}"/>`;
      s += lights(r, 110, 690, 170, 50, id, 16) + lights(r, 0, 110, 200, 20, id, 5) + lights(r, 690, W, 200, 20, id, 5);
      [[400, 150, 330], [450, 220, 430], [500, 300, 540]].forEach(([y, x, w2], i) => {
        s += `<rect x="${x}" y="${y}" width="${w2 - x + 120}" height="${10 + i * 2}" rx="3" fill="#9a6a3c"/><rect x="${x}" y="${y + 10 + i * 2}" width="${w2 - x + 120}" height="4" fill="#5b3b22"/>`;
        for (let k = 0; k < 4; k++) {
          const lx = x + 30 + k * ((w2 - x + 60) / 4);
          s += `<circle cx="${f(lx)}" cy="${y - 8}" r="22" fill="url(#g${id})"/><rect x="${f(lx - 4)}" y="${y - 14}" width="8" height="12" rx="2" fill="#f6d690"/>`;
          s += `<circle cx="${f(lx + 18)}" cy="${y - 30 - i * 3}" r="${8 + i}" fill="${p.ground}"/><ellipse cx="${f(lx + 18)}" cy="${y - 6}" rx="${14 + i}" ry="${18 + i * 2}" fill="${p.ground}"/>`;
        }
      });
      return s;
    },
    trail(id, p, r) {
      let s = sky(id, p, r) + treeline(r, 270, 46, p.hill[0]) + treeline(r, 320, 42, p.hill[1]);
      s += `<path d="M330 ${H} C360 440 470 420 430 370 C400 340 420 330 440 322 L452 322 C440 334 432 350 470 380 C520 420 480 470 520 ${H}Z" fill="#c9a774"/>`;
      s += trunk(r, 160, H, 360, 52, p) + trunk(r, 640, H, 330, 46, p) + trunk(r, 290, 380, 140, 18, p);
      s += `<rect x="560" y="330" width="10" height="110" fill="#6e4826"/><path d="M520 340 h90 l16 12 -16 12 h-90z" fill="#a8743f"/><path d="M530 372 h-10 l-16 10 16 10 h90 v-20z" fill="#8b5a32"/>`;
      s += treeline(r, 480, 22, p.hill[2]);
      return s;
    },
    meadow(id, p, r) {
      let s = sky(id, p, r);
      s += `<path d="M0 330 Q200 270 400 320 T${W} 300 V${H} H0Z" fill="${p.hill[0]}"/><path d="M0 390 Q260 340 520 390 T${W} 370 V${H} H0Z" fill="${p.hill[1]}"/>`;
      s += trunk(r, 200 + r() * 400, 400, 250, 34, p) + trunk(r, 80, 470, 300, 40, p);
      s += `<path d="M0 450 Q400 410 ${W} 450 V${H} H0Z" fill="${p.hill[2]}"/>`;
      for (let i = 0; i < 6; i++) { const x = 300 + i * 50 + r() * 20, y = 430 + r() * 20; s += `<rect x="${f(x)}" y="${f(y)}" width="26" height="16" rx="2" fill="#c45a3a" opacity=".9"/>`; }
      return s;
    },
    poster(id, p, r) {
      const bgs = [['#2a3b2e', '#e8b25a'], ['#3b2a22', '#e6d3a3'], ['#1d2a3a', '#d9c28a'], ['#4a3a2a', '#9bb45a'], ['#2b2433', '#f0a85a']];
      const [bg, ac] = bgs[Math.floor(r() * bgs.length)];
      let s = `<rect width="${W}" height="${H}" fill="${bg}"/><circle cx="${f(250 + r() * 300)}" cy="${f(140 + r() * 60)}" r="${f(90 + r() * 50)}" fill="${ac}" opacity=".9"/>`;
      s += treeline(r, 380, 50, '#00000055');
      const k = Math.floor(r() * 3);
      if (k === 0) s += `<path d="M400 ${H} l-10 -150 q-40 -10 -50 -60 q30 10 50 30 l10 -40 l10 40 q20 -20 50 -30 q-10 50 -50 60 z" fill="#0d0d0b"/>`;
      if (k === 1) s += `<circle cx="380" cy="300" r="16" fill="#0d0d0b"/><path d="M362 ${H} l6 -180 h26 l8 180z M380 330 l-60 -40 M396 330 l60 -50" stroke="#0d0d0b" stroke-width="10" fill="#0d0d0b" stroke-linecap="round"/><circle cx="440" cy="340" r="12" fill="#0d0d0b"/><path d="M428 ${H} l4 -150 h18 l6 150z" fill="#0d0d0b"/>`;
      if (k === 2) s += trunk(r, 400, H, 360, 60, {...P.night, leaf:'#0d0d0b', trunk:'#0d0d0b', patch:'#0d0d0b'});
      s += `<rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="${ac}" stroke-width="3" opacity=".6"/>`;
      return s;
    },
    portrait(id, p, r) {
      const tones = ['#7c8f5a', '#a8743f', '#5e7a6e', '#8a6a52', '#b08a5a', '#6a7a4a', '#9a7b62'];
      const skins = ['#e8c4a0', '#c99a72', '#8d5a3b', '#f0d2b4', '#a8714c', '#5e3b26'];
      const hair = ['#2a1d14', '#5b3b22', '#b08a5a', '#1a1612', '#8a5a32', '#d9c28a'];
      const bg = tones[Math.floor(r() * tones.length)], sk = skins[Math.floor(r() * skins.length)], hr = hair[Math.floor(r() * hair.length)];
      const shirt = ['#2a3b2e', '#3b2a22', '#efe5d3', '#41506a', '#6e4826'][Math.floor(r() * 5)];
      let s = `<rect width="${W}" height="${H}" fill="${bg}"/>` + canopy(r, 650, 80, 120, '#00000018') + canopy(r, 120, 60, 90, '#00000012');
      s += `<path d="M190 ${H} C200 400 300 380 400 380 C500 380 600 400 610 ${H}Z" fill="${shirt}"/>`;
      s += `<rect x="370" y="320" width="60" height="70" fill="${sk}"/>`;
      s += `<ellipse cx="400" cy="250" rx="82" ry="98" fill="${sk}"/>`;
      const st = Math.floor(r() * 3);
      if (st === 0) s += `<path d="M318 250 C310 150 490 140 482 250 C470 190 340 190 318 250Z" fill="${hr}"/>`;
      if (st === 1) s += `<path d="M314 300 C290 140 510 140 486 300 C480 220 460 190 400 185 C340 190 320 220 314 300Z" fill="${hr}"/>`;
      if (st === 2) s += `<path d="M322 230 C330 160 470 160 478 230 C450 200 350 200 322 230Z" fill="${hr}"/>`;
      return s;
    },
    plaque(id, p, r) {
      const wood = ['#a8743f', '#8b5a32', '#b98552', '#7a5130'][Math.floor(r() * 4)];
      let s = `<rect width="${W}" height="${H}" fill="${wood}"/>`;
      for (let i = 0; i < 26; i++) { const y = r() * H; s += `<path d="M0 ${f(y)} C200 ${f(y + (r() - .5) * 40)} 600 ${f(y + (r() - .5) * 40)} ${W} ${f(y + (r() - .5) * 30)}" stroke="#3a2a1d" stroke-width="${f(1 + r() * 3)}" fill="none" opacity="${f(.12 + r() * .18)}"/>`; }
      const c = '#2a1c12', k = Math.floor(r() * 5);
      if (k === 0) s += `<path d="M400 120 C520 160 520 320 400 400 C280 320 280 160 400 120Z M400 140 V400" fill="none" stroke="${c}" stroke-width="16"/>`;
      if (k === 1) s += `<circle cx="400" cy="260" r="130" fill="none" stroke="${c}" stroke-width="16"/><circle cx="400" cy="260" r="60" fill="${c}"/>`;
      if (k === 2) s += `<path d="M300 380 L370 200 L440 380Z M380 380 L460 160 L540 380Z" fill="${c}"/>`;
      if (k === 3) s += `<circle cx="400" cy="260" r="70" fill="${c}"/>` + Array.from({length: 12}, (_, i) => { const a = i * Math.PI / 6; return `<line x1="${f(400 + Math.cos(a) * 100)}" y1="${f(260 + Math.sin(a) * 100)}" x2="${f(400 + Math.cos(a) * 150)}" y2="${f(260 + Math.sin(a) * 150)}" stroke="${c}" stroke-width="14" stroke-linecap="round"/>`; }).join('');
      if (k === 4) s += `<rect x="290" y="160" width="220" height="200" rx="20" fill="none" stroke="${c}" stroke-width="16"/><path d="M330 320 L400 220 L470 320Z" fill="${c}"/>`;
      return s;
    },
    lost(id, p, r) {
      let s = scene.forest(id, p, r);
      s += `<rect x="395" y="300" width="12" height="190" fill="#6e4826"/><path d="M330 300 h100 l18 14 -18 14 h-100z" fill="#a8743f" transform="rotate(-14 400 314)"/><path d="M470 350 h-100 l-18 13 18 13 h100z" fill="#8b5a32" transform="rotate(10 400 363)"/><path d="M340 400 h110 l16 12 -16 12 h-110z" fill="#a8743f" transform="rotate(-4 400 412)"/>`;
      return s;
    }
  };

  const edge = (el, r) => {
    const col = el.dataset.fill || '#16241b', w = 1600, h = 120;
    let s = '';
    for (let x = -30; x < w + 40; x += 18 + r() * 34) {
      const rad = 14 + r() * 30;
      s += `<circle cx="${f(x)}" cy="${f(h - 20 - r() * 36)}" r="${f(rad)}" fill="${col}"/>`;
      if (r() < .12) s += `<path d="M${f(x)} ${f(h - 100 - r() * 16)} L${f(x - 18)} ${h - 20} L${f(x + 18)} ${h - 20}Z" fill="${col}"/>`;
    }
    s += `<rect y="${h - 24}" width="${w}" height="24" fill="${col}"/>`;
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
  };
  const curtain = (side, r) => {
    const p = P.night; let s = '';
    for (let i = 0; i < 120; i++) {
      const x = side === 'L' ? r() * 760 : W - r() * 760, y = r() * H;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(40 + r() * 70)}" fill="${['#0c1612', '#122019', '#16281e', '#0f1c15'][i % 4]}"/>`;
    }
    s += `<rect x="${side === 'L' ? 0 : 520}" width="280" height="${H}" fill="#0c1612"/>`;
    s += trunk(r, side === 'L' ? 300 : 500, H, 520, 70, {...p, trunk: '#3a3d36', patch: '#2a2d27', leaf: '#0f1c15'});
    return s;
  };

  const draw = el => {
    if (el.dataset.drawn) return;
    const type = el.dataset.art, seed = +(el.dataset.seed || 1) * 7919, r = rng(seed);
    if (type === 'edge') { el.innerHTML = edge(el, r); el.dataset.drawn = 1; return; }
    const id = ++U, p = P[el.dataset.pal] || P.dusk;
    const body = type === 'curtainL' ? curtain('L', r) : type === 'curtainR' ? curtain('R', r) : (scene[type] || scene.forest)(id, p, r);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${defs(id, p)}${body}</svg>`;
    el.dataset.drawn = 1;
  };
  const els = document.querySelectorAll('[data-art]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { draw(e.target); io.unobserve(e.target); } }), {rootMargin: '400px'});
    els.forEach(el => io.observe(el));
  } else els.forEach(draw);
  window.SGSArt = {draw};
}
