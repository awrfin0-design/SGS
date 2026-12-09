/* SGS wireframes: nav, annotations toggle, cookie consent, carousels, demo forms, home reveal. */
{
  const store = {
    get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
    set(k,v){ try { localStorage.setItem(k,v); } catch(e){} }
  };
  const hdr = document.querySelector('.hdr');
  const items = [...document.querySelectorAll('.mi')];

  /* ---- primary nav: click to open mega-menus, Escape / outside click closes ---- */
  const closeAll = (except) => items.forEach(mi => {
    if (mi === except) return;
    mi.classList.remove('open');
    mi.querySelector('.mt').setAttribute('aria-expanded','false');
  });
  items.forEach(mi => {
    const b = mi.querySelector('.mt');
    b.addEventListener('click', () => {
      const open = !mi.classList.contains('open');
      closeAll(mi);
      mi.classList.toggle('open', open);
      b.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = items.find(mi => mi.classList.contains('open'));
    if (open){ closeAll(); open.querySelector('.mt').focus(); }
    if (hdr && hdr.classList.contains('nav-open')) toggleNav(false);
  });
  document.addEventListener('click', e => { if (!e.target.closest('.mi')) closeAll(); });

  const burger = document.querySelector('.burger');
  const toggleNav = (force) => {
    const open = force ?? !hdr.classList.contains('nav-open');
    hdr.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.querySelector('.sr').textContent = open ? 'Close menu' : 'Open menu';
  };
  if (burger) burger.addEventListener('click', () => toggleNav());

  /* Phase 2 / post-March items are not links yet */
  document.querySelectorAll('.off,[aria-disabled=true]').forEach(el =>
    el.addEventListener('click', e => e.preventDefault()));

  /* ---- sticky header shadow + home opening reveal ---- */
  const reveal = document.getElementById('reveal');
  const onScroll = () => {
    if (hdr) hdr.classList.toggle('scrolled', scrollY > 8);
    if (reveal){
      const r = reveal.getBoundingClientRect();
      const span = reveal.offsetHeight - innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
      reveal.style.setProperty('--p', p.toFixed(3));
    }
  };
  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', onScroll);
  onScroll();

  /* ---- annotation layer toggle ---- */
  const nb = document.getElementById('notes-btn');
  const setNotes = (on) => {
    document.body.classList.toggle('no-notes', !on);
    if (nb) nb.setAttribute('aria-pressed', String(on));
    store.set('sgs-notes', on ? '1' : '0');
  };
  setNotes(store.get('sgs-notes') !== '0');
  if (nb) nb.addEventListener('click', () => setNotes(document.body.classList.contains('no-notes')));

  const jump = document.getElementById('jump');
  if (jump) jump.addEventListener('change', () => { if (jump.value) location.href = jump.value; });

  /* ---- cookie consent ---- */
  const banner = document.getElementById('cookie');
  const dlg = document.getElementById('ck-dlg');
  const saveConsent = (v) => { store.set('sgs-consent', v); if (banner) banner.hidden = true; };
  if (banner && !store.get('sgs-consent')) banner.hidden = false;
  document.querySelectorAll('[data-ck]').forEach(b => b.addEventListener('click', () => {
    const a = b.dataset.ck;
    if (a === 'prefs'){ if (dlg && dlg.showModal) dlg.showModal(); return; }
    if (a === 'all' || a === 'none'){
      dlg && dlg.querySelectorAll('input[data-opt]').forEach(i => i.checked = a === 'all');
      saveConsent(a);
    }
    if (a === 'save') saveConsent('custom');
    if (dlg && dlg.open) dlg.close();
  }));

  /* ---- carousels (native scroll-snap + buttons + arrow keys) ---- */
  document.querySelectorAll('[data-car]').forEach(wrap => {
    const track = wrap.querySelector('.car');
    const step = (d) => {
      const card = track.firstElementChild;
      const w = card ? card.getBoundingClientRect().width + 24 : track.clientWidth;
      track.scrollBy({left: d * w, behavior: 'smooth'});
    };
    wrap.querySelector('[data-prev]')?.addEventListener('click', () => step(-1));
    wrap.querySelector('[data-next]')?.addEventListener('click', () => step(1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight'){ e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft'){ e.preventDefault(); step(-1); }
    });
  });

  /* ---- sub-nav: highlight current section ---- */
  const sublinks = [...document.querySelectorAll('.subnav a[href^="#"]')];
  if (sublinks.length && 'IntersectionObserver' in window){
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      sublinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
    }), {rootMargin: '-40% 0px -55% 0px'});
    sublinks.forEach(a => { const s = document.querySelector(a.getAttribute('href')); if (s) io.observe(s); });
  }

  /* ---- demo forms: no backend in wireframe; show the success state ---- */
  document.querySelectorAll('form').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const ok = f.querySelector('.ok');
    if (ok){ f.classList.add('sent'); ok.classList.add('show'); ok.setAttribute('tabindex','-1'); ok.focus(); }
  }));
  document.querySelectorAll('[data-reset]').forEach(b => b.addEventListener('click', () => {
    const f = b.closest('form'); f.classList.remove('sent'); f.querySelector('.ok').classList.remove('show'); f.reset();
  }));
}
