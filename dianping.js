// 大众点评：详情页「看地图 / 看评价」和列表芯片都打开大众点评。
// 有核实过的 shop id 时直达店铺页 / 评价页；没有 id 时用上海站店名搜索，避免链到错店。
(() => {
'use strict';
const CITY = 1; // 上海
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const shopId = c => (c && c.dianping && String(c.dianping).trim()) || '';
function searchUrl(c) {
  const q = [c && c.name, c && c.address].filter(Boolean).join(' ');
  return 'https://www.dianping.com/search/keyword/' + CITY + '/0_' + encodeURIComponent(q || (c && c.name) || '咖啡');
}
function shopUrl(c) {
  const id = shopId(c);
  return id ? 'https://www.dianping.com/shop/' + encodeURIComponent(id) : searchUrl(c);
}
function reviewUrl(c) {
  const id = shopId(c);
  return id ? 'https://www.dianping.com/shop/' + encodeURIComponent(id) + '/review_all' : searchUrl(c);
}
const mapBtnHtml = (c, cls = 'btn ghost', id = 'dpMapLink') =>
  `<a class="dp-btn ${cls}"${id ? ` id="${id}"` : ''} href="${esc(shopUrl(c))}" target="_blank" rel="noopener" data-dp="${esc(c.id)}" data-dp-kind="map" aria-label="在大众点评看 ${esc(c.name)} 的地图">🧭 在大众点评看地图</a>`;
const btnHtml = (c, cls = 'btn ghost', label = '在大众点评看评价', id = 'dpReviewLink') =>
  `<a class="dp-btn ${cls}"${id ? ` id="${id}"` : ''} href="${esc(reviewUrl(c))}" target="_blank" rel="noopener" data-dp="${esc(c.id)}" data-dp-kind="review" aria-label="在大众点评看 ${esc(c.name)} 的评价">★ ${label}</a>`;
const chipHtml = c =>
  `<span class="gr-btn chip-sm dp-chip" role="link" tabindex="0" data-dp-href="${esc(reviewUrl(c))}" data-dp="${esc(c.id)}" aria-label="在大众点评看 ${esc(c.name)} 的评价">★ 看大众点评</span>`;
const openChip = el => { const a = document.createElement('a'); a.href = el.dataset.dpHref; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); };
document.addEventListener('click', e => { const s = e.target.closest('[data-dp-href]'); if (!s) return; e.preventDefault(); e.stopPropagation(); openChip(s); }, true);
document.addEventListener('keydown', e => { const s = e.target.closest && e.target.closest('[data-dp-href]'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openChip(s); } });
window.Dianping = {shopUrl, reviewUrl, searchUrl, shopId, mapBtnHtml, btnHtml, chipHtml};
})();
