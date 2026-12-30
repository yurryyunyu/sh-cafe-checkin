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
function place(labels, fixed, bounds) {
  const obstacles = fixed.map(r => inflate(r, PAD));
  const order = labels.map((l, i) => i).sort((i, j) => labels[j].r0.width - labels[i].r0.width);
  const placed = [];
  for (const i of order) {
    const l = labels[i], r0 = l.r0, h = r0.height, w = r0.width;
    const cands = [[0, 0]];
    // flip to the other side of its own marker
    if (l.anchor) {
      const cx = (l.anchor.left + l.anchor.right) / 2, lc = (r0.left + r0.right) / 2;
      const mirrored = 2 * cx - lc; cands.push([mirrored - lc, 0]);
      // above / below own marker
      const ac = (l.anchor.top + l.anchor.bottom) / 2, rc = (r0.top + r0.bottom) / 2;
      const half = (l.anchor.bottom - l.anchor.top) / 2;
      cands.push([cx - lc, (ac - half - PAD - h / 2) - rc]);
      cands.push([cx - lc, (ac + half + PAD + h / 2) - rc]);
    }
    for (let k = 1; k <= 8; k++) { cands.push([0, -k * (h * 0.5 + 1)]); cands.push([0, k * (h * 0.5 + 1)]); }
    for (let k = 1; k <= 6; k++) { cands.push([-k * 8, 0]); cands.push([k * 8, 0]); }
    for (let k = 1; k <= 4; k++) { cands.push([-k * 10, -k * (h * 0.6)]); cands.push([-k * 10, k * (h * 0.6)]); cands.push([k * 10, -k * (h * 0.6)]); cands.push([k * 10, k * (h * 0.6)]); }
    let best = null;
    for (const [dx, dy] of cands) {
      const r = moved(r0, dx, dy);
      if (!inside(r, bounds)) continue;
      if (obstacles.some(o => hits(r, o)) || placed.some(o => hits(r, o))) continue;
      // prefer staying near its marker and near its original spot
      const cost = Math.hypot(dx, dy);
      if (!best || cost < best.cost) best = {dx, dy, cost, r};
      if (dx === 0 && dy === 0) break;
    }
    if (!best) best = {dx: 0, dy: 0, r: r0};
    l.apply(best.dx, best.dy);
    placed.push(inflate(best.r, PAD));
  }
}

// ---- 3D region map ----
function separateMap(container) {
  if (document.documentElement.dataset.theme !== 'foundation') return;
  const root = container || document;
  const mks = [...root.querySelectorAll('.m3d-mk')];
  const names = mks.map(mk => mk.querySelector('.m3d-name')).filter(e => e && visible(e.getBoundingClientRect()));
  if (!names.length) return;
  names.forEach(e => { e.style.transform = ''; });
  const labels = names.map(e => {
    const no = e.parentElement.querySelector('.m3d-no');
    return {r0: rect(e), anchor: no ? rect(no) : null, apply(dx, dy) { e.style.transform = 'translateY(-50%) translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)'; }};
  });
  // number circles are obstacles so a name never slides under a neighbouring marker
  const fixed = mks.map(mk => mk.querySelector('.m3d-no')).filter(e => e && visible(e.getBoundingClientRect())).map(rect);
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
  place(labels, fixed, {left: Math.max(box.left, 0), right: Math.min(box.right, innerWidth), top: box.top, bottom: box.bottom});
}
let miniTimer = 0;
function scheduleMini() { clearTimeout(miniTimer); miniTimer = setTimeout(() => { try { separateMini(); } catch (e) { console.warn('mini labels', e); } }, 60); }
const app = document.getElementById('app');
if (app) new MutationObserver(() => { if (document.querySelector('#fpMap svg')) scheduleMini(); }).observe(app, {childList: true, subtree: true, characterData: true});
window.addEventListener('resize', scheduleMini);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleMini);
window.SHLabels = {separateMap, separateMini};
})();
