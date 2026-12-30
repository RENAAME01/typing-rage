import { DurableObject } from 'cloudflare:workers';

const WORD_BANK = [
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

const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_PLAYERS = 6;
const ALLOWED_WORD_COUNTS = [25, 40, 60];
const ALLOWED_CARS = ['supercar', 'tuner', 'sedan', 'hatch'];
const ALLOWED_COLORS = ['#f59e0b', '#ef4444', '#3b82f6', '#2dd4bf', '#a855f7', '#f1f5f9'];

const ALLOWED_ORIGIN_PATTERNS = [
  /^https:\/\/(typingrage\.)?karannegi\.com$/i,
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i
];

function getCorsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const isAllowed = origin === 'null' || ALLOWED_ORIGIN_PATTERNS.some((rx) => rx.test(origin));
  const headers = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin'
  };
  if (isAllowed && origin) {
    headers['Access-Control-Allow-Origin'] = origin;
  } else {
    headers['Access-Control-Allow-Origin'] = 'https://typingrage.karannegi.com';
  }
  return headers;
}

function generateRoomCode(len = 6) {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < len; i++) {
    code += ROOM_ALPHABET[bytes[i] % ROOM_ALPHABET.length];
  }
  return code;
}

function generateWords(count) {
  const words = [];
  let last = '';
  for (let i = 0; i < count; i++) {
    let pick = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
    if (pick === last) {
      pick = WORD_BANK[(WORD_BANK.indexOf(pick) + 1) % WORD_BANK.length];
    }
    words.push(pick);
    last = pick;
  }
  return words;
}

function sanitizeName(raw) {
  const cleaned = String(raw || '').replace(/[^\w\s-]/g, '').trim().slice(0, 18);
  return cleaned || `Racer-${Math.floor(100 + Math.random() * 900)}`;
}

export class RaceRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.roomId = '';
    this.status = 'lobby';
    this.wordCount = 25;
    this.words = [];
    this.hostId = null;
    this.countdownEnd = 0;
    this.startedAt = 0;
    this.finishCounter = 0;
    this.players = new Map();
    this.hydrated = false;
  }

  ensureHydrated() {
    if (this.hydrated) return;
    this.hydrated = true;
    for (const ws of this.ctx.getWebSockets()) {
      const meta = ws.deserializeAttachment();
      if (meta && meta.id) {
        if (!this.roomId && meta.roomId) this.roomId = meta.roomId;
        this.players.set(meta.id, {
          id: meta.id,
          name: meta.name || 'Racer',
          carType: ALLOWED_CARS.includes(meta.carType) ? meta.carType : 'supercar',
          carColor: ALLOWED_COLORS.includes(meta.carColor) ? meta.carColor : '#f59e0b',
          ready: Boolean(meta.ready),
          progress: meta.progress || 0,
          wpm: meta.wpm || 0,
          acc: meta.acc || 100,
          finished: Boolean(meta.finished),
          finishRank: meta.finishRank || 0,
          finishTimeMs: meta.finishTimeMs || 0
        });
        if (!this.hostId) this.hostId = meta.id;
      }
    }
  }

  async fetch(request) {
    this.ensureHydrated();

    const url = new URL(request.url);
    const roomFromUrl = (url.searchParams.get('room') || '').toUpperCase();
    if (roomFromUrl) this.roomId = roomFromUrl;

    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response(JSON.stringify({
        roomId: this.roomId,
        status: this.status,
        players: this.players.size
      }), {
        headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }
      });
    }

    if (this.players.size >= MAX_PLAYERS) {
      return new Response('Room is full', { status: 409, headers: CORS_HEADERS });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    const playerId = crypto.randomUUID().slice(0, 8);
    const initialName = sanitizeName(url.searchParams.get('name'));
    const reqCar = url.searchParams.get('carType');
    const reqColor = url.searchParams.get('carColor');
    const fallbackColor = ALLOWED_COLORS[this.players.size % ALLOWED_COLORS.length];
    const fallbackCar = ALLOWED_CARS[this.players.size % ALLOWED_CARS.length];

    this.ctx.acceptWebSocket(server);
    const player = {
      id: playerId,
      name: initialName,
      carType: ALLOWED_CARS.includes(reqCar) ? reqCar : fallbackCar,
      carColor: ALLOWED_COLORS.includes(reqColor) ? reqColor : fallbackColor,
      ready: false,
      progress: 0,
      wpm: 0,
      acc: 100,
      finished: false,
      finishRank: 0,
      finishTimeMs: 0
    };

    server.serializeAttachment({ ...player, roomId: this.roomId });
    this.players.set(playerId, player);
    if (!this.hostId || !this.players.has(this.hostId)) {
      this.hostId = playerId;
    }

    this.sendTo(server, { type: 'welcome', playerId, roomId: this.roomId });
    this.broadcastState();

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, rawMessage) {
    this.ensureHydrated();
    const meta = ws.deserializeAttachment();
    if (!meta || !meta.id) return;
    const player = this.players.get(meta.id);
    if (!player) return;

    let msg;
    try {
      msg = JSON.parse(typeof rawMessage === 'string' ? rawMessage : new TextDecoder().decode(rawMessage));
    } catch (_) {
      return;
    }

    switch (msg.type) {
      case 'join': {
        player.name = sanitizeName(msg.name);
        if (ALLOWED_CARS.includes(msg.carType)) player.carType = msg.carType;
        if (ALLOWED_COLORS.includes(msg.carColor)) player.carColor = msg.carColor;
        ws.serializeAttachment({ ...player, roomId: this.roomId });
        this.broadcastState();
        break;
      }

      case 'set_car': {
        if (this.status !== 'lobby') return;
        if (ALLOWED_CARS.includes(msg.carType)) player.carType = msg.carType;
        if (ALLOWED_COLORS.includes(msg.carColor)) player.carColor = msg.carColor;
        ws.serializeAttachment({ ...player, roomId: this.roomId });
        this.broadcastState();
        break;
      }

      case 'set_config': {
        if (player.id !== this.hostId || this.status !== 'lobby') return;
        const nextCount = parseInt(msg.wordCount, 10);
        if (ALLOWED_WORD_COUNTS.includes(nextCount)) {
          this.wordCount = nextCount;
          this.broadcastState();
        }
        break;
      }

      case 'ready': {
        if (this.status !== 'lobby' || player.id === this.hostId) return;
        player.ready = Boolean(msg.ready);
        ws.serializeAttachment({ ...player, roomId: this.roomId });
        this.broadcastState();
        break;
      }

      case 'start_race': {
        if (player.id !== this.hostId || this.status === 'countdown' || this.status === 'racing') return;
        const others = Array.from(this.players.values()).filter((p) => p.id !== this.hostId);
        if (others.length > 0 && !others.every((p) => p.ready)) {
          this.sendTo(ws, { type: 'error', message: 'All players must click Ready before starting.' });
          return;
        }
        this.status = 'countdown';
        this.words = generateWords(this.wordCount);
        this.finishCounter = 0;
        this.startedAt = 0;
        this.countdownEnd = Date.now() + 3000;

        for (const p of this.players.values()) {
          p.progress = 0;
          p.wpm = 0;
          p.acc = 100;
          p.finished = false;
          p.finishRank = 0;
          p.finishTimeMs = 0;
        }
        this.syncAttachments();
        await this.ctx.storage.setAlarm(this.countdownEnd);
        this.broadcastState();
        break;
      }

      case 'progress': {
        if (this.status !== 'racing' || player.finished) return;
        player.progress = Math.max(0, Math.min(100, Number(msg.progress) || 0));
        player.wpm = Math.max(0, Math.min(350, Math.round(Number(msg.wpm) || 0)));
        player.acc = Math.max(0, Math.min(100, Math.round(Number(msg.acc) || 0)));
        ws.serializeAttachment({ ...player, roomId: this.roomId });
        this.broadcast({ type: 'players_update', players: this.serializePlayers() });
        break;
      }

      case 'finish': {
        if (this.status !== 'racing' || player.finished) return;
        this.finishCounter += 1;
        player.progress = 100;
        player.wpm = Math.max(0, Math.min(350, Math.round(Number(msg.wpm) || 0)));
        player.acc = Math.max(0, Math.min(100, Math.round(Number(msg.acc) || 0)));
        player.finished = true;
        player.finishRank = this.finishCounter;
        player.finishTimeMs = this.startedAt > 0 ? Math.max(100, Date.now() - this.startedAt) : 0;
        ws.serializeAttachment({ ...player, roomId: this.roomId });

        const allFinished = Array.from(this.players.values()).every((p) => p.finished);
        if (allFinished) {
          this.status = 'finished';
          this.broadcastState();
        } else {
          this.broadcast({ type: 'players_update', players: this.serializePlayers() });
        }
        break;
      }

      case 'rematch': {
        if (player.id !== this.hostId) return;
        this.status = 'lobby';
        this.words = [];
        this.countdownEnd = 0;
        this.startedAt = 0;
        this.finishCounter = 0;
        for (const p of this.players.values()) {
          p.ready = false;
          p.progress = 0;
          p.wpm = 0;
          p.acc = 100;
          p.finished = false;
          p.finishRank = 0;
          p.finishTimeMs = 0;
        }
        this.syncAttachments();
        this.broadcastState();
        break;
      }

      default:
        break;
    }
  }

  async alarm() {
    this.ensureHydrated();
    if (this.status !== 'countdown') return;
    if (this.players.size === 0) {
      this.status = 'lobby';
      return;
    }
    this.status = 'racing';
    this.startedAt = Date.now();
    this.broadcast({
      type: 'race_start',
      startedAt: this.startedAt,
      words: this.words
    });
    this.broadcastState();
  }

  async webSocketClose(ws) {
    this.handleDisconnect(ws);
  }

  async webSocketError(ws) {
    this.handleDisconnect(ws);
  }

  handleDisconnect(ws) {
    this.ensureHydrated();
    const meta = ws.deserializeAttachment();
    if (meta && meta.id) {
      this.players.delete(meta.id);
      if (this.hostId === meta.id) {
        const nextPlayer = this.players.values().next().value;
        this.hostId = nextPlayer ? nextPlayer.id : null;
      }
    }

    if (this.players.size === 0) {
      this.status = 'lobby';
      this.words = [];
      this.countdownEnd = 0;
      this.startedAt = 0;
      this.finishCounter = 0;
      return;
    }

    if (this.status === 'racing') {
      const allFinished = Array.from(this.players.values()).every((p) => p.finished);
      if (allFinished) this.status = 'finished';
    }

    this.broadcastState();
  }

  syncAttachments() {
    for (const ws of this.ctx.getWebSockets()) {
      const meta = ws.deserializeAttachment();
      if (meta && meta.id && this.players.has(meta.id)) {
        ws.serializeAttachment({ ...this.players.get(meta.id), roomId: this.roomId });
      }
    }
  }

  serializePlayers() {
    return Array.from(this.players.values()).sort((a, b) => {
      if (a.finished && b.finished) return a.finishRank - b.finishRank;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.progress - a.progress || b.wpm - a.wpm;
    });
  }

  broadcastState() {
    this.broadcast({
      type: 'room_state',
      roomId: this.roomId,
      status: this.status,
      wordCount: this.wordCount,
      words: this.words,
      hostId: this.hostId,
      countdownEnd: this.countdownEnd,
      startedAt: this.startedAt,
      players: this.serializePlayers()
    });
  }

  sendTo(ws, payload) {
    try {
      ws.send(JSON.stringify(payload));
    } catch (_) {}
  }

  broadcast(payload) {
    const encoded = JSON.stringify(payload);
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.send(encoded);
      } catch (_) {}
    }
  }
}

export default {
  async fetch(request, env) {
    const corsHeaders = getCorsHeaders(request);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ ok: true, service: 'typing-rage-multiplayer' }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    if (url.pathname === '/api/rooms' && request.method === 'POST') {
      const roomId = generateRoomCode(6);
      return new Response(JSON.stringify({ roomId }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders }
      });
    }

    const wsMatch = url.pathname.match(/^\/ws\/([A-Za-z0-9]{4,10})$/);
    if (wsMatch) {
      const roomId = wsMatch[1].toUpperCase();
      const stub = env.RACE_ROOMS.get(env.RACE_ROOMS.idFromName(roomId));
      const forwardedUrl = new URL(request.url);
      forwardedUrl.searchParams.set('room', roomId);
      return stub.fetch(new Request(forwardedUrl.toString(), request));
    }

    return new Response('Not found', { status: 404, headers: corsHeaders });
  }
};
