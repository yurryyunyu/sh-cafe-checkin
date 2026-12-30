// Style review r1: separate overlapping map labels (3D region map .m3d-name, footprint mini-map #fpMap text).
// Only moves labels on screen; never changes cafe data.
(() => {
'use strict';
const PAD = 1.5; // keep > 1px apart (audit counts overlap when both axes intersect by > 1px)
const visible = r => r.width >= 1 && r.height >= 1;
const rect = e => { const r = e.getBoundingClientRect(); return {left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height}; };
const moved = (r, dx, dy) => ({left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy, width: r.width, height: r.height});
function hits(a, b) {
  const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return ix > 0.5 && iy > 0.5;
}
function inside(r, b) { return !b || (r.left >= b.left + 2 && r.right <= b.right - 2 && r.top >= b.top + 2 && r.bottom <= b.bottom - 2); }
function inflate(r, p) { return {left: r.left - p, right: r.right + p, top: r.top - p, bottom: r.bottom + p}; }

// labels: [{r0 (original rect), anchor: rect of its marker or null, apply(dx, dy)}]
// fixed: rects of immovable texts / markers
function candsFor(l, wide) {
  const r0 = l.r0, h = r0.height;
  const cands = [[0, 0]];
  if (l.anchor) {
    const cx = (l.anchor.left + l.anchor.right) / 2, lc = (r0.left + r0.right) / 2;
    cands.push([2 * cx - lc - lc, 0]);
    const ac = (l.anchor.top + l.anchor.bottom) / 2, rc = (r0.top + r0.bottom) / 2;
    const half = (l.anchor.bottom - l.anchor.top) / 2;
    for (const ddx of [0, -20, 20, -40, 40]) {
      cands.push([cx - lc + ddx, (ac - half - PAD - h / 2) - rc]);
      cands.push([cx - lc + ddx, (ac + half + PAD + h / 2) - rc]);
    }
  }
  // mini-map on desktop: labels are ~80px tall, so search farther (scaled to the label height), like the a9cb6e0 vertical steps
  if (wide) {
    for (let k = 1; k <= 8; k++) { cands.push([0, -k * (h * 0.5 + 1)]); cands.push([0, k * (h * 0.5 + 1)]); }
    const step = Math.max(4, h * 0.25), ry = Math.max(120, h * 5), rx = Math.max(80, l.r0.width * 0.5);
    for (let dy = -ry; dy <= ry; dy += step) for (let dx = -rx; dx <= rx; dx += 8) {
      if (dx || Math.abs(dy) > 0.1) cands.push([dx, dy]);
    }
    return cands;
  }
  const step = Math.max(4, h * 0.3);
  for (let dy = -120; dy <= 120; dy += step) for (let dx = -80; dx <= 80; dx += 8) {
    if (dx || Math.abs(dy) > 0.1) cands.push([dx, dy]);
  }
  return cands;
}
function place(labels, fixed, bounds, wide) {
  const obstacles = fixed.map(r => inflate(r, PAD));
  const order = labels.map((l, i) => i).sort((i, j) => labels[j].r0.width - labels[i].r0.width);
  const spot = new Map(); // label index -> {dx, dy, r}
  const conflicts = (r, skip) => obstacles.some(o => hits(r, o)) || [...spot.entries()].some(([k, s]) => k !== skip && hits(r, inflate(s.r, PAD)));
  const search = (i, extraOk) => {
    const l = labels[i];
    let best = null;
    for (const [dx, dy] of candsFor(l, wide)) {
      const r = moved(l.r0, dx, dy);
      if (!inside(r, bounds)) continue;
      if (conflicts(r, i)) continue;
      if (extraOk && !extraOk(r)) continue;
      const cost = Math.hypot(dx, dy) + (l.anchor ? 0 : 0);
      if (!best || cost < best.cost) best = {dx, dy, cost, r};
    }
    return best;
  };
  for (const i of order) {
    const best = search(i);
    if (best) { spot.set(i, best); continue; }
    // no free spot: try moving one already-placed label elsewhere, then place this one
    let solved = false;
    for (const j of order) {
      if (!spot.has(j) || solved) continue;
      const saved = spot.get(j);
      spot.delete(j);
      const alt = search(j, r => !hits(r, inflate(labels[i].r0, PAD)) || true);
      // find alt spots for j that leave room for i
      const lj = labels[j];
      let done = false;
      const opts = [];
      for (const [dx, dy] of candsFor(lj, wide)) {
        const r = moved(lj.r0, dx, dy);
        if (!inside(r, bounds) || conflicts(r, j)) continue;
        opts.push({dx, dy, r, cost: Math.hypot(dx, dy)});
      }
      opts.sort((a, b) => a.cost - b.cost);
      for (const o of opts.slice(0, 40)) {
        spot.set(j, o);
        const bi = search(i);
        if (bi) { spot.set(i, bi); done = true; break; }
      }
      if (!done) spot.set(j, saved); else solved = true;
    }
    if (!solved) spot.set(i, {dx: 0, dy: 0, r: labels[i].r0});
  }
  for (const [i, s] of spot.entries()) labels[i].apply(s.dx, s.dy);
}

// ---- number circles that overlap each other: nudge the circles apart (the buildings stay put) ----
function separateCircles(nos) {
  const items = nos.filter(e => visible(e.getBoundingClientRect())).map(e => ({el: e, dx: 0, dy: 0, r: rect(e)}));
  const mv = (m, dx, dy) => { m.dx += dx; m.dy += dy; m.r = moved(m.r, dx, dy); m.el.style.translate = m.dx.toFixed(1) + 'px ' + m.dy.toFixed(1) + 'px'; };
  for (let it = 0; it < 60; it++) {
    let any = false;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      const ix = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const iy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (ix > -2 && iy > -2) {
        any = true;
        if (iy <= ix) { const d = (a.r.top + a.r.bottom) <= (b.r.top + b.r.bottom) ? 1 : -1; const amt = (iy + 3) / 2; mv(a, 0, -d * amt); mv(b, 0, d * amt); }
        else { const d = (a.r.left + a.r.right) <= (b.r.left + b.r.right) ? 1 : -1; const amt = (ix + 3) / 2; mv(a, -d * amt, 0); mv(b, d * amt, 0); }
      }
    }
    if (!any) break;
  }
}

// ---- number circles cut by the map frame edge (e.g. Yongkang 1 and 2 at the top): nudge them fully inside ----
function clampCirclesToFrame(nos, wr) {
  const pad = 3;
  const L = wr.left + pad, R = wr.right - pad, T = wr.top + pad, B = wr.bottom - pad;
  for (const e of nos) {
    const r = e.getBoundingClientRect();
    if (!visible(r)) continue;
    let dx = 0, dy = 0;
    if (r.top < T) dy = T - r.top; else if (r.bottom > B) dy = B - r.bottom;
    if (r.left < L) dx = L - r.left; else if (r.right > R) dx = R - r.right;
    if (!dx && !dy) continue;
    const m = /(-?[\d.]+)px\s+(-?[\d.]+)px/.exec(e.style.translate || '');
    const cx = m ? parseFloat(m[1]) : 0, cy = m ? parseFloat(m[2]) : 0;
    e.style.translate = (cx + dx).toFixed(1) + 'px ' + (cy + dy).toFixed(1) + 'px';
  }
}

// ---- region pill (.m3d-pill, e.g. YONGKANG): keep it inside the map frame and the screen ----
function clampPills(root) {
  const pills = [...root.querySelectorAll('.m3d-pill')];
  for (const e of pills) {
    const wrap = e.closest('.m3d-wrap') || document.querySelector('.m3d-wrap');
    if (!wrap) continue;
    const wr = wrap.getBoundingClientRect();
    const L = Math.max(wr.left, 0) + 2, R = Math.min(wr.right, innerWidth) - 2;
    const r = e.getBoundingClientRect();
    if (!visible(r)) continue;
    let dx = 0;
    if (r.left < L) dx = L - r.left;
    if (r.right + dx > R) dx = R - r.right;
    if (dx) e.style.transform = e.style.transform + ' translate(' + dx.toFixed(1) + 'px, 0px)';
  }
}

// ---- 3D region map ----
function separateMap(container) {
  if (document.documentElement.dataset.theme !== 'foundation') return;
  const root = container || document;
  try { clampPills(root); } catch (e) {}
  const mks = [...root.querySelectorAll('.m3d-mk')];
  const names = mks.map(mk => mk.querySelector('.m3d-name')).filter(e => e && visible(e.getBoundingClientRect()));
  if (!names.length) return;
  names.forEach(e => { e.style.transform = ''; });
  const nos = mks.map(mk => mk.querySelector('.m3d-no')).filter(Boolean);
  nos.forEach(e => { e.style.translate = ''; });
  separateCircles(nos);
  {
    const w0 = (root.querySelector && root.querySelector('.m3d-wrap')) || (nos[0] && nos[0].closest('.m3d-wrap')) || document.querySelector('.m3d-wrap');
    if (w0) { clampCirclesToFrame(nos, w0.getBoundingClientRect()); separateCircles(nos); clampCirclesToFrame(nos, w0.getBoundingClientRect()); }
  }
  const labels = names.map(e => {
    const no = e.parentElement.querySelector('.m3d-no');
    return {r0: rect(e), anchor: no ? rect(no) : null, apply(dx, dy) { e.style.transform = 'translateY(-50%) translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)'; }};
  });
  // number circles are obstacles so a name never slides under a neighbouring marker
  const fixed = nos.filter(e => visible(e.getBoundingClientRect())).map(rect);
  // the region sign (e.g. HENGFU) drawn on the map is an obstacle too
  const labelRoot = names[0].closest('.m3d-labels') || document;
  labelRoot.querySelectorAll('.m3d-pill').forEach(e => { if (visible(e.getBoundingClientRect())) fixed.push(rect(e)); });
  const wrap = names[0].closest('.m3d-wrap') || names[0].parentElement;
  const wr = wrap.getBoundingClientRect();
  place(labels, fixed, {left: Math.max(wr.left, 0), right: Math.min(wr.right, innerWidth), top: Math.max(wr.top, 0), bottom: Math.min(wr.bottom, innerHeight)});
}

// ---- footprint mini-map (SVG) ----
function separateMini() {
  if (document.documentElement.dataset.theme !== 'foundation') return;
  const svg = document.querySelector('#fpMap svg');
  if (!svg) return;
  const vb = svg.viewBox.baseVal, sr = svg.getBoundingClientRect();
  if (!vb.width || !sr.width) return;
  const scale = sr.width / vb.width;
  const groups = [...svg.querySelectorAll('.sk-mk')];
  const labs = groups.map(g => g.querySelector('.sk-label')).filter(Boolean);
  labs.forEach(e => e.removeAttribute('transform'));
  const labels = groups.map(g => {
    const e = g.querySelector('.sk-label'); if (!e || !visible(e.getBoundingClientRect())) return null;
    const no = g.querySelector('.sk-no');
    return {r0: rect(e), anchor: no ? rect(no) : null, apply(dx, dy) { e.setAttribute('transform', 'translate(' + (dx / scale).toFixed(2) + ' ' + (dy / scale).toFixed(2) + ')'); }};
  }).filter(Boolean);
  const fixed = [...svg.querySelectorAll('text')].filter(e => !e.classList.contains('sk-label') && !e.classList.contains('sk-street') && visible(e.getBoundingClientRect())).map(rect);
  if (!labels.length) return;
  const box = svg.closest('#fpMap').getBoundingClientRect();
  place(labels, fixed, {left: Math.max(box.left, 0), right: Math.min(box.right, innerWidth), top: box.top, bottom: box.bottom}, true);
}
let miniTimer = 0;
function scheduleMini() { clearTimeout(miniTimer); miniTimer = setTimeout(() => { try { separateMini(); } catch (e) { console.warn('mini labels', e); } }, 60); }
const app = document.getElementById('app');
if (app) new MutationObserver(() => { if (document.querySelector('#fpMap svg')) scheduleMini(); }).observe(app, {childList: true, subtree: true, characterData: true});
window.addEventListener('resize', scheduleMini);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleMini);
window.SHLabels = {separateMap, separateMini};
})();
