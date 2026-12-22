# Typing Rage

A clean, fast, minimalist browser typing speed and accuracy trainer built with vanilla JavaScript and Tailwind CSS.

**Live Demo:** _Coming soon (add your GitHub Pages / Cloudflare Pages / Netlify URL here)_

## Features

- **5 Game Modes:** `Time` (`15s` / `30s` / `60s`), `Words` (`10` / `25` / `50`), `Quote`, `Code` (`JS` / `Python` / `HTML`), and `Custom` text paste mode.
- **Word Modifiers:** Toggle `@ punctuation` and `# numbers` in Time and Words modes.
- **Ghost Pacemaker Caret:** Race a live translucent ghost cursor set to your Personal Best (`PB`) or `50` / `75` / `100 WPM`.
- **Deep Post-Round Analytics:** Net WPM, Raw WPM, Accuracy %, Consistency %, second-by-second SVG WPM chart, and Recent Runs history.
- **Shareable PNG Score Card:** Generate a `1200×630` theme-matched PNG card on the results screen with **Download PNG**, **Copy Image**, and **Copy Text**.
- **Weak Keys Heatmap & Drill:** Visual QWERTY keyboard heatmap highlighting missed keys plus a one-click **Practice Missed Words** drill.
- **Full Customization & Offline Support:** 5 themes (`Dark`, `Light`, `Nord`, `Matrix`, `Dracula`), 3 caret styles (`Line`, `Block`, `Underline`), 4 Web Audio sound packs (`Thock`, `Clicky`, `Soft`, `Off`), and offline-bundled Tailwind CSS.

## Project Structure

```text
typing-rage/
├── index.html          # Main entry point & layout
├── css/
│   └── style.css       # Themes, caret styles, ghost cursor, and heatmap styles
├── js/
│   ├── config.js       # Settings, word bank, quotes, code snippets, keyboard rows
│   ├── storage.js      # Safe localStorage wrapper (prefs, best WPM, recent runs)
│   ├── audio.js        # Web Audio API mechanical sound packs
│   ├── charts.js       # SVG WPM progression chart & QWERTY mistake heatmap
│   ├── share.js        # 1200x630 active-theme PNG score card generator
│   ├── engine.js       # Core typing loop, Ghost Pacemaker, metrics, and drill mode
│   └── main.js         # DOM references and event listeners
├── assets/favicon.svg  # Custom Typing Rage keycap SVG logo
├── dist/output.css     # Pre-compiled offline Tailwind CSS
├── android/            # Native Android WebView APK project
├── package.json        # Project metadata (v1.3.0)
├── CHANGELOG.md        # Semantic Versioning history
├── LICENSE             # MIT License
└── .gitignore
```

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/typing-rage.git
   cd typing-rage
   ```
2. Open `index.html` directly in your browser, or run a local static server:
   ```bash
   npm run dev
   ```

## Android APK Build

The repo includes a native Android WebView wrapper in `android/` and a GitHub Actions workflow (`.github/workflows/build-apk.yml`) that builds `Typing-Rage-v<version>-debug.apk` automatically on every push to `main`, `v*` tag, or manual workflow run.

- **Sync web assets locally:**
  ```bash
  npm run android:sync
  ```
- **Build APK in Android Studio / CLI:** Open the `android/` folder in Android Studio (or run `cd android && gradle assembleDebug`).

## License

MIT License — Copyright (c) 2026 Karan. See [LICENSE](LICENSE) for details.
