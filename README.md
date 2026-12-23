# Typing Rage

Browser-based typing speed and accuracy trainer built with vanilla JavaScript and Tailwind CSS. Runs locally from `index.html` with no build step required, and includes an Android WebView wrapper.

## What's Included

- **Modes:** `Time` (`15s` / `30s` / `60s`), `Words` (`10` / `25` / `50`), `Quote`, `Code` (`JS` / `Python` / `HTML`), and `Custom` text.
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
│   └── main.js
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

## Android APK

Web assets are synced into `android/app/src/main/assets/www` via:

```bash
npm run android:sync
```

Open `android/` in Android Studio or run `cd android && gradle assembleDebug`. Pushing to `main` or a `v*` tag also builds the debug APK via GitHub Actions.

## License

MIT — Karan. See [LICENSE](LICENSE).
