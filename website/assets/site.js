/* SGS site behaviour */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
                 set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }};
  const hdr = $('.hdr'), items = $$('.mi'), burger = $('.burger');

  /* primary navigation */
  const closeAll = keep => items.forEach(mi => { if (mi !== keep) { mi.classList.remove('open'); $('.mt', mi).setAttribute('aria-expanded', 'false'); } });
  items.forEach(mi => $('.mt', mi).addEventListener('click', () => {
    const open = !mi.classList.contains('open'); closeAll(mi);
    mi.classList.toggle('open', open); $('.mt', mi).setAttribute('aria-expanded', String(open));
    if (open && window.SGSArt) $$('[data-art]', mi).forEach(SGSArt.draw);
  }));
  const toggleNav = force => {
    const open = force ?? !hdr.classList.contains('nav-open');
    hdr.classList.toggle('nav-open', open); burger.setAttribute('aria-expanded', String(open));
    $('.sr', burger).textContent = open ? 'Close menu' : 'Open menu';
  };
  burger && burger.addEventListener('click', () => toggleNav());
  document.addEventListener('click', e => { if (!e.target.closest('.mi')) closeAll(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const o = items.find(mi => mi.classList.contains('open'));
    if (o) { closeAll(); $('.mt', o).focus(); }
    if (hdr.classList.contains('nav-open')) { toggleNav(false); burger.focus(); }
  });
  $$('[aria-disabled=true]').forEach(el => el.addEventListener('click', e => e.preventDefault()));

  /* opening reveal */
  const reveal = $('#reveal');
  const onScroll = () => {
    if (!reveal) return;
    const r = reveal.getBoundingClientRect(), span = reveal.offsetHeight - innerHeight;
    reveal.style.setProperty('--p', (span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1).toFixed(3));
  };
  addEventListener('scroll', onScroll, {passive: true}); addEventListener('resize', onScroll); onScroll();

  /* fade-in on scroll */
  if ('IntersectionObserver' in window) {
    const fo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); fo.unobserve(e.target); } }), {rootMargin: '0px 0px -8% 0px'});
    $$('.fade').forEach(el => fo.observe(el));
  } else $$('.fade').forEach(el => el.classList.add('in'));

  /* cookie consent */
  const banner = $('#cookie'), dlg = $('#ck-dlg');
  const saveConsent = v => { store.set('sgs-consent', v); if (banner) banner.hidden = true; };
  if (banner && !store.get('sgs-consent')) setTimeout(() => banner.hidden = false, 900);
  $$('[data-ck]').forEach(b => b.addEventListener('click', () => {
    const a = b.dataset.ck;
    if (a === 'prefs') { dlg && dlg.showModal && dlg.showModal(); return; }
    if (a === 'all' || a === 'none') $$('input[data-opt]', dlg).forEach(i => i.checked = a === 'all');
    saveConsent(a); if (dlg && dlg.open) dlg.close();
  }));

  /* carousels */
  $$('[data-car]').forEach(w => {
    const t = $('.car', w), prev = $('[data-prev]', w), next = $('[data-next]', w), dots = $('.dots', w);
    const kids = [...t.children];
    if (dots) dots.innerHTML = kids.map(() => '<i></i>').join('');
    const step = d => { const c = kids[0]; t.scrollBy({left: d * (c ? c.getBoundingClientRect().width + 26 : t.clientWidth), behavior: 'smooth'}); };
    const upd = () => {
      prev && (prev.disabled = t.scrollLeft < 8); next && (next.disabled = t.scrollLeft > t.scrollWidth - t.clientWidth - 8);
      if (dots) { const i = Math.round(t.scrollLeft / ((kids[0]?.getBoundingClientRect().width || 1) + 26)); $$('i', dots).forEach((d, k) => d.classList.toggle('on', k === i)); }
    };
    prev && prev.addEventListener('click', () => step(-1)); next && next.addEventListener('click', () => step(1));
    t.addEventListener('scroll', upd, {passive: true}); addEventListener('resize', upd); upd();
    t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } });
  });

  /* in-page nav highlight (sub-nav, legal contents) */
  const spy = links => {
    if (!links.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id)); }), {rootMargin: '-35% 0px -60% 0px'});
    links.forEach(a => { const s = document.getElementById(a.getAttribute('href').slice(1)); s && io.observe(s); });
  };
  spy($$('.subnav a[href^="#"]')); spy($$('.toc a[href^="#"]'));

  /* tabs */
  $$('[role=tablist]').forEach(tl => {
    const tabs = $$('[role=tab]', tl);
    const sel = tab => tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => sel(t));
      t.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; sel(n); n.focus(); } });
    });
    const want = location.hash && tabs.find(t => '#' + t.dataset.hash === location.hash);
    if (want) { sel(want); const j = tl.closest('section'); j && setTimeout(() => j.scrollIntoView(), 50); }
    $$('a[data-tab]').forEach(a => a.addEventListener('click', () => { const t = tabs.find(x => x.dataset.hash === a.dataset.tab); t && sel(t); }));
  });

  /* file drop zones */
  $$('.drop').forEach(d => {
    const inp = $('input', d), fn = $('.fn', d);
    inp.addEventListener('change', () => fn.textContent = inp.files[0] ? inp.files[0].name : '');
    ['dragenter', 'dragover'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); d.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => d.addEventListener(ev, () => d.classList.remove('over')));
    d.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files[0]) { try { inp.files = e.dataTransfer.files; } catch (x) {} fn.textContent = e.dataTransfer.files[0].name; } });
  });

  /* forms: validate, then show success state (no backend in this build) */
  const validate = f => {
    let first = null;
    $$('.fld', f).forEach(fl => {
      const c = $('input:not([type=checkbox]):not([type=file]),select,textarea', fl);
      if (!c) return;
      const bad = (c.required && !c.value.trim()) || (c.type === 'email' && c.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.value));
      fl.classList.toggle('err', bad); c.setAttribute('aria-invalid', bad);
      if (bad && !first) first = c;
    });
    $$('input[type=checkbox][required]', f).forEach(c => { if (!c.checked && !first) first = c; c.closest('label').style.color = c.checked ? '' : '#b4532a'; });
    if (first) first.focus();
    return !first;
  };
  $$('form').forEach(f => {
    f.noValidate = true;
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (f.classList.contains('voteform')) return;
      if (!validate(f)) return;
      f.classList.add('sent');
      const d = $('.done', f) || $('.ok', f); if (d) { d.tabIndex = -1; d.focus(); }
    });
    f.addEventListener('input', e => { const fl = e.target.closest('.fld.err'); if (fl) fl.classList.remove('err'); });
  });
  $$('[data-again]').forEach(b => b.addEventListener('click', () => { const f = b.closest('form'); f.reset(); f.classList.remove('sent'); $$('.fn', f).forEach(x => x.textContent = ''); }));

  /* voting */
  $$('.voteform').forEach(f => {
    const btn = $('button[type=submit]', f);
    f.addEventListener('change', () => btn.disabled = !$('input:checked', f));
    f.addEventListener('submit', () => {
      if (!$('input:checked', f)) return;
      f.classList.add('voted'); btn.hidden = true; $('.thanks', f).hidden = false;
      const picked = $('input:checked', f).value;
      const base = {a: 38, b: 33, c: 29}; base[picked] += 6;
      $$('.vote', f).forEach(v => { const k = $('input', v).value; $('.bar b', v).style.width = base[k] + '%'; });
    });
  });

  /* team bios */
  const bio = $('#bio');
  $$('.person').forEach(p => p.addEventListener('click', () => {
    const art = $('.bio-in .art', bio);
    art.dataset.seed = p.dataset.seed; delete art.dataset.drawn; art.innerHTML = '';
    window.SGSArt && SGSArt.draw(art);
    bio.showModal();
  }));
  $$('dialog .x').forEach(x => x.addEventListener('click', () => x.closest('dialog').close()));
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
}

/* gallery filter + faq search */
{
  document.querySelectorAll('.filt').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll('.g-item').forEach(it => it.classList.toggle('hide', b.dataset.f !== 'all' && (b.dataset.f === 'v') !== it.classList.contains('v')));
  }));
}

/* East Goshen: 3D amphitheater prototype (vanilla canvas, painter's algorithm) */
{
  const box = document.getElementById('amp');
  if (box) {
    const cv = box.querySelector('canvas'), c = cv.getContext('2d');
    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const F = [];  // faces: {p:[[x,y,z]...], g:gray}
    const quad = (a, b, cc, d, g) => F.push({p: [a, b, cc, d], g});
    // tiered seating: 7 rows on a 150° arc, each row a step up and back
    for (let r = 0; r < 7; r++) {
      const R0 = 10 + r * 2.2, R1 = R0 + 2.2, h0 = r * 0.9, h1 = h0 + 0.9, n = 22;
      for (let i = 0; i < n; i++) {
        const a0 = Math.PI * (0.08 + 0.84 * i / n), a1 = Math.PI * (0.08 + 0.84 * (i + 1) / n);
        const P = (R, a, y) => [Math.cos(a) * R, y, Math.sin(a) * R];
        quad(P(R0, a0, h1), P(R0, a1, h1), P(R1, a1, h1), P(R1, a0, h1), 0.82 - r * 0.03);   // tread
        quad(P(R0, a0, h0), P(R0, a1, h0), P(R0, a1, h1), P(R0, a0, h1), 0.45);              // riser
      }
    }
    // stage platform + back wall
    const bx = (x0, x1, y0, y1, z0, z1, g) => {
      quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], g);
      quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], g - .25);
      quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], g - .2);
      quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], g - .3);
      quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], g - .3);
    };
    bx(-8, 8, 0, 1.2, -6, 2, .95);
    bx(-9, 9, 0, 7, -7.2, -6, .6);
    // trees around the bowl (cones as 6 triangles)
    for (let k = 0; k < 14; k++) {
      const a = Math.PI * (k / 13) * 1.1 - .05, R = 28 + (k % 3) * 2.5, x = Math.cos(a) * R, z = Math.sin(a) * R - 2, h = 9 + (k % 4) * 2;
      for (let j = 0; j < 6; j++) {
        const b0 = j / 6 * 6.283, b1 = (j + 1) / 6 * 6.283;
        F.push({p: [[x + Math.cos(b0) * 2.6, 4, z + Math.sin(b0) * 2.6], [x + Math.cos(b1) * 2.6, 4, z + Math.sin(b1) * 2.6], [x, 4 + h, z]], g: .22 + (j % 3) * .06});
      }
      quad([x - .4, 0, z], [x + .4, 0, z], [x + .4, 4, z], [x - .4, 4, z], .15);
    }
    const ground = [[-60, 0, -40], [60, 0, -40], [60, 0, 60], [-60, 0, 60]];
    const VIEWS = {orbit: {yaw: .5, pitch: .42, dist: 62, ty: 3}, seat: {yaw: Math.PI, pitch: .32, dist: 24, ty: 4}, top: {yaw: Math.PI, pitch: 1.35, dist: 75, ty: 0}};
    let v = {...VIEWS.orbit}, goal = {...VIEWS.orbit}, auto = !RM, W, H, dpr;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
    addEventListener('resize', size); size();
    function proj(p) {
      const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.pitch), sp = Math.sin(v.pitch);
      let x = p[0], y = p[1] - v.ty, z = p[2] - 14;
      [x, z] = [x * cy - z * sy, x * sy + z * cy];
      [y, z] = [y * cp - z * sp, y * sp + z * cp];
      z += v.dist; const f = Math.min(W, H) * 1.3 / Math.max(z, .5);
      return [W / 2 + x * f, H * .55 - y * f, z];
    }
    function draw() {
      for (const k in goal) v[k] += (goal[k] - v[k]) * (RM ? 1 : .08);
      if (auto) goal.yaw += .0025;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2a2a2a'); sky.addColorStop(1, '#0d0d0d');
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      const poly = (pts, fill, stroke) => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = .6; c.stroke(); } };
      poly(ground.map(proj), '#3b3b3b');
      F.map(f => { const q = f.p.map(proj); return {q, z: q.reduce((s, a) => s + a[2], 0) / q.length, g: f.g}; })
        .filter(f => f.q.every(a => a[2] > .5)).sort((a, b) => b.z - a.z)
        .forEach(f => { const g = Math.round(f.g * 255); poly(f.q, `rgb(${g},${g},${g})`, 'rgba(0,0,0,.35)'); });
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
    let drag = null;
    box.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; auto = false; box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', e => { if (!drag) return; goal.yaw += (e.clientX - drag[0]) * .008; goal.pitch = Math.max(.05, Math.min(1.4, goal.pitch + (e.clientY - drag[1]) * .005)); drag = [e.clientX, e.clientY]; });
    box.addEventListener('pointerup', () => drag = null);
    box.addEventListener('wheel', e => { e.preventDefault(); goal.dist = Math.max(18, Math.min(110, goal.dist + e.deltaY * .05)); }, {passive: false});
    document.querySelectorAll('.amp-views [data-view]').forEach(b => b.addEventListener('click', () => {
      goal = {...VIEWS[b.dataset.view]}; auto = b.dataset.view === 'orbit' && !RM;
      document.querySelectorAll('.amp-views [data-view]').forEach(x => { const on = x === b; x.setAttribute('aria-pressed', on); x.classList.toggle('ghost', !on); });
    }));
  }
}

/* ---------- on-site checkout ---------- */
(()=>{const f=document.getElementById("co");if(!f)return;
const P=[...f.querySelectorAll(".co-p")],S=[...document.querySelectorAll(".co-steps li")],next=document.getElementById("co-next"),back=document.getElementById("co-back");
let s=0,cabs=new Set(),qty={adult:0,student:0,senior:0,military:0},left=600,timer=null,res=null,grand=0;const RES_MAX=4;
const money=v=>"$"+v.toFixed(2);
const night=()=>f.querySelector("input[name=night]:checked");
function total(){const n=night(),we=n&&n.dataset.we==="1";let sub=0,lines=[],tk=[];
  if(n)lines.push(["Night",n.dataset.lbl+", 2027"]);
  cabs.forEach(c=>{const p=we?667.09:446;sub+=p;lines.push(["VIP Cabana "+c,money(p)])});
  f.querySelectorAll(".co-tix").forEach(r=>{const k=r.querySelector("output").dataset.k,q=qty[k];const p=+(we?r.dataset.we:r.dataset.wd);r.querySelector(".pr").textContent=money(p);
    if(q){sub+=q*p;lines.push([`${q} × ${r.querySelector("b").textContent}`,money(q*p)]);tk.push([p,q])}});
  let disc=0,left2=RES_MAX,over=0;if(res){tk.sort((a,b)=>b[0]-a[0]).forEach(([p,q])=>{const u=Math.min(q,left2);disc+=u*p;left2-=u});over=Math.max(0,Object.values(qty).reduce((a,b)=>a+b,0)-RES_MAX);
    if(disc)lines.push(["Resident code "+res,"−"+money(disc)]);sub-=disc}
  const note=document.getElementById("co-rnote");if(note){note.hidden=!res;note.textContent=res?(over?`Resident rate covers up to ${RES_MAX} tickets. The other ${over} are charged at the standard price.`:`Resident rate applied: up to ${RES_MAX} free lawn tickets with this code.`):""}
  const fee=sub>0?Math.round(sub*.06*100)/100:0;grand=sub+fee;
  document.getElementById("co-lines").innerHTML=(lines.length?lines:[["Night","—"]]).map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
  document.getElementById("co-fee").textContent=money(fee);document.getElementById("co-total").textContent=money(sub+fee);const fr=document.getElementById("co-free"),pf=document.getElementById("co-payfields");if(fr){const free=grand<=0&&(cabs.size||Object.values(qty).some(Boolean));fr.hidden=!free;pf.hidden=free;pf.querySelectorAll("[required]").forEach(e=>e.disabled=free)}return sub}
function show(i){s=i;P.forEach((p,k)=>p.hidden=k!==i);S.forEach((l,k)=>{l.classList.toggle("cur",k===i);l.classList.toggle("done",k<i)});
  back.hidden=i===0||i===5;next.hidden=i===5;next.querySelector?next.textContent=i===4?(grand<=0?"Complete order":"Pay "+document.getElementById("co-total").textContent):"Continue":0;
  if(i===1&&!timer)timer=setInterval(()=>{left=Math.max(0,left-1);document.getElementById("co-timer").textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`},1000);
  if(i===5){clearInterval(timer);document.getElementById("co-no").textContent="SGS-27-"+String(Math.floor(1000+Math.random()*9000));document.querySelector(".co-hold").hidden=true}
  f.scrollIntoView({behavior:"smooth",block:"start"})}
function valid(){const p=P[s];
  if(s===0&&!night()){p.querySelector(".co-night:not(.sold)").animate([{transform:"translateX(-6px)"},{transform:"translateX(6px)"},{transform:"none"}],{duration:300});return false}
  if(s===4&&grand<=0)return true;
  if(s===2){const ok=cabs.size||Object.values(qty).some(Boolean);p.querySelector(".co-err").hidden=ok;return ok}
  const req=[...p.querySelectorAll("[required]")];let ok=true;req.forEach(el=>{const bad=el.type==="checkbox"?!el.checked:!el.value.trim()||(el.type==="email"&&!/.+@.+\..+/.test(el.value));
    el.setAttribute("aria-invalid",bad);(el.closest(".fld")||el.parentNode).classList.toggle("err",bad);if(bad)ok=false});
  if(!ok){const b=p.querySelector("[aria-invalid=true]");b&&b.focus()}return ok}
next.onclick=()=>{if(valid())show(s+1)};back.onclick=()=>show(s-1);
f.addEventListener("change",total);
f.querySelectorAll(".cab:not(.taken)").forEach(b=>b.onclick=()=>{const c=b.dataset.cab,on=!cabs.has(c);on?cabs.add(c):cabs.delete(c);b.setAttribute("aria-pressed",on);total()});
f.querySelectorAll(".qty button").forEach(b=>b.onclick=()=>{const o=b.parentNode.querySelector("output"),k=o.dataset.k;qty[k]=Math.max(0,Math.min(10,qty[k]+ +b.dataset.d));o.textContent=qty[k];total()});
/* resident code: unique per household, one-time use; format EG-XXXX-XXXX */
const code=document.getElementById("co-code"),rm=document.getElementById("co-res-m");
if(code){const apply=()=>{const v=code.value.trim().toUpperCase();if(v==="EG-2027-DEMO"){res=v;rm.className="co-res-m ok";rm.textContent="Code accepted. Resident rate applied: up to "+RES_MAX+" free lawn tickets. This code works once.";code.setAttribute("aria-invalid","false")}
    else if(/^EG-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(v)){res=null;rm.className="co-res-m bad";rm.textContent="That code isn’t on the resident list or was already used. Check it, or request a new one below.";code.setAttribute("aria-invalid","true")}
    else{res=null;rm.className="co-res-m bad";rm.textContent="Codes look like EG-XXXX-XXXX.";code.setAttribute("aria-invalid","true")}total()};
  document.getElementById("co-apply").onclick=apply;code.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();apply()}});
  document.getElementById("co-req").onclick=()=>{const m=document.getElementById("co-req-m");m.className="co-res-m ok";m.textContent="Request received. Your code will be emailed within 2 business days."}}
/* seating: lawn by default, cabana is an optional upgrade */
const seat=document.getElementById("co-seat");f.querySelectorAll("input[name=mode]").forEach(r=>r.addEventListener("change",()=>{const cab=f.querySelector("input[name=mode]:checked").value==="cab";seat.hidden=!cab;
  f.querySelectorAll(".co-mode").forEach(l=>l.classList.toggle("on",l.querySelector("input").checked));if(!cab){cabs.clear();f.querySelectorAll(".cab").forEach(b=>b.setAttribute("aria-pressed","false"))}total()}));
total();})();

/* When the footer's own Buy Tickets button is on screen, the header one steps aside (no duplicate pair) */
(function(){const t=document.querySelector(".ftr .tix"),h=document.querySelector(".hdr .cta");if(!t||!h||!("IntersectionObserver" in window))return;
  new IntersectionObserver(([e])=>document.body.classList.toggle("ftr-tix",e.isIntersecting),{rootMargin:"-80px 0px 0px 0px"}).observe(t)})();

/* ===== Ambient life for the inner pages (home has its own choreography) ===== */
(function(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const fine=matchMedia("(pointer:fine)").matches,isHome=()=>{const s=document.getElementById("story");return !!(s&&s.offsetParent)};
  /* 1 · drifting leaves and petals in every page hero, nudged away by the pointer */
  document.querySelectorAll(".hero,.page-title").forEach(h=>{if(getComputedStyle(h).position==="static")h.style.position="relative";
    const cv=document.createElement("canvas");cv.className="fx-leaves";cv.setAttribute("aria-hidden","true");h.appendChild(cv);const c=cv.getContext("2d");
    let W=0,H=0,dpr=1,raf=0,mx=-999,my=-999,P=[],ink="255,255,255";
    const mk=(k)=>({x:Math.random(),y:Math.random(),s:11+Math.random()*22,r:Math.random()*6.28,vr:(Math.random()-.5)*.02,vy:.0004+Math.random()*.0007,ph:Math.random()*6,petal:Math.random()<.35,ox:0,oy:0});
    const size=()=>{{const m=getComputedStyle(h).color.match(/\d+/g)||[255,255,255],lum=(.3*m[0]+.59*m[1]+.11*m[2])/255;ink=lum>.55?"255,255,255":"20,20,20"}dpr=Math.min(2,devicePixelRatio||1);W=h.clientWidth;H=h.clientHeight;cv.width=W*dpr;cv.height=H*dpr;if(!P.length)P=Array.from({length:Math.round(Math.min(34,Math.max(14,W/48)))},mk)};
    h.addEventListener("pointermove",e=>{const r=h.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});h.addEventListener("pointerleave",()=>{mx=-999});
    let gu=0;const gust=()=>{gu=1};setTimeout(gust,500);setInterval(()=>{if(W)gust()},7000+Math.random()*4000);
    function draw(t){raf=requestAnimationFrame(draw);gu*=.986;if(!W)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
      P.forEach(q=>{q.ph+=.012;q.y+=q.vy;q.x+=Math.sin(q.ph)*.0004+.00018+gu*.0036*(.5+q.s/30);q.y+=gu*.0006;q.r+=q.vr+Math.sin(q.ph*.7)*.004;if(q.y>1.06||q.x>1.06){q.y=-.06;q.x=Math.random()}
        const px=q.x*W,py=q.y*H,dx=px-mx,dy=py-my,d=Math.hypot(dx,dy);if(d<130){const f=(1-d/130)*3;q.ox+=dx/d*f;q.oy+=dy/d*f}q.ox*=.94;q.oy*=.94;
        c.save();c.translate(px+q.ox,py+q.oy);c.rotate(q.r);c.scale(1,.4+.6*Math.abs(Math.sin(q.ph*.8)));c.fillStyle=`rgba(${ink},.26)`;c.strokeStyle=`rgba(${ink},.62)`;c.lineWidth=1;
        c.beginPath();if(q.petal){c.ellipse(0,0,q.s*.5,q.s*.32,0,0,7)}else{c.moveTo(-q.s,0);c.quadraticCurveTo(0,-q.s*.55,q.s,0);c.quadraticCurveTo(0,q.s*.55,-q.s,0)}c.fill();c.stroke();
        if(!q.petal){c.beginPath();c.moveTo(-q.s,0);c.lineTo(q.s*.8,0);c.stroke()}c.restore()})}
    new IntersectionObserver(([e])=>{if(e.isIntersecting){size();cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)}else cancelAnimationFrame(raf)}).observe(h);addEventListener("resize",size)});
  /* 2 · cards lean toward the pointer, buttons pull gently toward it */
  if(fine){let cur=null;
    const lean=(e)=>{const el=e.target.closest&&e.target.closest(".card,.feat,.stat");if(cur&&cur!==el){cur.style.transform="";cur=null}if(!el||isHome())return;cur=el;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      el.style.transform=`perspective(900px) translateY(-5px) rotateX(${(-y*6).toFixed(2)}deg) rotateY(${(x*8).toFixed(2)}deg)`};
    document.addEventListener("pointermove",lean,{passive:true});document.addEventListener("pointerleave",()=>{if(cur){cur.style.transform="";cur=null}});
    let mb=null;document.addEventListener("pointermove",e=>{const b=e.target.closest&&e.target.closest(".btn,.snd-g");if(mb&&mb!==b){mb.style.translate="";mb=null}if(!b||isHome()&&!b.classList.contains("snd-g"))return;mb=b;const r=b.getBoundingClientRect();
      b.style.translate=`${Math.max(-7,Math.min(7,(e.clientX-r.left-r.width/2)*.16)).toFixed(1)}px ${Math.max(-5,Math.min(5,(e.clientY-r.top-r.height/2)*.22)).toFixed(1)}px`},{passive:true});
    /* soft ring that follows the pointer */
    const ring=document.createElement("div");ring.className="fx-cur";ring.setAttribute("aria-hidden","true");document.body.appendChild(ring);let rx=0,ry=0,tx=0,ty=0,on=false;
    addEventListener("pointermove",e=>{tx=e.clientX;ty=e.clientY;ring.style.display=isHome()?"none":"";if(!on){on=true;ring.classList.add("on");rx=tx;ry=ty}ring.classList.toggle("big",!!(e.target.closest&&e.target.closest("a,button,.card,.feat,input,summary,label")))},{passive:true});
    document.addEventListener("pointerleave",()=>{on=false;ring.classList.remove("on")});
    (function loop(){if(Math.abs(tx-rx)+Math.abs(ty-ry)>.4||ring.dataset.r!=="1"){rx+=(tx-rx)*.2;ry+=(ty-ry)*.2;ring.style.transform=`translate(${rx}px,${ry}px) translate(-50%,-50%)`;ring.dataset.r="1"}requestAnimationFrame(loop)})()}
  /* 3 · reading progress, image parallax, count-up numbers */
  const bar=document.createElement("div");bar.className="fx-prog";bar.setAttribute("aria-hidden","true");document.body.appendChild(bar);
  const fr=new Set();
  const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?fr.add(e.target):fr.delete(e.target)),{rootMargin:"120px"});document.querySelectorAll(".framed>.art").forEach(a=>io.observe(a));
  let tk=0;const upd=()=>{tk=0;const h=document.documentElement,max=h.scrollHeight-innerHeight;bar.style.transform=`scaleX(${max>0?Math.min(1,scrollY/max):0})`;bar.style.opacity=isHome()?0:1;
    fr.forEach(a=>{const r=a.parentElement.getBoundingClientRect(),k=((r.top+r.height/2)-innerHeight/2)/innerHeight;a.style.transform=`translateY(${(k*-34).toFixed(1)}px) scale(1.14)`})};
  addEventListener("scroll",()=>{if(!tk)tk=requestAnimationFrame(upd)},{passive:true});addEventListener("hashchange",()=>setTimeout(upd,60));upd();
  const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);const el=e.target,n=+el.dataset.n,t0=performance.now();(function step(t){const k=Math.min(1,(t-t0)/1100),v=1-Math.pow(1-k,3);el.textContent=Math.round(n*v);if(k<1)requestAnimationFrame(step)})(t0)}),{threshold:.6});
  document.querySelectorAll(".stat .n").forEach(el=>{const tx=el.textContent.trim();if(/^\d{1,4}$/.test(tx)){el.dataset.n=tx;el.textContent="0";cio.observe(el)}});
})();


/* ===== Inner pages, round 2: headings blow in on the wind, cards stagger up as you arrive ===== */
(function(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const heads=[...document.querySelectorAll("main h1, main h2")].filter(h=>!h.closest("#story,#world")&&!h.children.length&&h.textContent.trim());
  heads.forEach(h=>{const tx=h.textContent;h.setAttribute("aria-label",tx);let i=0;
    h.innerHTML=tx.split(" ").map(w=>`<span class="pw" aria-hidden="true">${[...w].map(ch=>`<span class="ch" style="--i:${i++};--r:${(Math.sin(i*7.3)*60).toFixed(0)}deg;--y:${(Math.sin(i*2.1)*70).toFixed(0)}px">${ch}</span>`).join("")}</span>`).join(" ");h.classList.add("bw")});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.25});
  heads.forEach(h=>io.observe(h));
  const grp=new Map();
  document.querySelectorAll("main .card,main .feat,main .stat,main .person,main .tile,main .night").forEach(el=>{if(el.closest("#story,#world"))return;const par=el.parentElement,k=grp.get(par)||0;grp.set(par,k+1);el.style.setProperty("--d",Math.min(k,8)*70+"ms");el.classList.add("fx-rv");io.observe(el)});
})();


/* ===== Cast & Crew directory: view toggle, role chips, play filter, search ===== */
(function(){
  function init(root){if(root.dataset.cd)return;root.dataset.cd="1";
    const cards=[...root.querySelectorAll(".cc")],cnt=root.querySelector(".cast-count"),empty=root.querySelector(".cast-empty"),chips=root.querySelector(".chips");
    const q=root.querySelector("input[type=search]"),sel=root.querySelector("select");let view="person",role="all";
    function render(){const term=(q.value||"").trim().toLowerCase();let n=0;
      cards.forEach(c=>{let ok=c.dataset.kind===view;if(ok&&view==="person"&&role!=="all")ok=c.dataset.role===role;
        if(ok&&sel.value!=="all")ok=c.dataset.play==="both"||c.dataset.play===sel.value;
        if(ok&&term)ok=c.textContent.toLowerCase().includes(term)||c.dataset.role.includes(term);
        c.hidden=!ok;if(ok)n++});
      chips.style.display=view==="person"?"":"none";
      cnt.textContent="Showing "+n+" "+(view==="person"?"people":"characters")+" · all pending announcement";empty.hidden=n>0}
    root.querySelectorAll(".seg button").forEach(b=>b.addEventListener("click",()=>{view=b.dataset.view;root.querySelectorAll(".seg button").forEach(x=>{const on=x===b;x.classList.toggle("on",on);x.setAttribute("aria-selected",on)});render()}));
    chips.addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;role=b.dataset.role;chips.querySelectorAll(".chip").forEach(x=>x.classList.toggle("on",x===b));render()});
    q.addEventListener("input",render);sel.addEventListener("change",render);render()}
  const go=()=>document.querySelectorAll(".cast-dir").forEach(init);go();addEventListener("hashchange",()=>setTimeout(go,50))
})();

/* expand / collapse all accordions in a section */
document.addEventListener("click",e=>{const b=e.target.closest("[data-acc-all]");if(!b)return;const open=b.dataset.accAll==="open";b.closest(".wrap").querySelectorAll("details").forEach(d=>d.open=open)});
