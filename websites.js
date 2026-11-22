// 🌐 Official website per cafe (Shanghai). Checked 2026-11-20: each URL fetched (or confirmed via search) and the page names the brand/venue.
// Only six cafes have a verified official site; the rest have no button (most Shanghai indie cafes use 小红书 / 大众点评 / 公众号 instead).
(() => {
const W = {"volcan": {"u": "https://cafevolcan.com/", "t": "web"}, "bigsur": {"u": "https://bigsurcafe.com/pages/about", "t": "web"}, "brewisland": {"u": "https://brewislandcoffee.com/zh/", "t": "web"}, "roastery": {"u": "https://roastery.starbucks.com.cn/", "t": "web"}, "bluebottle": {"u": "https://www.bluebottlecoffee.com.cn/", "t": "web"}, "manner": {"u": "https://www.wearemanner.com/", "t": "web"}};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const of = c => (c && W[c.id]) || null;
const label = s => s.t === 'ig' ? 'Instagram' : '官网';
const ICON = {web: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M1.8 8h12.4M8 1.8c2 2 2 10.4 0 12.4M8 1.8c-2 2-2 10.4 0 12.4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
  ig: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="3.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="8" r="2.8" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="11.6" cy="4.4" r=".9" fill="currentColor"/></svg>'};
const btnHtml = (c, cls = 'btn ghost') => { const s = of(c); return s ? `<a class="web-btn ${cls} ${s.t}" id="webLink" href="${esc(s.u)}" target="_blank" rel="noopener" data-web="${esc(c.id)}" aria-label="打开 ${esc(c.name)} 的${label(s)}"><i class="web-ic">${ICON[s.t]}</i>${label(s)}</a>` : ''; };
// cards are themselves links, so the card icon is a span[role=link] opened by the handler below (new tab, noopener)
const chipHtml = c => { const s = of(c); return s ? `<span class="web-chip ${s.t}" role="link" tabindex="0" data-web-href="${esc(s.u)}" data-web="${esc(c.id)}" title="${label(s)}" aria-label="打开 ${esc(c.name)} 的${label(s)}"><i class="web-ic">${ICON[s.t]}</i></span>` : ''; };
const open = el => { const a = document.createElement('a'); a.href = el.dataset.webHref; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); };
document.addEventListener('click', e => { const s = e.target.closest && e.target.closest('[data-web-href]'); if (!s) return; e.preventDefault(); e.stopPropagation(); open(s); }, true);
document.addEventListener('keydown', e => { const s = e.target.closest && e.target.closest('[data-web-href]'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(s); } });
window.Websites = {of, btnHtml, chipHtml, label, get all() { return W; }};
})();
