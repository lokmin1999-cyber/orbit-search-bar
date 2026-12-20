(() => {
  const CX = 423, CY = 85, R = 64, HALF = 21;
  const form = document.getElementById('search');
  const input = document.getElementById('q');
  const go = document.getElementById('go');
  const hl = document.getElementById('highlight');
  const tabs = [...document.querySelectorAll('#tabs button')];
  const results = document.getElementById('results');
  const fit = document.getElementById('fit');

  const pos = deg => {
    const a = deg * Math.PI / 180;
    return [CX + R * Math.cos(a) - HALF, CY + R * Math.sin(a) - HALF];
  };
  const place = (el, deg) => { const [x, y] = pos(deg); el.style.left = x + 'px'; el.style.top = y + 'px'; };

  tabs.forEach(t => place(t, +t.dataset.angle));

  /* slide the highlight along the arc, not in a straight line */
  let current = +tabs[0].dataset.angle, raf;
  place(hl, current);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function moveTo(target) {
    cancelAnimationFrame(raf);
    if (reduce) { current = target; place(hl, current); return; }
    const from = current, t0 = performance.now(), dur = 420;
    const ease = p => 1 - Math.pow(1 - p, 3);
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      current = from + (target - from) * ease(p);
      place(hl, current);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  let type = 'Images';
  function select(btn, focus) {
    tabs.forEach(t => t.setAttribute('aria-checked', t === btn));
    tabs.forEach(t => t.tabIndex = t === btn ? 0 : -1);
    type = btn.dataset.type;
    input.placeholder = 'Search ' + type.toLowerCase();
    moveTo(+btn.dataset.angle);
    if (focus) btn.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { select(t); input.focus(); if (input.value.trim()) run(); });
    t.addEventListener('keydown', e => {
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!k) return;
      e.preventDefault();
      select(tabs[(i + k + tabs.length) % tabs.length], true);
    });
  });
  tabs.forEach((t, i) => t.tabIndex = i ? -1 : 0);

  /* open / close the arc */
  const open = () => form.classList.add('open');
  const close = () => { if (!input.value.trim()) form.classList.remove('open'); };
  input.addEventListener('focus', open);
  form.addEventListener('pointerdown', open);
  document.addEventListener('pointerdown', e => { if (!form.contains(e.target)) close(); });

  /* search */
  const icons = {
    Images: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><circle cx="8.5" cy="8.5" r="1.6"/><path d="M21 15.5l-5-5L5 21"/>',
    Places: '<path d="M12 21.5s-7-6.1-7-11.5a7 7 0 0114 0c0 5.4-7 11.5-7 11.5z"/><circle cx="12" cy="10" r="2.5"/>',
    News:   '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M7 8.5h5M7 12h10M7 15.5h10"/>',
    Videos: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M10 8.5l5.5 3.5-5.5 3.5z"/>'
  };
  const samples = {
    Images: ['Photo collection', 'High resolution, 24 images'],
    Places: ['Nearby spots', 'Open now, 1.2 km away'],
    News:   ['Latest headlines', 'Updated 5 minutes ago'],
    Videos: ['Watch and learn', 'Top rated, 8 min']
  };
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function run() {
    const q = input.value.trim();
    go.classList.remove('pulse'); void go.offsetWidth; go.classList.add('pulse');
    if (!q) { input.focus(); return; }
    const [title, sub] = samples[type];
    results.hidden = false;
    results.innerHTML = `<h2>${type} results for “${esc(q)}”</h2>` +
      [1, 2, 3].map(n => `<article class="card"><i><svg viewBox="0 0 24 24">${icons[type]}</svg></i>
        <div><b>${esc(q)}: ${title} ${n}</b><span>${sub}</span></div></article>`).join('');
  }
  form.addEventListener('submit', e => { e.preventDefault(); run(); });

  /* keep the component fully visible on small screens */
  function fitScreen() {
    const s = Math.min(1, (innerWidth - 32) / 508);
    fit.style.transform = `scale(${s})`;
    fit.style.marginBottom = `${-170 * (1 - s)}px`;
    fit.style.width = '508px';
  }
  addEventListener('resize', fitScreen); fitScreen();

  /* intro: arc unfolds once the page is ready */
  setTimeout(() => { input.focus(); open(); }, 350);
})();
