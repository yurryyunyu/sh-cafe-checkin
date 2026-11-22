# 上海咖啡打卡 · Shanghai Cafe Check-in

A cozy town-building game for checking in to 50 real Shanghai specialty cafes: photo check-ins, a 3D village map, villager baristas, quests, a coin shop, a bean collection, a China holiday + Shanghai coffee-event calendar, a coffee-education main story, 大众点评 map and review links (Dianping). Five themes: 🏰 城镇 (default), 🐄 牧场, pixel valley, JRPG and hand-drawn sketch. Forked from the Melbourne build (`melb-cafe-checkin`); gameplay is identical, data and place names are Shanghai.

**Planned URL (not published yet):** https://yurryyunyu.github.io/sh-cafe-checkin/ — see `docs/DEPLOY.md`.

Screenshots (390×844): `docs/home.png`, `docs/map-sketch.png`, `docs/map-real.png`, `docs/checkin.png`, `docs/detail.png`, `docs/beans.png`, `docs/calendar.png`.

## Cafes
50 cafes, researched 2026-11-20: `research/cafes-50.md` (human-readable, every source) and `research/cafes-50.json` (master; data.js is generated from it).
Areas: HENGFU 衡复·武康路 (9) · YONGKANG 永康·太原路 (10) · JING'AN 静安·南京西路 (12) · HUANGPU 黄浦·新天地·外滩 (7) · 更多 (12: 愚园路/前滩/陆家嘴/滨江/北外滩/杨浦/松江…).
Internal region ids are still `city / richmond / northmel / brunswick / more` (story, art and saves key off them); only the labels changed.
Coordinates are WGS84 for the OSM tiles; a few are approximate and say so on the detail page. Each detail page links to 高德地图 (`uri.amap.com/marker`, GCJ-02).

## Developer notes
Static mobile web app, no backend; data in localStorage. Serve the folder with any static host (HTTPS needed for camera/geolocation on phones).
- config.js — the only place for keys: GOOGLE_MAPS_API_KEY (+ optional GOOGLE_MAP_ID), VISION_API, GOOGLE_FORM.
- Google APIs to enable for the key: Maps JavaScript API, Places API (New). Restrict the key by HTTP referrer — see **Google 评价 / Google reviews** below.
- Google Form: create short-answer questions 咖啡馆/区域/点的东西/总评分/口味/颜值/性价比/心得/日期, take FORM_ID from .../forms/d/e/<FORM_ID>/viewform and entry.<id>s from a pre-filled link.
- Menus in data.js are SAMPLE data (`MENU_VERIFIED=false`), not any cafe's real menu. The only sourced items are the 15 entries in signatures.js (each with its source URL).
Local test: python3 -m http.server 8787 ; tests: /workspace/pwtest-sh/*.mjs (BASE http://localhost:8099/sh-cafe-checkin/ or :8787)
- 🫘 拍豆子 (beans.js): camera button → 打卡 / 拍豆子. Bag-label photo → on-device OCR with self-hosted Tesseract.js 7 (vendor/tesseract: worker + wasm core + eng / chi_sim best_int data; lazy-loaded on first use, cached by the SW on first use, never precached). 识别中文 toggle loads chi_sim only on demand. Fields parsed heuristically (roaster, origin, region, farm, variety, process, roast, roast date, altitude, notes, weight); if VISION_API.ENDPOINT is set the photo goes there for JSON extraction first, falling back to OCR. Saved in localStorage `scc.beans`; list/search `#/beans`, detail `#/bean/<id>` with copy/share/edit/delete. If OCR fails to load, manual entry + 重新解析 still work.
- ❤️ 体力 / HP (stamina): max 100, each check-in on today's Shanghai date costs 20 (5 cafes empties it), floors at 0. Derived purely from check-in dates, so edits/deletes update it and it refills at Shanghai midnight (Asia/Shanghai) (the valley day summary never refills). Drop animation (shake + red flash + floating -20 / JRPG "HP -20"), green→yellow→red; barista warns at ≤40, tired hero + "体力耗尽！明天再来吧" at 0; checking in at 0 still works and unlocks ⚡ 咖啡因过载 (no XP). Beans cost nothing.

## 🎨 Themes (设置 → 界面主题)
All themes share one save: check-ins, coins, XP, stamina, quests, beans and friendship are kept when you switch.
- **🏰 城镇 / Town (default, `foundation`)**: a medieval-village look with painterly low-poly 3D, a warm pastoral palette, golden light, parchment-and-wood panels, serif headings and system-font body text (no web fonts). Each cafe is a little cottage: a dashed blue blueprint until you check in, then a built house. On the cafe page the house raises a flag after 5 check-ins. The HUD is a resource bar (coins, Lv/XP, buildings built, season·day·weather·time) with stamina underneath. The 3D map (three.js, vendored) shows winding dirt roads, orchards and wheat fields, seasonal meadow colours, a tilt-shift blur at the top and bottom, and building markers. If WebGL is missing, the map uses the 2D sketch map instead. On a slow device (median frame over 60 ms in a 12-frame probe) it switches to 2D automatically, and you can try 3D again later. Music is an optional procedural plucked "lute" tune for day and night (original, off by default).
- **🐄 牧场 / Ranch (`ranch`)**: a bright, chunky farm-life skin on the pixel valley engine. It has a date board with weekday, day, season·day, time and in-game weather, a rucksack tool bar (日历/种子袋/日记/背包/杂货店), friendship hearts with villager baristas that rise with repeat check-ins, a dialogue box with a name ribbon, and seasonal town tiles (spring blossom, summer green, autumn orange, frosty winter). On rainy days it rains, and bunting goes up on festival days. Four original seasonal chiptune variants (off by default).
- The pixel valley, JRPG and sketch themes are unchanged and still selectable. All art and music is original and drawn in code; no sprites, logos, names or melodies from any commercial game.

## 📅 Season calendar & China holidays (festivals.js, `#/calendar`)
Seasons follow the northern hemisphere (Asia/Shanghai clock): spring Mar–May, summer Jun–Aug, autumn Sep–Nov, winter Dec–Feb. In-game weather is deterministic per date and season and is not a forecast.
Statutory holidays are listed day by day **only** for years with a published State Council notice — 2025 (国办发明电〔2024〕12号), 2026 (国办发明电〔2025〕7号), 2027 (国务院办公厅 2026-11-05 通知) — including 调休上班日 (shown on the calendar day). Nothing is computed or guessed; other years show no holidays.
Events: 正月初一 (published table 2021–2031), 2026 静安咖啡文化周 (4/8–4/12) and 2026 上海国际咖啡文化节 (4/30–5/4, 北外滩). Only editions with published dates are listed. Tests: `testfest.mjs`.

## 📖 咖啡课 / Coffee course (edu.js, `#/edu`)
This is a course in 8 chapters, taught by the mentor villager 老焙. It takes you from 咖啡小白 through 识豆学徒 → 处理法见习生 → 烘焙观察员 → 萃取学徒 → 奶咖手艺人 → 手冲练习生 → 杯测品鉴师 to 咖啡大师. The chapters cover origins & varieties, processing, roasting, espresso extraction, milk & latte-art basics, filter/pour-over, tasting & cupping, and Shanghai coffee culture (ch 8 rewritten for the Shanghai build: 1844 coffee imports, 生昌咖啡馆 1876, 公啡 & 鲁迅, 白马咖啡馆, 10,336 shops in 2025, 2025 WBrC champion 彭近洋).
- Each chapter has a short dialogue lesson with class notes, then 2–3 tasks, then a 4-question quiz. Pass with 3/4 to rank up, and retry as often as you like (the options reshuffle each time).
- Tasks are checked only against data the app already stores: check-in drink names (Long Black / Flat White / Filter …), ratings, photos and notes, bean fields (origin, process, roast), cafe tags (烘焙商, 手冲) and the researched signatures. Homebody Union and the other filter cafes are suggested as targets. Past check-ins count.
- Rewards are coins and XP through the existing quest ledger, plus cosmetics in the pixel shop: 手摇磨豆机 (ch 3), 杯测白袍 (ch 7) and 咖啡学士帽 (ch 8). Progress is saved in `localStorage['scc.edu']`.
- The lessons are original Simplified Chinese, checked against SCA (cupping protocol, Golden Cup, flavor wheel), World Coffee Research, roaster and barista education pages, and Shanghai history sources. Tests: `/workspace/pwtest-sh/testedu.mjs`.

## 📜 主线剧情「第一颗豆」 / Main story v2 (story.js, story.css, `#/story`)
An original, Simplified-Chinese story that ties the check-ins, the coffee course and the bean notes together: a newcomer to Shanghai meets the retired roaster 老焙, who has lost a recipe-and-memory book torn into pages and hidden in cafes around the city. Prologue + 9 chapters + epilogue (≈290 beats incl. side stories).
- **Objectives / rewards** are unchanged from v1: area / count based (distinct cafes per area, course chapters, bean notes, ratings, photos, level), never one specific cafe; existing check-ins count retroactively; coins/XP go through the quest ledger. Save `localStorage['scc.story']` is additive (`v:2`, adds `choices`, `fav`, `gifts`); v1 saves load unchanged.
- **Stakes & conflict (v2):** a black-coated stranger is foreshadowed from chapter 1 (铜扣, 名片, 斗笠) and revealed in chapter 8 as **金远**, 老焙's former apprentice who founded the chain 远焙. 老焙 is a retired 侠客-roaster (负豆客, 一爆心法); 澈 has a grudge against him that turns over the story. Every chapter ends on a cliffhanger beat (screen shake / fade / flash).
- **Choices:** three branching choices (ch 3, 6, 9) change later dialogue and give 好感; skipping auto-picks the default. They never change the ending, only *how* the finale plays out (who says what, who is there to say goodbye, the last words).
- **Ending (v33, one canonical tragedy 「人走茶凉」):** the final letter reveals that the 江湖's shops and shopkeepers exist only while the recipe book is unfinished; once it is complete they fade away, one by one — 小豆, 金远, 澈 (if 好感 ≥ 3) and 老焙 — and the player is left alone in a rainy lane with one empty cup. Foreshadowing is planted from chapter 1 (a cold hand, a shut forge, fading ink, no ferrymen, a cup that is too light, 林's handwritten hints). No gore, no real cafes or owners are named; the vanishing shops are 江湖 pavilions/teahouses. Hidden-NPC farewells appear only if the character has been met.
- **Finale presentation:** in 古风 the painted map's six buildings go dark one by one and dissolve into ink and mist, portraits fade to blank paper, the music thins to a single zither note and then silence (when music is on), then a painted rain-lane with an empty cup, the ending card and quiet credits. Other themes get an equivalent: six shop icons greying out, a dark rain scene, the same card. Afterwards the app is normal again: 主线 shows 已完结 · 人走茶凉 and can replay it; the idle shop and 老焙's lessons keep working but are labelled 回忆.
- **好感:** 老焙 初识→熟络→知己→莫逆, 澈 戒备→松动→信任→同路 (0–12). Gifts: 10 生豆 (from the idle shop) = +1, max 4 per person. High 好感 unlocks extra lines.
- **食谱簿:** six recovered pages (ch 1, 3, 4, 5, 8, 9) are readable illustrated items with 林's handwritten note (reward card chip or the 主线 page shelf).
- **支线:** ten short side stories (two per area), triggered by checking in at different cafes in that area, one at a time, +40–60 coins each.
- **Presentation:** painted scene backdrops per chapter (small lazy-loaded WebP), foreground figures (you left, speaker right), screen shake / fades, typewriter text, chapter title cards; 澈 and the player are painted full-body 古风 figures. The other themes keep their own dialog skins with pixel portraits.
- Hidden characters may cameo only after the player has already met them; no line ever says how to meet one. Under browser automation (`navigator.webdriver`) cutscenes stay off unless `?story` or `localStorage['scc.storyTest']` is set. Tests: `/workspace/pwtest-sh/teststory.mjs`. Full script: `research/story.md` (generated by `research/gen-story.js`, not published).

## 🏮 放置玩法「老焙的小铺」 / Idle roastery (idle.js, idle.css, `#/idle`)
Production is computed from timestamps when you come back — nothing runs in the background. State: `localStorage['scc.idle']` (additive; nothing else changes). Coins collected from the shop count in the same wallet as the pixel shop; no XP is given for idle income.
- **Offline cap:** 12 h (+2 h per 仓库 level, max 24 h). Base 1.0 🪙/h; 烘豆机 (6 lv, +0.8 🪙/h & +0.6 🫘/h each, starts at Lv 1 → 1.8 🪙/h), 磨豆机 (5 lv, +0.7), 意式咖啡机 (4 lv, +0.9, needs 生豆), 手冲吧台 (3 lv, +1.4 & +0.3 🫘/h, needs 生豆). Costs: first open 50 / 200 / 600 / 1500, each level ×1.35 / 1.38 / 1.42 / 1.48; the two top stations also need 生豆 ≈ coins/30. Total station sink ≈ 14.5k 🪙, apprentices 400 / 1000 / 2400 / 5600.
- **Multipliers:** each real check-in made on its own day = +50 % for 6 h (stacks to ×3; back-filled check-ins never count); 学徒 +6 % each; each met hidden character helps +2 % (白先生 +5 %); each relic +1 %; each finished chapter +2 % (≤ +20 %). Only characters you have met are listed.
- **生豆 🫘** feed the story (gifts → 好感), expeditions and the top stations.
- **出门游历:** up to 3 trips a day: 巷口转转 (30 min, 5🫘, 10–20🪙), 渡口与集市 (2 h, 15🫘, 40–70🪙), 远山古道 (6 h, 40🫘, 140–200🪙); loot is seeded (no save-scumming), plus a story snippet that follows your chapter, and 12 collectible relics (老焙 finds relics more often, you bring back more coins).
- **“你不在时…”** popup on return after ≥ 30 min away (auto popups are off under automation unless `?idle` or `scc.idleTest`).
- **Balance (simulated with the real engine, assuming a 60 🪙/day base from normal play):** a player who collects once a day earns about 23 🪙 on day 1, ~110 on day 7 and ~370 on day 30 (≈ 6k gross over 30 days); two visits + two check-ins a day ≈ 74 → 340 → 840/day. The whole 放置 tree costs ≈ 24k, and the shop total is ≈ 9.8k, so idle gold is mostly reinvested; it supplements, rather than replaces, check-in rewards. Tests: `/workspace/pwtest-sh/testidle.mjs`.

## 🎭 隐藏角色 / Hidden NPCs (npc.js, `#/npc`)
The town has 10 original hidden characters who only appear when a condition is met:
- **Easy:** tap the title 5 times; open the 白马咖啡馆 page; check in on an in-game rainy day.
- **Depends on timing:** check in between 04:00 and 07:00 Shanghai time; open the app on a statutory holiday or coffee-event day; run your stamina down to 0.
- **Long-term:** check in 5 days in a row; collect beans with 3 different processes; check in 10 times at one cafe; finish the coffee course.

Each character has their own dialogue, which opens as an encounter. You get coins and XP through the quest ledger. The festival guest and the old barista also give unique cosmetics for the pixel shop.

The codex (图鉴) shows unmet characters as `?` silhouettes with vague hints. Conditions based on stored data count past records. Stamina 0, the title tap and the 白马咖啡馆 page only count at the time they happen.

Progress is stored in localStorage under `scc.npc`. Tests: `/workspace/pwtest-sh/testnpc.mjs`. Under automation, encounters stay off unless `?npc` or `scc.npcTest` is set.

## 🎓 SCA 问答 / SCA quiz (sca.js, `#/sca`)

首页和「咖啡课」页都有入口 `#/sca`。题目按 SCA 咖啡技能课程（Coffee Skills Program）分为初级 Foundation 和中级 Intermediate：

- **题量：** 共 182 道原创练习题，每个模块 16–17 题。Introduction to Coffee 只有初级，SCA 没有设中级。
- **练习：** 答完马上看解析和出处，答错的题自动进错题本。
- **模考：** 随机抽 10 题（或整个模块），可以选择计时，每题 60 秒，时间到自动交卷。也有本级综合模考（20 / 30 题）。
- **奖励：** 某个模块的模考（至少 10 题）第一次达到 80%，就算「已掌握」，奖励 🪙40（初级）或 🪙60（中级），外加一半的 XP。每个模块只发一次，总共最多 🪙540。
- **存储：** 进度存在 `localStorage` 的 `scc.sca` 里。

> **非 SCA 官方题库，仅供练习。** 题目依据 SCA 公开的课纲、Coffee Standards、Protocols & Best Practices，以及 World Coffee Research、ISO 4120 和同行评审文献的综述写成，不是考试真题，也不代表 SCA 认可。SCA 在 2024 年改用 CVA 杯测标准，所以涉及 2004 版杯测表的题都标明了版本。题库在 `sca.js`。

## 🌐 官网 links (websites.js)
Only 6 cafes have a verified official site (Café del Volcán, Big Sur, 煮屿 Brew Island, Starbucks Reserve Roastery, Blue Bottle, Manner); the others get no button — most Shanghai indie cafes live on 小红书 / 大众点评 / 公众号. Record: `research/websites.json`. Tests: `testweb.mjs`.

## ⭐ Google 评价 / Google reviews (greviews.js)
**Without a key (default):** every cafe card and detail page has a **看 Google 评价** button. It opens Google Maps for that cafe using the official Maps URLs format: `https://www.google.com/maps/search/?api=1&query=<name, address>`, plus `&query_place_id=<id>` when a place id is known. No API key is needed, and no Google API is contacted. It works in every theme.

**With a key (optional):** set `GOOGLE_MAPS_API_KEY` in `config.js`. When a cafe detail page opens, and only then, the app lazy-loads the Maps JavaScript API with the Places library (Places API New). It finds the place (`Place.searchByText`, which returns the id only) and shows the Google star rating, the review count and up to 5 recent reviews in a pixel panel. The panel shows author names linked to their profiles, the relative time, a link to all reviews on Google Maps, and the "Google Maps" attribution. If the key is wrong, quota runs out or the network fails, the panel turns into a one-line note and the button keeps working.

**What gets stored:** only the Google `place_id` is stored long-term (`localStorage['scc.gplace']`). The rating and review content is kept in `sessionStorage` for at most 30 minutes and is never written to localStorage. This follows Google's caching rules for Places content.

### How to create the key
1. In Google Cloud Console, create or select a project and enable billing. Places API (New) is billed per request after the free monthly credit.
2. Go to **APIs & Services → Library** and enable **Maps JavaScript API** and **Places API (New)**.
3. Go to **APIs & Services → Credentials**, then **Create credentials → API key**.
4. Edit the key and set **Application restrictions** to **Websites (HTTP referrers)**. Add `https://yurryyunyu.github.io/*` (add `http://localhost:8787/*` too if you want to test locally).
5. On the same key, set **API restrictions** to **Restrict key** and select only **Maps JavaScript API** and **Places API (New)**.
6. Optionally, set quotas or a budget alert under **APIs & Services → Places API (New) → Quotas** and in **Billing → Budgets**.
7. Paste the key into `config.js` → `GOOGLE_MAPS_API_KEY: '...'` and deploy.

⚠️ **The key is public.** This is a static site, so anyone can read the key in `config.js` from the browser. The referrer and API restrictions are what stop other sites from using your quota. Never add a key without them, and never put a server or secret key in `config.js`.

Tests: `/workspace/pwtest-sh/testgreview.mjs`. It checks the button URLs, checks that no Google API requests happen when the key is empty, and renders the panel from a fake Places response. The mock is clearly labelled TEST DATA.

## License

MIT, see [LICENSE](LICENSE). Third-party libraries in `vendor/` (Leaflet, three.js, Tesseract.js, Fusion Pixel font, etc.) remain under their own licenses.


## Shanghai fork notes
- localStorage keys use the `scc.` prefix and the service worker caches are `sh-cafe-*`, so this app can share the `yurryyunyu.github.io` origin with the Melbourne app without touching its saves. (The Melbourne SW deletes every cache not named its own on activate, so visiting the Melbourne app may drop this app's offline cache; it re-fills on the next visit. Saves are unaffected.)
- `window.__mcc` (test hook) kept its name so the test suites still work.
- 课程第 8 章「上海的咖啡魂」: facts and sources are in edu.js (`sources` array).
