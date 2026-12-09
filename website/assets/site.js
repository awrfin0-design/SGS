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
