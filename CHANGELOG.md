# Changelog

## v2.4.0 (2026-12-31)
- Add landing **Choose Your Mode** entry screen (Single Player vs. Multiplayer & Race) with direct `?room=` invite bypass and quick header mode switcher
- Keep Single Player mode pure and uncluttered with normal typing UI (`Time`, `Words`, `Quote`, `Code`, `Custom`)
- Add full **Race Hub** with 3 modes sharing the Nitro-style highway arena & car/paint garage:
  - **Race with AI**: 3 realistic AI bots (`Easy`, `Medium`, `Hard`, `Mixed`) with burst/pause pacing, offline ready
  - **Race with Ghost**: Race your recorded Personal Best Ghost replay (saved per word count in `localStorage`) or selectable pace (`50`, `75`, `100` WPM) with translucent cyan ghost car
  - **Custom Room**: Host/Join real-time multiplayer rooms with live synced cars, invite links, and strict Ready gate

## v2.3.0 (2026-12-30)
- Redesign multiplayer track into a Nitro-style multi-lane sunset highway arena with top mini-map HUD (player dots, finish flag, `%`, live rank `2/4`) and 4 stylized arcade car models (`Supercar`, `Tuner`, `Drift`, `Hatch`) with reflections and spinning wheels
- Add pre-race lobby garage to pick car model and paint color (synced live to all players and persisted in `localStorage`)
- Add strict Ready system: non-host players toggle **Ready / Ready ✓**, and Host **Start Race** stays disabled (enforced on both client and Cloudflare Worker) until every player is ready

## v2.2.1 (2026-12-30)
- Fix invisible **Enter Race Arena** button and unstyled multiplayer hero banner by recompiling `dist/output.css` and adding `?v=2.2.1` cache busting + `sw.js` cache bump
- Highlight the `Race` mode tab with a live status dot and add light-theme styling for the multiplayer hero banner

## v2.2.0 (2026-12-28)
- Add prominent **Multiplayer Race Arena** hero banner with live animated racing lanes and direct lobby CTA
- Add live animated racing-car track lanes with finish line and real-time rank badges in multiplayer Race mode
- Redesign app logo (`assets/favicon.svg`) with a minimal pitch-black and white keycap monogram

## v2.1.0 (2026-12-28)
- Add PWA installability (`manifest.json`, `sw.js`, `assets/icon-192.png`, `assets/icon-512.png`) with offline app-shell caching and header **Install App** button

## v2.0.0 (2026-12-26)
- Add Cloudflare Workers + SQLite Durable Objects WebSocket multiplayer backend (`worker/`) with room codes, 6-player lobbies, 3s countdown alarm, live progress sync, and rematch flow
- Add GitHub Actions workflow (`.github/workflows/deploy-worker.yml`) to auto-deploy the Cloudflare Worker on push to `main`
- Add `Race` mode tab, live animated racing-car track lanes with finish line & real-time rank badges, invite link (`?room=CODE`), and WebSocket client (`js/multiplayer.js`)
- Hook multiplayer race state, lock/unlock, live progress throttling, and finish reporting into `js/engine.js` and `js/main.js`

## v1.3.0 (2026-12-23)
- Configure `window.TypingRage` namespace, package metadata, and `localStorage` keys for Typing Rage
- Add `1200×630` PNG score card modal (`js/share.js`) with download, copy image, and copy text
- Bundle Tailwind CSS locally (`dist/output.css`) for offline web and Android use
- Add Android WebView wrapper (`android/`), asset sync script, custom SVG/adaptive icons, and GitHub Actions APK workflow
- Add mobile keyboard input hints, error haptic vibration, and compact small-screen HUD styles

## v1.2.0 (2026-12-22)
- Add Ghost Pacemaker caret (`PB`, `50`, `75`, `100` WPM) with post-round diff badge
- Add `Code` (`JS`, `Python`, `HTML`) and `Custom` text modes
- Add QWERTY mistake heatmap and **Practice Missed Words** drill
- Add Customize drawer with 5 themes, 3 caret styles, and 4 Web Audio sound packs

## v1.1.0 (2026-12-22)
- Add Dark/Light toggle with `localStorage` persistence
- Add `Words` (`10`, `25`, `50`) and `Quote` (`Short`, `Medium`, `All`) modes
- Add `@ punctuation` and `# numbers` toggles
- Add streak counter, progress bar, Caps Lock warning, Raw WPM, consistency %, WPM SVG chart, and recent runs history

## v1.0.0 (2026-12-22)
- Initial release with `15s`/`30s`/`60s` timer modes, live WPM/accuracy, caret tracking, Web Audio key clicks, and local personal bests
