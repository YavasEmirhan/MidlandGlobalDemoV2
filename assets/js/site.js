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

  // label stacked table cells with their column heading (used on phones)
  for (const t of document.querySelectorAll('table.stack')) {
    const heads = [...t.tHead.rows[0].cells].map(c => c.textContent.trim());
    for (const r of t.tBodies[0].rows) [...r.cells].forEach((c, i) => { c.dataset.l = heads[i] || ''; });
  }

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

  // quote forms: preview only, no backend yet
  for (const form of document.querySelectorAll('form.rfq')) {
    const out = form.querySelector('.rfq-status');
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (out) { out.hidden = false; out.focus(); }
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
