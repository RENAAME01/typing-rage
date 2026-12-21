# TypingRush

A clean, minimalist browser typing speed game built with vanilla JavaScript and Tailwind CSS.

**Live Demo:** _Coming soon (add your GitHub Pages / Netlify URL here)_

## Features

- **Timed Modes:** Choose between `15s`, `30s`, and `60s` rounds.
- **Live Telemetry:** Real-time WPM, accuracy percentage, and countdown timer.
- **Smooth Typing Experience:** Gliding caret, auto-scrolling 3-line word stream, and instant character/word error feedback.
- **Synthesized Key Audio:** Subtle Web Audio API keystroke sounds with a one-click mute toggle.
- **Personal Bests:** Tracks your highest WPM per duration in `localStorage`.
- **Keyboard Shortcuts:** Start typing immediately to begin; press `Tab` anytime to restart, or `Enter` on the results screen for a rematch.

## Project Structure

```text
typingrush/
├── index.html          # Main entry point & layout
├── css/
│   └── style.css       # Custom theme variables, caret, and typing stage styles
├── js/
│   ├── config.js       # App configuration and base word bank
│   ├── audio.js        # Web Audio API keystroke sound generator
│   ├── storage.js      # Safe localStorage wrapper for best scores
│   ├── engine.js       # Core typing loop, caret math, metrics, and timer
│   └── main.js         # DOM references and event listeners
├── package.json        # Project metadata (v1.0.0)
├── CHANGELOG.md        # Version history
├── LICENSE             # MIT License
└── .gitignore
```

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/typingrush.git
   cd typingrush
   ```
2. Open `index.html` directly in your browser, or run a quick local static server:
   ```bash
   npm run dev
   ```

## License

MIT License — Copyright (c) 2026 Karan. See [LICENSE](LICENSE) for details.
