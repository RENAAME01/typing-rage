# Typing Rage

Browser-based typing speed and accuracy trainer built with vanilla JavaScript and Tailwind CSS. Runs locally from `index.html` with no build step required, and includes an Android WebView wrapper.

## What's Included

- **Modes:** `Time` (`15s` / `30s` / `60s`), `Words` (`10` / `25` / `50`), `Quote`, `Code` (`JS` / `Python` / `HTML`), `Custom` text, and `Race` (live multiplayer via Cloudflare Workers + Durable Objects).
- **Modifiers:** Optional `@ punctuation` and `# numbers` toggles in Time and Words modes.
- **Ghost Caret:** Live pace cursor set to your Personal Best (`PB`) or `50` / `75` / `100` WPM.
- **Post-Round Stats:** Net WPM, Raw WPM, accuracy, consistency, WPM timeline chart, QWERTY mistake heatmap, **Practice Missed Words** drill, and recent runs history.
- **PNG Score Card:** Generates a `1200×630` PNG in the active theme colors with download, copy image, and copy text actions.
- **Customization:** 5 themes (`Dark`, `Light`, `Nord`, `Matrix`, `Dracula`), 3 caret styles (`Line`, `Block`, `Underline`), and 4 Web Audio sound packs (`Thock`, `Clicky`, `Soft`, `Off`).

## Repo Layout

```text
typing-rage/
├── index.html
├── assets/favicon.svg
├── css/style.css
├── dist/output.css       # prebuilt Tailwind CSS for offline use
├── js/
│   ├── config.js
│   ├── storage.js
│   ├── audio.js
│   ├── charts.js
│   ├── share.js
│   ├── engine.js
│   ├── multiplayer.js
│   └── main.js
├── worker/               # Cloudflare Worker + RaceRoom Durable Object
├── scripts/sync-android-assets.js
├── android/              # Android WebView wrapper
└── .github/workflows/build-apk.yml
```

## Running Locally

Open `index.html` directly in a browser, or start a local static server:

```bash
npm run dev
```

Rebuild Tailwind CSS after editing markup or classes:

```bash
npm run build:css
```

## Multiplayer Backend (Cloudflare Workers)

The `worker/` folder contains a Cloudflare Worker with a SQLite-backed Durable Object (`RaceRoom`) compatible with Cloudflare's Free Tier.

### Auto-Deploy via GitHub Actions (Recommended)

Pushing changes under `worker/` to `main` (or running **Deploy Multiplayer Worker** manually in GitHub Actions) deploys automatically via `.github/workflows/deploy-worker.yml`.

Add two repository secrets in **GitHub → Settings → Secrets and variables → Actions**:
- `CLOUDFLARE_API_TOKEN` — Cloudflare API token with **Edit Cloudflare Workers** template permissions
- `CLOUDFLARE_ACCOUNT_ID` — your Cloudflare Account ID (from the Workers & Pages dashboard sidebar)

Once deployed, set your `*.workers.dev` URL in `js/config.js` (`defaultMpServer`) or paste it into **Race → Server URL** in the app.

### Local Dev (Optional)

```bash
cd worker
npm install
npx wrangler dev          # ws://localhost:8787
```

## Android APK

Web assets are synced into `android/app/src/main/assets/www` via:

```bash
npm run android:sync
```

Open `android/` in Android Studio or run `cd android && gradle assembleDebug`. Pushing to `main` or a `v*` tag also builds the debug APK via GitHub Actions.

## License

MIT — Karan. See [LICENSE](LICENSE).
