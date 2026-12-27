window.TypingRage = window.TypingRage || {};

window.TypingRage.createMultiplayer = function (dom, engine) {
  'use strict';

  const { CONFIG } = window.TypingRage;

  const mp = {
    ws: null,
    serverUrl: '',
    roomId: '',
    playerId: '',
    hostId: '',
    playerName: '',
    status: 'disconnected',
    roomStatus: 'lobby',
    wordCount: 25,
    players: [],
    words: [],
    countdownTimer: null,
    lastProgressSentAt: 0,
    laneMap: new Map(),
    laneOrder: []
  };

  const CAR_PALETTE = [
    { body: '#38bdf8', accent: '#bae6fd', trail: 'rgba(56, 189, 248, 0.24)' },
    { body: '#34d399', accent: '#a7f3d0', trail: 'rgba(52, 211, 153, 0.24)' },
    { body: '#fb7185', accent: '#fecdd3', trail: 'rgba(251, 113, 133, 0.24)' },
    { body: '#a78bfa', accent: '#ddd6fe', trail: 'rgba(167, 139, 250, 0.24)' },
    { body: '#fb923c', accent: '#fed7aa', trail: 'rgba(251, 146, 60, 0.24)' }
  ];

  const SELF_CAR = { body: '#f59e0b', accent: '#fef08a', trail: 'rgba(245, 158, 11, 0.28)' };

  function buildCarSvg(colors) {
    return `
      <svg viewBox="0 0 64 30" width="44" height="22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path class="mp-car-exhaust" d="M2 17 L10 14 L8 18 L11 21 L2 19 Z" fill="#fb923c" />
        <path d="M10 18 L13 11 L22 7 L39 7 L49 12 L59 14 C61.2 14.5 62 16.2 62 18.5 L62 21 L10 21 Z" fill="${colors.body}" />
        <path d="M23 9 L37 9 L44 13 L18 13 Z" fill="#0f172a" fill-opacity="0.82" />
        <path d="M24 9.6 L36 9.6 L41 12.4 L21 12.4 Z" fill="${colors.accent}" fill-opacity="0.35" />
        <rect x="8" y="10" width="5" height="2.4" rx="1" fill="${colors.accent}" />
        <rect x="57" y="15.2" width="4.5" height="2.4" rx="1" fill="#fef08a" />
        <rect x="10" y="15.5" width="3" height="2.4" rx="1" fill="#ef4444" />
        <circle cx="21" cy="22" r="5" fill="#0f172a" stroke="#94a3b8" stroke-width="1.6" />
        <circle cx="21" cy="22" r="1.8" fill="#cbd5e1" />
        <circle cx="49" cy="22" r="5" fill="#0f172a" stroke="#94a3b8" stroke-width="1.6" />
        <circle cx="49" cy="22" r="1.8" fill="#cbd5e1" />
      </svg>
    `;
  }

  function getDefaultServerUrl() {
    try {
      const saved = localStorage.getItem(CONFIG.mpServerKey);
      if (saved) return saved.trim();
    } catch (_) {}
    if (CONFIG.defaultMpServer) return CONFIG.defaultMpServer;
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'ws://localhost:8787';
    }
    return '';
  }

  function getSavedName() {
    try {
      const saved = localStorage.getItem(CONFIG.mpNameKey);
      if (saved) return saved.trim();
    } catch (_) {}
    return '';
  }

  function saveName(name) {
    try {
      localStorage.setItem(CONFIG.mpNameKey, name);
    } catch (_) {}
  }

  function saveServerUrl(url) {
    try {
      localStorage.setItem(CONFIG.mpServerKey, url);
    } catch (_) {}
  }

  function normalizeWsBase(raw) {
    const trimmed = String(raw || '').trim().replace(/\/+$/, '');
    if (!trimmed) return '';
    if (/^wss?:\/\//i.test(trimmed)) return trimmed;
    if (/^https:\/\//i.test(trimmed)) return trimmed.replace(/^https:\/\//i, 'wss://');
    if (/^http:\/\//i.test(trimmed)) return trimmed.replace(/^http:\/\//i, 'ws://');
    return `wss://${trimmed}`;
  }

  function normalizeHttpBase(raw) {
    const ws = normalizeWsBase(raw);
    if (!ws) return '';
    return ws.replace(/^wss:\/\//i, 'https://').replace(/^ws:\/\//i, 'http://');
  }

  function setStatusMessage(msg, isError) {
    if (!dom.mpFeedback) return;
    dom.mpFeedback.textContent = msg || '';
    dom.mpFeedback.className = isError ? 'text-xs text-rose-400' : 'text-xs text-accent';
  }

  function isHost() {
    return Boolean(mp.playerId && mp.hostId && mp.playerId === mp.hostId);
  }

  function clearCountdown() {
    if (mp.countdownTimer) {
      clearInterval(mp.countdownTimer);
      mp.countdownTimer = null;
    }
    if (dom.mpCountdownBanner) dom.mpCountdownBanner.classList.add('hidden');
  }

  function startCountdownBanner(countdownEnd) {
    clearCountdown();
    if (!dom.mpCountdownBanner || !dom.mpCountdownText) return;
    dom.mpCountdownBanner.classList.remove('hidden');

    const update = () => {
      const remaining = Math.max(0, Math.ceil((countdownEnd - Date.now()) / 1000));
      dom.mpCountdownText.textContent = remaining > 0 ? `Race starts in ${remaining}...` : 'GO!';
      if (remaining <= 0) clearCountdown();
    };
    update();
    mp.countdownTimer = setInterval(update, 120);
  }

  function getCarColors(playerId, laneIdx) {
    if (playerId === mp.playerId) return SELF_CAR;
    return CAR_PALETTE[laneIdx % CAR_PALETTE.length];
  }

  function createLaneNode(p, isMe, laneIdx) {
    const colors = getCarColors(p.id, laneIdx);

    const row = document.createElement('div');
    row.className = 'surface-elevated rounded-lg px-3 py-2 flex flex-col gap-1.5';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between gap-2 text-xs';

    const left = document.createElement('div');
    left.className = 'flex items-center gap-1.5 min-w-0';

    const rankBadge = document.createElement('span');
    rankBadge.className = 'px-1.5 py-0.5 rounded font-mono-code font-bold text-[10px]';
    left.appendChild(rankBadge);

    const nameEl = document.createElement('span');
    nameEl.className = `font-semibold truncate ${isMe ? 'text-accent' : 'text-main'}`;
    left.appendChild(nameEl);

    const hostTag = document.createElement('span');
    hostTag.className = 'hidden px-1.5 py-0.5 rounded bg-slate-500/20 text-dim text-[10px] font-medium';
    hostTag.textContent = 'Host';
    left.appendChild(hostTag);

    const right = document.createElement('div');
    right.className = 'flex items-center gap-2.5 font-mono-code text-[11px] shrink-0';

    const pctSpan = document.createElement('span');
    pctSpan.className = 'text-dim';
    const wpmSpan = document.createElement('span');
    wpmSpan.className = 'text-main font-semibold';
    const accSpan = document.createElement('span');
    accSpan.className = 'text-dim';
    right.appendChild(pctSpan);
    right.appendChild(wpmSpan);
    right.appendChild(accSpan);

    header.appendChild(left);
    header.appendChild(right);

    const road = document.createElement('div');
    road.className = 'mp-road';
    road.style.setProperty('--car-trail', colors.trail);

    const trail = document.createElement('div');
    trail.className = 'mp-trail';

    const finishLine = document.createElement('div');
    finishLine.className = 'mp-finish-line';

    const carWrap = document.createElement('div');
    carWrap.className = 'mp-car-wrap';
    carWrap.innerHTML = buildCarSvg(colors);

    road.appendChild(trail);
    road.appendChild(finishLine);
    road.appendChild(carWrap);

    row.appendChild(header);
    row.appendChild(road);

    return { row, rankBadge, nameEl, hostTag, pctSpan, wpmSpan, accSpan, road, carWrap, isMe };
  }

  function renderPlayers() {
    if (!dom.mpTrackList) return;

    const liveIds = new Set(mp.players.map((p) => p.id));

    for (const [id, lane] of mp.laneMap.entries()) {
      if (!liveIds.has(id)) {
        lane.row.remove();
        mp.laneMap.delete(id);
      }
    }
    mp.laneOrder = mp.laneOrder.filter((id) => liveIds.has(id));

    const byId = new Map();
    const liveRankById = new Map();
    mp.players.forEach((p, idx) => {
      byId.set(p.id, p);
      liveRankById.set(p.id, p.finished && p.finishRank > 0 ? p.finishRank : idx + 1);
      if (!mp.laneOrder.includes(p.id)) {
        mp.laneOrder.push(p.id);
      }
    });

    mp.laneOrder.forEach((id, laneIdx) => {
      const p = byId.get(id);
      if (!p) return;
      const isMe = p.id === mp.playerId;
      const isRoomHost = p.id === mp.hostId;

      let lane = mp.laneMap.get(id);
      if (!lane || lane.isMe !== isMe) {
        if (lane) lane.row.remove();
        lane = createLaneNode(p, isMe, laneIdx);
        mp.laneMap.set(id, lane);
        dom.mpTrackList.appendChild(lane.row);
      }

      const rank = liveRankById.get(id) || laneIdx + 1;
      const showRank = mp.roomStatus !== 'lobby';
      lane.rankBadge.classList.toggle('hidden', !showRank);
      if (showRank) {
        lane.rankBadge.textContent = `#${rank}`;
        lane.rankBadge.className = p.finished
          ? 'px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono-code font-bold text-[10px]'
          : rank === 1
            ? 'px-1.5 py-0.5 rounded bg-amber-500/20 text-accent font-mono-code font-bold text-[10px]'
            : 'px-1.5 py-0.5 rounded bg-slate-500/20 text-sub font-mono-code font-bold text-[10px]';
      }

      lane.nameEl.textContent = p.name + (isMe ? ' (You)' : '');
      lane.hostTag.classList.toggle('hidden', !isRoomHost);

      const pct = Math.max(0, Math.min(100, Math.round(p.progress || 0)));
      lane.pctSpan.textContent = `${pct}%`;
      lane.wpmSpan.textContent = `${p.wpm} WPM`;
      lane.accSpan.textContent = `${p.acc}%`;

      lane.road.style.setProperty('--p', String(pct / 100));
      lane.carWrap.classList.toggle('is-racing', mp.roomStatus === 'racing' && !p.finished && pct > 0);
      lane.carWrap.classList.toggle('is-finished', Boolean(p.finished));
    });
  }

  function updateRoomUi() {
    const connected = mp.status === 'connected';
    dom.mpConnectView.classList.toggle('hidden', connected);
    dom.mpRoomView.classList.toggle('hidden', !connected);

    if (!connected) return;

    dom.mpRoomCodeBadge.textContent = mp.roomId;
    dom.mpPlayerCount.textContent = `${mp.players.length}/6`;

    const host = isHost();
    dom.mpWordCountBtns.forEach((btn) => {
      const val = parseInt(btn.dataset.mpWords, 10);
      btn.classList.toggle('active', val === mp.wordCount);
      btn.disabled = !host || mp.roomStatus !== 'lobby';
      btn.classList.toggle('opacity-50', !host || mp.roomStatus !== 'lobby');
    });

    dom.mpStartBtn.classList.toggle('hidden', !host || mp.roomStatus !== 'lobby');
    dom.mpRematchBtn.classList.toggle('hidden', !host || mp.roomStatus !== 'finished');

    if (mp.roomStatus === 'lobby') {
      dom.mpRoomStatusText.textContent = host
        ? 'Share the room code, then press Start Race.'
        : 'Waiting for host to start the race...';
    } else if (mp.roomStatus === 'countdown') {
      dom.mpRoomStatusText.textContent = 'Get ready to type!';
    } else if (mp.roomStatus === 'racing') {
      dom.mpRoomStatusText.textContent = 'Race live — type fast!';
    } else if (mp.roomStatus === 'finished') {
      dom.mpRoomStatusText.textContent = host
        ? 'Race finished! Start a Rematch when ready.'
        : 'Race finished! Waiting for host rematch.';
    }

    renderPlayers();
  }

  function send(payload) {
    if (mp.ws && mp.ws.readyState === WebSocket.OPEN) {
      mp.ws.send(JSON.stringify(payload));
    }
  }

  function connectToRoom(roomId) {
    const cleanRoom = String(roomId || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanRoom.length < 4) {
      setStatusMessage('Enter a valid 4–10 character room code.', true);
      return;
    }

    const wsBase = normalizeWsBase(dom.mpServerInput.value || mp.serverUrl);
    if (!wsBase) {
      setStatusMessage('Enter your deployed Cloudflare Worker URL first.', true);
      dom.mpServerRow.classList.remove('hidden');
      return;
    }

    const name = (dom.mpNameInput.value || '').trim() || `Racer-${Math.floor(100 + Math.random() * 900)}`;
    mp.playerName = name;
    mp.serverUrl = wsBase;
    saveName(name);
    saveServerUrl(dom.mpServerInput.value.trim());

    disconnect(false);
    mp.status = 'connecting';
    mp.roomId = cleanRoom;
    setStatusMessage(`Connecting to room ${cleanRoom}...`, false);

    const qs = new URLSearchParams({ name });
    const socket = new WebSocket(`${wsBase}/ws/${cleanRoom}?${qs.toString()}`);
    mp.ws = socket;

    socket.addEventListener('open', () => {
      mp.status = 'connected';
      setStatusMessage('', false);
      send({ type: 'join', name: mp.playerName });
      updateRoomUi();
    });

    socket.addEventListener('message', (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch (_) {
        return;
      }

      if (msg.type === 'welcome') {
        mp.playerId = msg.playerId;
        mp.roomId = msg.roomId || cleanRoom;
        updateRoomUi();
        return;
      }

      if (msg.type === 'players_update') {
        mp.players = msg.players || [];
        renderPlayers();
        return;
      }

      if (msg.type === 'race_start') {
        clearCountdown();
        mp.roomStatus = 'racing';
        mp.words = msg.words || mp.words;
        engine.unlockMultiplayerRace(mp.words);
        updateRoomUi();
        return;
      }

      if (msg.type === 'room_state') {
        const prevStatus = mp.roomStatus;
        mp.roomId = msg.roomId || mp.roomId;
        mp.roomStatus = msg.status || 'lobby';
        mp.wordCount = msg.wordCount || 25;
        mp.hostId = msg.hostId || '';
        mp.players = msg.players || [];
        mp.words = msg.words || [];

        if (mp.roomStatus === 'countdown' && mp.words.length > 0) {
          engine.prepareMultiplayerRace(mp.words);
          startCountdownBanner(msg.countdownEnd || Date.now() + 3000);
        } else if (mp.roomStatus === 'lobby' && prevStatus !== 'lobby') {
          clearCountdown();
          engine.prepareMultiplayerRace([]);
        } else if (mp.roomStatus === 'finished') {
          clearCountdown();
        }

        updateRoomUi();
      }
    });

    socket.addEventListener('close', () => {
      if (mp.ws !== socket) return;
      clearCountdown();
      const wasConnected = mp.status === 'connected';
      mp.ws = null;
      mp.status = 'disconnected';
      mp.roomStatus = 'lobby';
      mp.players = [];
      mp.laneMap.clear();
      mp.laneOrder = [];
      if (dom.mpTrackList) dom.mpTrackList.innerHTML = '';
      updateRoomUi();
      setStatusMessage(
        wasConnected ? 'Disconnected from room.' : 'Could not connect — check your Worker URL.',
        true
      );
    });

    socket.addEventListener('error', () => {
      setStatusMessage('Connection failed — verify the Worker URL is deployed and reachable.', true);
    });
  }

  async function createRoom() {
    const httpBase = normalizeHttpBase(dom.mpServerInput.value || mp.serverUrl);
    if (!httpBase) {
      setStatusMessage('Enter your deployed Cloudflare Worker URL first.', true);
      dom.mpServerRow.classList.remove('hidden');
      return;
    }

    setStatusMessage('Creating room...', false);
    try {
      const res = await fetch(`${httpBase}/api/rooms`, { method: 'POST' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data.roomId) throw new Error('Missing roomId');
      dom.mpRoomCodeInput.value = data.roomId;
      connectToRoom(data.roomId);
    } catch (_) {
      const fallback = Math.random().toString(36).slice(2, 8).toUpperCase();
      dom.mpRoomCodeInput.value = fallback;
      connectToRoom(fallback);
    }
  }

  function disconnect(clearMsg) {
    clearCountdown();
    if (mp.ws) {
      const old = mp.ws;
      mp.ws = null;
      try { old.close(); } catch (_) {}
    }
    mp.status = 'disconnected';
    mp.roomStatus = 'lobby';
    mp.roomId = '';
    mp.playerId = '';
    mp.hostId = '';
    mp.players = [];
    mp.words = [];
    mp.laneMap.clear();
    mp.laneOrder = [];
    if (dom.mpTrackList) dom.mpTrackList.innerHTML = '';
    if (clearMsg) setStatusMessage('', false);
    updateRoomUi();
  }

  function reportProgress(payload) {
    if (mp.status !== 'connected' || mp.roomStatus !== 'racing') return;
    const now = Date.now();
    if (now - mp.lastProgressSentAt < 120 && payload.progress < 100) return;
    mp.lastProgressSentAt = now;
    send({
      type: 'progress',
      progress: payload.progress,
      wpm: payload.wpm,
      acc: payload.acc
    });
  }

  function reportFinish(payload) {
    if (mp.status !== 'connected') return;
    send({
      type: 'finish',
      wpm: payload.wpm,
      acc: payload.acc
    });
  }

  async function copyInviteLink() {
    if (!mp.roomId) return;
    const url = new URL(window.location.href);
    url.searchParams.set('room', mp.roomId);
    const inviteText = url.protocol === 'file:' ? `Room Code: ${mp.roomId}` : url.toString();
    try {
      await navigator.clipboard.writeText(inviteText);
      setStatusMessage(
        url.protocol === 'file:' ? `Copied room code ${mp.roomId}!` : 'Invite link copied!',
        false
      );
    } catch (_) {
      setStatusMessage(`Share code: ${mp.roomId}`, false);
    }
  }

  function init() {
    mp.serverUrl = getDefaultServerUrl();
    dom.mpServerInput.value = mp.serverUrl;
    dom.mpNameInput.value = getSavedName();

    dom.mpCreateBtn.addEventListener('click', createRoom);
    dom.mpJoinBtn.addEventListener('click', () => connectToRoom(dom.mpRoomCodeInput.value));
    dom.mpRoomCodeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        connectToRoom(dom.mpRoomCodeInput.value);
      }
    });

    dom.mpServerToggle.addEventListener('click', () => {
      dom.mpServerRow.classList.toggle('hidden');
    });

    dom.mpCopyInviteBtn.addEventListener('click', copyInviteLink);
    dom.mpLeaveBtn.addEventListener('click', () => disconnect(true));

    dom.mpStartBtn.addEventListener('click', () => send({ type: 'start_race' }));
    dom.mpRematchBtn.addEventListener('click', () => send({ type: 'rematch' }));

    dom.mpWordCountBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const count = parseInt(btn.dataset.mpWords, 10);
        send({ type: 'set_config', wordCount: count });
      });
    });

    const params = new URLSearchParams(window.location.search);
    const inviteRoom = params.get('room');
    if (inviteRoom) {
      dom.mpRoomCodeInput.value = inviteRoom.toUpperCase().slice(0, 10);
      return inviteRoom.toUpperCase().slice(0, 10);
    }
    return '';
  }

  return {
    state: mp,
    init,
    disconnect,
    reportProgress,
    reportFinish,
    isConnected: () => mp.status === 'connected'
  };
};
