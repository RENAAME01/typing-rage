window.TypingRage = window.TypingRage || {};

window.TypingRage.CONFIG = {
  version: '2.4.0',
  defaultMode: 'time',
  defaultDuration: 30,
  defaultWordTarget: 25,
  defaultQuoteFilter: 'medium',
  defaultCodeLang: 'js',
  initialWordCount: 80,
  appendWordThreshold: 25,
  appendWordBatch: 40,
  maxExtraChars: 8,
  maxHistoryItems: 5,
  storagePrefix: 'typingrage_best_wpm_',
  prefsKey: 'typingrage_prefs',
  historyKey: 'typingrage_history',
  mpServerKey: 'typingrage_mp_server',
  mpNameKey: 'typingrage_mp_name',
  mpCarKey: 'typingrage_mp_car',
  mpGhostKey: 'typingrage_ghost_runs',
  defaultMpServer: 'wss://typing-rage-multiplayer.knegi9942.workers.dev',
  defaultCustomText: 'Practice makes permanent so focus on clean accuracy before pushing raw speed every single day.'
};

window.TypingRage.WORD_BANK = [
  'the', 'be', 'to', 'of', 'and', 'in', 'that', 'have', 'it', 'for',
  'not', 'on', 'with', 'as', 'you', 'do', 'at', 'this', 'but', 'by',
  'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my',
  'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out', 'if',
  'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like',
  'time', 'no', 'just', 'him', 'know', 'take', 'into', 'year', 'your', 'good',
  'some', 'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only',
  'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use', 'two', 'how',
  'our', 'work', 'first', 'well', 'way', 'even', 'new', 'want', 'because', 'any',
  'these', 'give', 'day', 'most', 'us', 'light', 'world', 'hand', 'part', 'place',
  'right', 'still', 'keep', 'small', 'large', 'next', 'early', 'young', 'point', 'home',
  'water', 'room', 'mother', 'area', 'money', 'story', 'fact', 'month', 'study', 'book',
  'word', 'side', 'kind', 'head', 'house', 'friend', 'power', 'hour', 'game', 'line',
  'end', 'sound', 'move', 'live', 'start', 'city', 'play', 'run', 'build', 'write',
  'fast', 'clean', 'focus', 'speed', 'track', 'clear', 'sharp', 'smooth', 'rhythm', 'flow',
  'screen', 'press', 'space', 'shift', 'enter', 'type', 'skill', 'score', 'level', 'round',
  'night', 'morning', 'cloud', 'river', 'stone', 'spark', 'frame', 'pulse', 'signal', 'drift',
  'craft', 'logic', 'quiet', 'bright', 'simple', 'steady', 'motion', 'moment', 'energy', 'dream'
];

window.TypingRage.QUOTES = [
  { text: 'Simplicity is prerequisite for reliability.', author: 'Edsger W. Dijkstra', len: 'short' },
  { text: 'Programs must be written for people to read, and only incidentally for machines to execute.', author: 'Harold Abelson', len: 'short' },
  { text: 'First, solve the problem. Then, write the code.', author: 'John Johnson', len: 'short' },
  { text: 'Make it work, make it right, make it fast.', author: 'Kent Beck', len: 'short' },
  { text: 'The secret of getting ahead is getting started. Break your complex overwhelming tasks into small manageable tasks, and then start on the first one.', author: 'Mark Twain', len: 'medium' },
  { text: 'Consistency is what transforms average into excellence. Small daily improvements over time lead to results that feel almost effortless.', author: 'Typing Rage', len: 'medium' },
  { text: 'Good design is as little design as possible. Less, but better, because it concentrates on the essential aspects and leaves room for clarity.', author: 'Dieter Rams', len: 'medium' },
  { text: 'Speed without accuracy is just noise. Focus on clean rhythm first, let your fingers relax, and your pace will climb naturally with every session.', author: 'Typing Rage', len: 'medium' }
];

window.TypingRage.CODE_SNIPPETS = {
  js: [
    'const sum = (a, b) => a + b; const nums = [2, 4, 6, 8]; const total = nums.reduce(sum, 0); console.log(total);',
    'function clamp(val, min, max) { return Math.min(Math.max(val, min), max); } const speed = clamp(92, 0, 120);',
    'const names = users.filter((u) => u.active).map((u) => u.name.trim()); const label = names.join(", ");'
  ],
  python: [
    'def calc_wpm(chars, seconds): minutes = max(seconds / 60, 0.01); return round((chars / 5) / minutes)',
    'scores = [72, 85, 91, 68, 94]; top = [s for s in scores if s >= 80]; print(f"Top scores: {top}")',
    'class Player: def __init__(self, name, best=0): self.name = name; self.best = best'
  ],
  html: [
    '<section class="card"> <h2 id="title">Typing Rage</h2> <button type="button" data-action="start">Play Now</button> </section>',
    '<nav aria-label="Primary"> <a href="#home">Home</a> <a href="#modes">Modes</a> <a href="#stats">Stats</a> </nav>',
    '<form class="login-box"> <label for="user">Username</label> <input id="user" type="text" required /> <button type="submit">Go</button> </form>'
  ]
};

window.TypingRage.KEYBOARD_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/']
];
