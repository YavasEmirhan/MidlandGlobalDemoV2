{
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (!hasGsap) root.classList.remove('js');

  // hero headline types itself out once, left to right (motion only; the full text stays in aria-label)
  const h1 = document.querySelector('.hero h1');
  if (h1 && root.classList.contains('js')) {
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
    const chars = [];
    for (const ln of h1.querySelectorAll('.ln > span')) {
      const t = ln.textContent; ln.textContent = ''; ln.setAttribute('aria-hidden', 'true');
      for (const c of t) { const sp = document.createElement('span'); sp.className = 'ch'; sp.textContent = c; ln.appendChild(sp); chars.push(sp); }
    }
    const caret = document.createElement('span'); caret.className = 'caret'; caret.setAttribute('aria-hidden', 'true');
    chars[0].before(caret);
    h1.style.visibility = 'visible';
    const dur = 1100;
    let shown = 0, t0 = 0;
    // time-based, but never more than two letters per frame, so a busy first load still reads as typing
    const tick = now => {
      if (!t0) t0 = now + 120;
      const n = Math.min(chars.length, shown + 2, Math.max(0, Math.floor((now - t0) / dur * chars.length)));
      if (n > shown) { while (shown < n) chars[shown++].classList.add('on'); chars[shown - 1].after(caret); }
      if (shown < chars.length) requestAnimationFrame(tick);
      else { setTimeout(() => caret.classList.add('out'), 1100); setTimeout(() => caret.remove(), 1500); }
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(tick));
  }

  // ---- page language: English pages and their Spanish twins (*-es.html)
  const ES = document.documentElement.lang.startsWith('es');
  const TXT = ES ? { one: 'producto', many: 'productos', remove: 'Quitar ', tz: ', hora del Centro', loc: 'es' }
                 : { one: 'product', many: 'products', remove: 'Remove ', tz: ', Central Time', loc: 'en-US' };

  // ---- quote list, shared by the catalog pages, the tray and the contact page
  const QKEY = 'mgs-quote';
  let qMem = [];
  const qLoad = () => { try { const v = JSON.parse(localStorage.getItem(QKEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return qMem; } };
  const qSave = list => { qMem = list; try { localStorage.setItem(QKEY, JSON.stringify(list)); } catch (e) {} };
  // a list can also arrive in the URL (contact.html?q=sbr,nbr), for browsers without storage
  const qParam = new URLSearchParams(location.search).get('q');
  const tray = document.querySelector('.tray');
  const addBtns = [...document.querySelectorAll('.card .add')];
  const names = Object.fromEntries(addBtns.map(b => [b.dataset.id, b.dataset.name]));
  const syncQuote = () => {
    const list = qLoad();
    const ids = new Set(list.map(x => x.id));
    addBtns.forEach(b => b.setAttribute('aria-pressed', String(ids.has(b.dataset.id))));
    if (!tray) return;
    tray.hidden = list.length === 0;
    tray.querySelector('.tray-n').textContent = list.length;
    tray.querySelector('.tray-w').textContent = list.length === 1 ? TXT.one : TXT.many;
    tray.querySelector('.tray-list').textContent = list.map(x => x.name.split(' ')[0]).join(', ');
    const ta = tray.querySelector('a');
    ta.href = ta.getAttribute('href').split('?')[0] + '?q=' + encodeURIComponent(list.map(x => x.id).join(','));
  };
  addBtns.forEach(b => b.addEventListener('click', () => {
    let list = qLoad();
    if (list.some(x => x.id === b.dataset.id)) list = list.filter(x => x.id !== b.dataset.id);
    else list.push({ id: b.dataset.id, name: b.dataset.name });
    qSave(list); syncQuote();
  }));
  tray?.querySelector('[data-clear]').addEventListener('click', () => { qSave([]); syncQuote(); });
  syncQuote();

  // ---- catalog: group tabs, application filter, first six cards, then "view all"
  document.querySelectorAll('.cat').forEach(cat => {
    const cards = [...cat.querySelectorAll('.card')];
    const tabs = [...cat.querySelectorAll('.tabs button')];
    const sel = cat.querySelector('.appsel select');
    const more = cat.querySelector('.more');
    const moreBtn = more.querySelector('button');
    const count = cat.querySelector('.cat-count b');
    const empty = cat.querySelector('.cat-empty');
    const limit = () => matchMedia('(max-width: 620px)').matches ? 3 : 6;
    let fam = 'all', all = false;
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
      let k = 0;
      es.forEach(e => { if (e.isIntersecting) { e.target.style.animationDelay = (k++ * 0.08) + 's'; e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' }) : null;
    const render = () => {
      const app = sel.value;
      const match = cards.filter(c => (fam === 'all' || fam.split(',').includes(c.dataset.fam)) && (!app || c.dataset.app.split(' ').includes(app)));
      const filtered = fam !== 'all' || app;
      const shown = filtered || all ? match : match.slice(0, limit());
      cards.forEach(c => {
        const on = shown.includes(c);
        if (on && c.classList.contains('off')) { c.classList.remove('in'); io ? io.observe(c) : c.classList.add('in'); }
        c.classList.toggle('off', !on);
      });
      count.textContent = match.length;
      empty.hidden = match.length > 0;
      more.hidden = filtered || all || match.length <= limit();
      moreBtn.setAttribute('aria-expanded', String(all));
    };
    cards.forEach(c => { c.classList.add('off'); });
    tabs.forEach(t => t.addEventListener('click', () => {
      fam = t.dataset.fam;
      tabs.forEach(x => x.setAttribute('aria-pressed', String(x === t)));
      render();
    }));
    sel.addEventListener('change', render);
    moreBtn.addEventListener('click', () => {
      all = true; render();
      const first = cards.filter(c => !c.classList.contains('off'))[limit()];
      first?.querySelector('.add').focus({ preventScroll: true });
    });
    empty.querySelector('[data-reset]').addEventListener('click', () => { sel.value = ''; tabs[0].click(); });
    // old links such as rubber.html#natural open that group
    const anchor = location.hash && document.querySelector(`.anchor${location.hash.replace(/[^#\w-]/g, '')}`);
    const tab = anchor && tabs.find(t => t.dataset.fam === anchor.dataset.tab);
    if (tab) { tab.click(); requestAnimationFrame(() => cat.scrollIntoView()); } else render();
  });

  // ---- contact page: show the picked products and send them with the form
  const qbox = document.querySelector('.qlist');
  if (qbox) {
    if (qParam) {
      const have = qLoad();
      const ids = qParam.split(',').filter(Boolean);
      if (!have.length && ids.length) qSave(ids.map(id => ({ id, name: id.toUpperCase() })));
    }
    const form = document.querySelector('.rfq');
    let hidden = form.querySelector('input[name=items]');
    if (!hidden) { hidden = document.createElement('input'); hidden.type = 'hidden'; hidden.name = 'items'; form.prepend(hidden); }
    let local = {};
    try { local = JSON.parse(qbox.dataset.names || '{}'); } catch (e) {}
    const label = x => local[x.id] || x.name;
    const draw = () => {
      const list = qLoad();
      qbox.hidden = list.length === 0;
      qbox.querySelector('.q-n').textContent = list.length;
      const ul = qbox.querySelector('ul');
      ul.textContent = '';
      list.forEach(x => {
        const li = document.createElement('li');
        const [code, ...rest] = label(x).split(' ');
        const t = document.createElement('span');
        const b = document.createElement('b'); b.textContent = code;
        t.append(b, document.createTextNode(' ' + rest.join(' ')));
        const rm = document.createElement('button');
        rm.type = 'button'; rm.setAttribute('aria-label', TXT.remove + label(x)); rm.textContent = '\u2715';
        rm.addEventListener('click', () => { qSave(qLoad().filter(y => y.id !== x.id)); draw(); });
        li.append(t, rm); ul.append(li);
      });
      hidden.value = list.map(label).join('; ');
      const prod = form.querySelector('select[name=product]');
      if (prod && list.length) { prod.required = false; }
    };
    draw();
  }

  // ---- contact page: live local time at the office
  const clock = document.querySelector('[data-clock]');
  if (clock) {
    const day = document.querySelector('[data-clock-day]');
    const tick = () => {
      const now = new Date();
      clock.textContent = new Intl.DateTimeFormat(TXT.loc, { timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
      const wd = new Intl.DateTimeFormat(TXT.loc, { timeZone: 'America/Chicago', weekday: 'long' }).format(now);
      day.textContent = wd.charAt(0).toUpperCase() + wd.slice(1) + TXT.tz;
    };
    tick(); setInterval(tick, 20000);
  }

  // label stacked table cells with their column heading (used on phones)
  for (const t of document.querySelectorAll('table.stack')) {
    const heads = [...t.tHead.rows[0].cells].map(c => c.textContent.trim());
    for (const r of t.tBodies[0].rows) [...r.cells].forEach((c, i) => { c.dataset.l = heads[i] || ''; });
  }

  // Products dropdown in the main nav: opens on click, closes on Esc, outside click or focus leaving it
  document.querySelectorAll('.dd').forEach(dd => {
    const b = dd.querySelector('.dd-btn');
    const set = open => { dd.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); };
    b.addEventListener('click', e => { e.stopPropagation(); set(!dd.classList.contains('open')); });
    document.addEventListener('click', e => { if (!dd.contains(e.target)) set(false); });
    dd.addEventListener('keydown', e => { if (e.key === 'Escape' && dd.classList.contains('open')) { e.stopPropagation(); set(false); b.focus(); } });
    dd.addEventListener('focusout', e => { if (!dd.contains(e.relatedTarget)) set(false); });
  });

  // mobile menu
  const btn = document.querySelector('.menu-btn');
  const nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });
  }

  // header gets slimmer once the page scrolls
  const top = document.querySelector('.top');
  const onScroll = () => top && top.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // footer year
  const y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());

  // product links arrive as contact.html#q-sbr
  const sel = document.getElementById('product');
  if (sel && location.hash.startsWith('#q-')) {
    const v = location.hash.slice(3);
    if ([...sel.options].some(o => o.value === v)) sel.value = v;
  }

  // quote forms: sent to /api/quote, which emails the request to Midland
  const MSG = ES ? {
    sending: 'Enviando…', ok: 'Gracias. Recibimos su solicitud y le responderemos por escrito a la brevedad.',
    fail: 'No pudimos enviar su solicitud. Inténtelo de nuevo o escríbanos a info@midlandglobalsupply.com.',
    preview: 'Vista previa: el formulario se conecta cuando el sitio esté publicado. Mientras tanto, escríbanos a info@midlandglobalsupply.com.'
  } : {
    sending: 'Sending…', ok: 'Thank you. We received your request and will reply in writing shortly.',
    fail: 'We could not send your request. Please try again or email info@midlandglobalsupply.com.',
    preview: 'Preview: the form goes live with the published site. Until then, email info@midlandglobalsupply.com.'
  };
  for (const form of document.querySelectorAll('form.rfq')) {
    const out = form.querySelector('.rfq-status');
    const btn = form.querySelector('button[type=submit]');
    const say = (text, kind) => { out.textContent = text; out.dataset.kind = kind; out.hidden = false; out.focus(); };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const data = new FormData(form);
      const pg = (location.pathname.split('/').pop() || 'index').replace(/(-es)?\.html$/, '');
      data.set('page', (ES ? 'Spanish site, ' : 'English site, ') + (pg === 'index' ? 'home' : pg) + ' page');
      data.set('items', qLoad().map(x => x.id).join(','));
      const label = btn.textContent; btn.disabled = true; btn.textContent = MSG.sending;
      try {
        const r = await fetch(form.getAttribute('action'), { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        // no JSON back means the sending code is not on this server (demo hosting): say so instead of failing
        if (!(r.headers.get('content-type') || '').includes('application/json')) { say(MSG.preview, 'info'); return; }
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ok) throw new Error(j.error || r.status);
        say(MSG.ok, 'ok'); form.reset(); qSave([]); syncQuote(); if (qbox) qbox.hidden = true;
      } catch (err) {
        say(MSG.fail, 'error');
      } finally { btn.disabled = false; btn.textContent = label; }
    });
  }

  // product panels: the last hovered or focused panel stays open
  const panels = [...document.querySelectorAll('.panel')];
  const openPanel = p => panels.forEach(x => x.classList.toggle('is-on', x === p));
  panels.forEach(p => { p.addEventListener('mouseenter', () => openPanel(p)); p.addEventListener('focus', () => openPanel(p)); });

  // order steps: the picture follows the step in view
  const stepPics = [...document.querySelectorAll('.how-pic img')];
  const steps = [...document.querySelectorAll('.how li')];
  const setStep = i => {
    stepPics.forEach(im => im.classList.toggle('on', im.dataset.i === String(i)));
    steps.forEach(li => li.classList.toggle('on', li.dataset.i === String(i)));
  };

  // rubber page filter
  const fbtns = [...document.querySelectorAll('.filter button')];
  const fout = document.querySelector('.filter output');
  const frows = [...document.querySelectorAll('tr[data-tags]')];
  const applyFilter = key => {
    let n = 0;
    for (const r of frows) {
      const show = key === 'all' || r.dataset.tags.split(' ').includes(key);
      r.hidden = !show; r.classList.toggle('hit', show && key !== 'all'); if (show) n++;
    }
    for (const g of document.querySelectorAll('.grp')) {
      g.hidden = ![...g.querySelectorAll('tr[data-tags]')].some(r => !r.hidden);
    }
    fbtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === key)));
    if (fout) fout.textContent = key === 'all' ? '' : `${n} matching ${n === 1 ? 'type' : 'types'}`;
    if (hasGsap) ScrollTrigger.refresh();
  };
  fbtns.forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.f)));

  // ---------------- motion ----------------
  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 861px)' }, ctx => {
      const { motion, wide } = ctx.conditions;

      if (motion) {

        // sections fade up as they enter
        gsap.set('[data-reveal]', { opacity: 0, y: 28 });
        ScrollTrigger.batch('[data-reveal]', {
          start: 'top 88%', once: true,
          onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.08, overwrite: true })
        });

        // map: lanes draw in once, then a few small ships keep moving along the main lanes
        const map = document.querySelector('.map');
        const startShips = () => {
          const svg = map.querySelector('svg'), layer = svg.querySelector('.ships'), NS = 'http://www.w3.org/2000/svg';
          const ships = [];
          [...svg.querySelectorAll('.rt.main')].forEach((lane, i) => {
            const L = lane.getTotalLength();
            for (let k = 0; k < 2; k++) {
              const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'ship');
              const p = document.createElementNS(NS, 'path'); p.setAttribute('d', 'M6,0L-4.5,-4L-2,0L-4.5,4Z');
              g.appendChild(p); layer.appendChild(g);
              ships.push({ g, lane, L, d: L * ((k * 0.5 + i * 0.17) % 1) });
            }
          });
          let on = true, last = performance.now();
          new IntersectionObserver(([e]) => { on = e.isIntersecting; map.classList.toggle('paused', !on); if (on) { last = performance.now(); requestAnimationFrame(frame); } }).observe(map);
          function frame(now) {
            if (!on) return;
            const dt = Math.min(0.1, (now - last) / 1000); last = now;
            const sc = 1.3 * Math.max(1, 1200 / svg.getBoundingClientRect().width * 0.9);
            for (const s of ships) {
              s.d = (s.d + 34 * dt) % s.L;
              const a = s.lane.getPointAtLength(s.d), b = s.lane.getPointAtLength(Math.min(s.L, s.d + 2));
              const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
              s.g.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${sc.toFixed(2)})`);
              s.g.style.opacity = Math.min(1, s.d / 40, (s.L - s.d) / 40).toFixed(2);
            }
            requestAnimationFrame(frame);
          }
          requestAnimationFrame(frame);
        };
        if (map) {
          gsap.timeline({ scrollTrigger: { trigger: map, start: 'top 72%', once: true } })
            .to('.map .hq', { opacity: 1, duration: 0.4 })
            .to('.map .rt.main', { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.12 }, 0.1)
            .to('.map .ov', { opacity: 1, duration: 0.6 }, 0.2)
            .to('.map .rt.sub', { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out', stagger: 0.05 }, 0.9)
            .to('.map .pt', { opacity: 1, duration: 0.3, stagger: 0.02 }, 1.4)
            .to('.map .co', { opacity: 1, duration: 0.45, stagger: 0.06 }, 1.3)
            .add(() => { map.classList.add('live'); startShips(); });
        }
      }

      if (motion && wide) {
        // supply chain: the 3D logo turns as you scroll, each quarter brings in its step
        const chain = document.querySelector('.chain');
        if (chain) {
          const minis = [...chain.querySelectorAll('.steplabel span')];
          const arts = [...chain.querySelectorAll('.stage article')];
          let cur = -1;
          const show = i => {
            if (i === cur) return; cur = i;
            minis.forEach((n, k) => n.classList.toggle('on', k === i));
            arts.forEach((a, k) => a.classList.toggle('on', k === i));
          };
          ScrollTrigger.create({
            trigger: chain.querySelector('.pin'), start: 'top top', end: '+=260%', pin: true, scrub: 0.6,
            onUpdate: self => {
              show(Math.min(3, Math.floor(self.progress * 4 + 0.08)));
              if (window.midlandLogo) window.midlandLogo.setProgress(self.progress);
            }
          });
          show(0);
        }
      }

      if (wide && steps.length) {
        steps.forEach((li, i) => ScrollTrigger.create({
          trigger: li, start: 'top 55%', end: 'bottom 55%',
          onToggle: self => { if (self.isActive) setStep(i); }
        }));
      }
    });
  }
}
