# Deploying sh-cafe-checkin (NOT done — prepared only)

Target: https://yurryyunyu.github.io/sh-cafe-checkin/ (GitHub Pages, repo `yurryyunyu/sh-cafe-checkin`, branch `main`, root folder).
Nothing has been pushed and no repo has been created.

## Steps when you decide to publish
1. Create an empty public repo `sh-cafe-checkin` under `yurryyunyu` (no README, so the first push is clean).
2. Make a deploy copy without research/test artefacts:
   ```bash
   mkdir -p /workspace/sh-cafe-checkin-deploy
   cd /workspace/sh-cafe-checkin && tar cf - --exclude=screenshots --exclude=research --exclude=refs . | (cd ../sh-cafe-checkin-deploy && tar xf -)
   cd ../sh-cafe-checkin-deploy && git init -b main && git add -A && git commit -m "Shanghai Cafe Check-in: 50 cafes"
   git remote add origin https://github.com/yurryyunyu/sh-cafe-checkin.git && git push -u origin main
   ```
   (Keep `docs/` — the README screenshots live there. Drop `research/` only if you don't want the source notes public; it contains no secrets.)
3. Repo → Settings → Pages → Source: *Deploy from a branch*, `main` / `/ (root)`. Wait ~1 min.
4. Check: `curl -s https://yurryyunyu.github.io/sh-cafe-checkin/sw.js | grep sh-cafe-v` → `sh-cafe-v1`. Bump `C` in sw.js on every later deploy.

## Things to know
- All paths are relative, so the `/sh-cafe-checkin/` sub-path works as-is. HTTPS (Pages) is needed for camera + geolocation.
- `config.js` is shipped with every key empty (GOOGLE_MAPS_API_KEY, GOOGLE_MAP_ID, VISION_API.ENDPOINT/API_KEY, GOOGLE_FORM.FORM_ID). Without keys: Google button opens Maps search, 高德 button opens uri.amap.com, OCR runs on-device, check-ins stay on the phone.
  If you later add the Melbourne app's Google Maps key, add `https://yurryyunyu.github.io/sh-cafe-checkin/*` to its HTTP-referrer restrictions. Never put a VISION_API key in a public repo.
- Same origin as the Melbourne app: saves are separate (`scc.*` vs `mcc.*`). OSM tiles load in mainland China but can be slow; the sketch/pixel/3D maps need no network.
