// 🎉 Shanghai festival calendar + in-game town weather. Pure date maths, no network.
// Public holidays: mainland China statutory holidays exactly as published by the State Council General Office (see HOLIDAYS).
// Events: Shanghai coffee events, only where dates were officially published. Nothing is estimated — unpublished years are left out.
(() => {
'use strict';
const pad = n => String(n).padStart(2, '0'), iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const D = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
const dow = (y, m, d) => D(y, m, d).getUTCDay(); // 0 Sun … 6 Sat
const addDays = (y, m, d, k) => { const t = D(y, m, d + k); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; };
const nthDow = (y, m, wd, n) => 1 + ((wd - dow(y, m, 1) + 7) % 7) + 7 * (n - 1);
const lastDow = (y, m, wd) => { const L = D(y, m + 1, 0).getUTCDate(); return L - ((dow(y, m, L) - wd + 7) % 7); };
// Lunar New Year (正月初一). Table of published dates (timeanddate.com, 2021–2031):
// browsers' Intl Chinese-calendar data was found to be off by a day for 2027, so it is NOT used. Years outside the table are omitted.
const LNY = {2021: '02-12', 2022: '02-01', 2023: '01-22', 2024: '02-10', 2025: '01-29', 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23'};
function lunarNewYear(y) { return LNY[y] ? LNY[y].split('-').map(Number) : null; }
// Mainland China statutory holidays (法定节假日), ONLY as published by the General Office of the State Council. Nothing is computed or
// guessed: years without a published notice have no holidays here. Each entry = [id, first 放假 day, last 放假 day, 调休上班日 (weekend days that are workdays)].
//  2025: 国办发明电〔2024〕12号 https://www.gov.cn/zhengce/content/202411/content_6986382.htm
//  2026: 国办发明电〔2025〕7号  https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm
//  2027: 国务院办公厅 2026-11-05 通知 https://www.gov.cn/zhengce/content/202611/content_7085101.htm
const HOLIDAYS = {
  2025: {src: '国办发明电〔2024〕12号', d: [['newyear', '01-01', '01-01'], ['spring', '01-28', '02-04', ['01-26', '02-08']], ['qingming', '04-04', '04-06'], ['labour', '05-01', '05-05', ['04-27']], ['duanwu', '05-31', '06-02'], ['natmid', '10-01', '10-08', ['09-28', '10-11']]]},
  2026: {src: '国办发明电〔2025〕7号', d: [['newyear', '01-01', '01-03', ['01-04']], ['spring', '02-15', '02-23', ['02-14', '02-28']], ['qingming', '04-04', '04-06'], ['labour', '05-01', '05-05', ['05-09']], ['duanwu', '06-19', '06-21'], ['midautumn', '09-25', '09-27'], ['national', '10-01', '10-07', ['09-20', '10-10']]]},
  2027: {src: '国务院办公厅 2026-11-05 通知', d: [['newyear', '01-01', '01-03'], ['spring', '02-05', '02-13', ['01-31', '02-14']], ['qingming', '04-03', '04-05'], ['labour', '05-01', '05-05', ['05-08']], ['duanwu', '06-09', '06-09'], ['midautumn', '09-15', '09-15'], ['national', '10-01', '10-07', ['09-26', '10-09']]]}};
// Shanghai coffee events — only editions whose dates were published (official site / government / major media). Other years are omitted.
//  festival: 2026上海国际咖啡文化节, 主会场 虹口北外滩 4/30–5/4 (shanghai.gov.cn 2026-05-06 https://www.shanghai.gov.cn/nw15343/20260506/7087c6bd024c4f36afc44413054b23a0.html)
//  jingan:   2026上海静安咖啡文化系列活动 / 静安咖啡市集 4/8–4/12 (企鹅吃喝指南 2026-04-08 https://news.qq.com/rain/a/20260408A06EJF00)
const EVENTS = {
  2026: [['jingan', '04-08', '04-12'], ['coffeefest', '04-30', '05-04']]};

const INFO = {
  newyear: {zh: '元旦', en: "New Year's Day", icon: '🎆', kind: 'ph', note: '法定节假日。'},
  spring: {zh: '春节假期', en: 'Spring Festival holiday', icon: '🧧', kind: 'ph', note: '法定节假日（含调休）。不少独立咖啡馆春节会休息几天，出门前先看店家通知。'},
  qingming: {zh: '清明节', en: 'Qingming Festival', icon: '🌿', kind: 'ph', note: '法定节假日。'},
  labour: {zh: '劳动节', en: 'Labour Day holiday', icon: '🛠️', kind: 'ph', note: '法定节假日（含调休）。'},
  duanwu: {zh: '端午节', en: 'Dragon Boat Festival', icon: '🐉', kind: 'ph', note: '法定节假日。'},
  midautumn: {zh: '中秋节', en: 'Mid-Autumn Festival', icon: '🥮', kind: 'ph', note: '法定节假日。'},
  national: {zh: '国庆节', en: 'National Day holiday', icon: '🇨🇳', kind: 'ph', note: '法定节假日（含调休）。'},
  natmid: {zh: '国庆·中秋', en: 'National Day & Mid-Autumn holiday', icon: '🇨🇳', kind: 'ph', note: '国庆、中秋连休，法定节假日（含调休）。'},
  lny: {zh: '农历新年（正月初一）', en: 'Lunar New Year', icon: '🏮', kind: 'event', note: '正月初一。'},
  jingan: {zh: '静安咖啡文化周', en: "Jing'an Coffee Culture Week", icon: '☕', kind: 'event', note: '静安咖啡市集（第 12 年），主场在丰盛里·静安寺广场和久光百货 1618 弄。'},
  coffeefest: {zh: '上海国际咖啡文化节', en: 'Shanghai International Coffee Culture Festival', icon: '☕', kind: 'event', note: '主会场在虹口北外滩滨江，近 300 个品牌展位。'}};
const LINES = {
  newyear: ['新年快乐！新的一年也请多来喝咖啡～', '元旦还开门的店不多，你能找到我们真好！'],
  spring: ['新春快乐！过年还来喝咖啡，真有你的。', '春节街上空了好多，弄堂里特别安静～'],
  lny: ['大年初一，恭喜发财！来杯热的？', '新年快乐！来杯咖啡，新的一年精神满满～'],
  qingming: ['清明时节雨纷纷，进来躲躲雨吧。', '清明小长假，慢慢喝一杯～'],
  labour: ['五一长假！今天店里人好多呀。', '劳动节快乐，今天不用上班吧？'],
  duanwu: ['端午安康！吃过粽子了吗？', '端午假期，来杯冰美式解解暑？'],
  midautumn: ['中秋快乐！月饼配咖啡，也不错哦。', '今晚记得看月亮～'],
  national: ['国庆快乐！长假出门的人可真多。', '国庆假期，外滩人山人海，还是这里清静～'],
  natmid: ['国庆中秋一起放，八天长假！', '中秋快乐，国庆快乐！'],
  jingan: ['这几天静安咖啡市集开了，同行们都去取经了！', '咖啡市集期间到处都是咖啡人，今天的豆子特别讲究哦。'],
  coffeefest: ['北外滩的咖啡文化节开幕啦，江边全是咖啡摊！', '咖啡节这几天，整座城都是咖啡香。']};

const cache = {};
const range = (y, a, b, f) => { const [am, ad] = a.split('-').map(Number), [bm, bd] = b.split('-').map(Number); for (let t = D(y, am, ad); t <= D(y, bm, bd); t = new Date(t.getTime() + 864e5)) f(t.getUTCMonth() + 1, t.getUTCDate()); };
function list(y) {
  if (cache[y]) return cache[y];
  const out = [], put = (m, d, id, extra = {}) => { const I = INFO[id]; out.push({date: iso(y, m, d), id, zh: I.zh, en: I.en, icon: I.icon, kind: I.kind, note: I.note, approx: false, sub: false, ...extra}); };
  const H = HOLIDAYS[y];
  if (H) H.d.forEach(([id, a, b, work = []]) => { const [am, ad] = a.split('-').map(Number), [bm, bd] = b.split('-').map(Number), n = Math.round((D(y, bm, bd) - D(y, am, ad)) / 864e5) + 1;
    range(y, a, b, (m, d) => put(m, d, id, {note: `${INFO[id].note}${a}–${b} 放假${n > 1 ? `，共 ${n} 天` : ''}${work.length ? `；调休上班：${work.join('、')}` : ''}。（${H.src}）`, cont: !(m === am && d === ad)})); });
  const lny = lunarNewYear(y); if (lny) put(lny[0], lny[1], 'lny');
  (EVENTS[y] || []).forEach(([id, a, b]) => range(y, a, b, (m, d) => put(m, d, id, {note: `${INFO[id].note}${y} 年 ${a}–${b}。`, cont: `${pad(m)}-${pad(d)}` !== a})));
  out.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.kind === 'ph' ? -1 : 1));
  return (cache[y] = out);
}
const on = date => list(+String(date).slice(0, 4)).filter(f => f.date === date);
// multi-day holidays/events show once (their first day, or today if already running)
function upcoming(from, n = 6) { const y = +from.slice(0, 4), seen = new Set(); return [...list(y), ...list(y + 1)].filter(f => f.date >= from && (!f.cont || f.date === from)).filter(f => { const k = f.id + f.date.slice(0, 4); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, n); }
function line(f, seed = 0) { const L = LINES[f.id]; return L ? L[Math.abs(seed) % L.length] : ''; }
// 🌦️ in-game town weather: deterministic per Shanghai date and season (NOT a real forecast)
const WX = {sun: {zh: '晴', icon: '☀️'}, cloud: {zh: '多云', icon: '⛅'}, rain: {zh: '小雨', icon: '🌧️'}, wind: {zh: '大风', icon: '🍃'}, hot: {zh: '炎热', icon: '🔥'}};
const WXP = {spring: [['sun', .42], ['cloud', .24], ['rain', .2], ['wind', .14]], summer: [['sun', .38], ['hot', .24], ['rain', .24], ['cloud', .14]],
  autumn: [['sun', .4], ['cloud', .3], ['rain', .2], ['wind', .1]], winter: [['cloud', .4], ['rain', .32], ['sun', .2], ['wind', .08]]};
function weather(date, season) { let h = 2166136261; for (const ch of 'wx' + date) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  let r = ((h >>> 0) % 10000) / 10000; const P = WXP[season] || WXP.spring; for (const [id, p] of P) { if ((r -= p) < 0) return {id, ...WX[id]}; } return {id: P[0][0], ...WX[P[0][0]]}; }
window.Fests = {list, on, upcoming, line, nthDow, lastDow, lunarNewYear, weather, INFO, HOLIDAYS, EVENTS, workdays: y => ((HOLIDAYS[y] || {}).d || []).flatMap(h => (h[3] || []).map(w => `${y}-${w}`))};
})();
