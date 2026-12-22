# Changelog

All notable changes to **Typing Rage** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.0] - 2026-12-23

### Added
- **Shareable PNG Score Card (`js/share.js`):** New **Share PNG** button and preview modal on the Results screen generating a `1200×630` PNG card in the active theme colors with Net WPM, Accuracy, Raw WPM, Consistency, Max Streak, WPM chart, and PB/Ghost badges, plus **Download PNG**, **Copy Image**, and **Copy Text** actions.
- **100% Offline Compiled Tailwind CSS:** Bundled Tailwind CSS v3.4.17 locally (`dist/output.css`) via `npm run build:css` so both the web app and Android APK load instantly with zero CDN dependency.
- **Android WebView App & Branding:** Added `android/` Kotlin/Gradle project (`com.karan.typingrage`, `versionCode = 2`), custom SVG browser tab favicon & matching adaptive Android launcher icon, `npm run android:sync`, and GitHub Actions APK build workflow (`.github/workflows/build-apk.yml`).
- **Mobile Keyboard Polish:** Added `inputmode="text"` and `enterkeyhint="next"` attributes, subtle error haptic vibration (`navigator.vibrate`), and compact responsive HUD layout for mobile soft keyboards.

### Changed
- Renamed project branding, JS namespace (`window.TypingRage`), package name (`typing-rage`), and `localStorage` keys across the entire repository to **Typing Rage**.

## [1.2.0] - 2026-12-22

### Added
- **Ghost / Pacemaker Caret:** Race against your Personal Best (`PB`) or fixed WPM targets (`50`, `75`, `100 WPM`) with live outcome badges.
- **Code & Custom Text Modes:** Practice `JS`, `Python`, and `HTML` code snippets, or paste any custom paragraph with inline editor controls.
- **Weak Keys Heatmap & Missed Words Drill:** Post-round QWERTY mistake heatmap plus a one-click **Practice Missed Words** drill mode.
- **Customize Drawer:** 5 curated themes (`Dark`, `Light`, `Nord`, `Matrix`, `Dracula`), 3 caret styles (`Line`, `Block`, `Underline`), and 4 synthesized Web Audio sound packs (`Thock`, `Clicky`, `Soft`, `Off`), persisted in `localStorage`.

## [1.1.0] - 2026-12-22

### Added
- Dark / Light mode toggle with `localStorage` persistence.
- **Words** (`10`, `25`, `50`) and **Quote** (`Short`, `Medium`, `All`) modes alongside **Time** mode.
- `@ punctuation` and `# numbers` word modifiers.
- Live streak counter, top progress bar, Caps Lock warning, Raw WPM, Consistency %, SVG WPM progression chart, and Recent Runs history.

## [1.0.0] - 2026-12-22

### Added
- Initial Typing Rage base game with `15s`, `30s`, and `60s` timer modes, live WPM & accuracy, gliding caret, Web Audio key feedback, and personal best tracking.
