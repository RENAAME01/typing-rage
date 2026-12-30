window.TypingRage = window.TypingRage || {};

window.TypingRage.createMultiplayer = function (dom, engine) {
  'use strict';

  const { CONFIG } = window.TypingRage;

  const ALLOWED_CARS = ['supercar', 'tuner', 'sedan', 'hatch'];
  const ALLOWED_COLORS = ['#f59e0b', '#ef4444', '#3b82f6', '#2dd4bf', '#a855f7', '#f1f5f9'];

  const mp = {
    ws: null,
    serverUrl: '',
    roomId: '',
    playerId: '',
    hostId: '',
    playerName: '',
    carType: 'supercar',
    carColor: '#f59e0b',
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

  function loadSavedCar() {
    try {
      const raw = localStorage.getItem(CONFIG.mpCarKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (ALLOWED_CARS.includes(parsed.carType)) mp.carType = parsed.carType;
      if (ALLOWED_COLORS.includes(parsed.carColor)) mp.carColor = parsed.carColor;
    } catch (_) {}
  }

  function saveCarPrefs() {
    try {
      localStorage.setItem(CONFIG.mpCarKey, JSON.stringify({
        carType: mp.carType,
        carColor: mp.carColor
      }));
    } catch (_) {}
  }

  function shadeHex(hex, percent) {
    const clean = String(hex || '#f59e0b').replace('#', '');
    if (clean.length !== 6) return hex;
    const num = parseInt(clean, 16);
    const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + Math.round(2.55 * percent)));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + Math.round(2.55 * percent)));
    const b = Math.min(255, Math.max(0, (num & 255) + Math.round(2.55 * percent)));
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  function wheelSvg(cx, cy) {
    return `
      <g class="mp-wheel" style="transform-origin:${cx}px ${cy}px">
        <circle cx="${cx}" cy="${cy}" r="7.2" fill="#0f172a" stroke="#1e293b" stroke-width="1.5" />
        <circle cx="${cx}" cy="${cy}" r="4.6" fill="#cbd5e1" stroke="#475569" stroke-width="1" />
        <path d="M${cx - 3.6} ${cy} H${cx + 3.6} M${cx} ${cy - 3.6} V${cy + 3.6}" stroke="#334155" stroke-width="1.3" />
        <circle cx="${cx}" cy="${cy}" r="1.5" fill="#0f172a" />
      </g>
    `;
  }

  function buildCarSvg(carType, baseColor) {
    const color = ALLOWED_COLORS.includes(baseColor) ? baseColor : '#f59e0b';
    const hi = shadeHex(color, 26);
    const lo = shadeHex(color, -28);
    const id = `g_${carType}_${color.slice(1)}`;

    let bodyMarkup = '';
    if (carType === 'tuner') {
      bodyMarkup = `
        <path d="M5 17 L13 17 L16 25 L8 25 Z" fill="#1e293b" />
        <rect x="4" y="14.5" width="11" height="3.2" rx="1.4" fill="#334155" />
        <path d="M10 31 L14 23 L26 12 C31 9 43 9 49 13 L61 21 L76 23 C81 24 84 27 84 31 L84 35 L10 35 Z" fill="url(#${id})" stroke="#0f172a" stroke-width="1.4" />
        <path d="M10 31 H84 V35 H10 Z" fill="${lo}" fill-opacity="0.7" />
        <path d="M26 14 L44 14 L56 22 L20 22 Z" fill="#0f172a" fill-opacity="0.88" />
        <path d="M28 15.2 L43 15.2 L52 21 L24 21 Z" fill="#94a3b8" fill-opacity="0.38" />
        <rect x="64" y="21.5" width="7" height="2.4" rx="1" fill="${lo}" />
        <path d="M77 25.5 L83 27 L83 30 L76 29 Z" fill="#fef08a" />
        <rect x="10.5" y="26" width="4" height="4.2" rx="1" fill="#ef4444" />
        ${wheelSvg(25, 35)}
        ${wheelSvg(67, 35)}
      `;
    } else if (carType === 'sedan') {
      bodyMarkup = `
        <path d="M7 18 L15 18 L17 24 L9 24 Z" fill="${lo}" stroke="#0f172a" stroke-width="1.1" />
        <path d="M10 31 L12 22 L24 11 L46 11 L60 21 L79 23 C83 24 85 27 85 31 L85 35 L10 35 Z" fill="url(#${id})" stroke="#0f172a" stroke-width="1.4" />
        <path d="M10 31 H85 V35 H10 Z" fill="${lo}" fill-opacity="0.72" />
        <path d="M25 13.5 L45 13.5 L55 21.5 L20 21.5 Z" fill="#0f172a" fill-opacity="0.88" />
        <path d="M36 13.5 L38 21.5" stroke="#334155" stroke-width="1.8" />
        <path d="M26 14.8 L44 14.8 L51 20.5 L23 20.5 Z" fill="#cbd5e1" fill-opacity="0.34" />
        <rect x="78" y="25.5" width="6.5" height="3.2" rx="1.2" fill="#fef08a" />
        <rect x="10.5" y="25.5" width="4" height="4.5" rx="1" fill="#f87171" />
        ${wheelSvg(24, 35)}
        ${wheelSvg(68, 35)}
      `;
    } else if (carType === 'hatch') {
      bodyMarkup = `
        <path d="M11 22 L17 19 L19 24 L12 26 Z" fill="${lo}" />
        <path d="M13 31 C13 21 21 12 34 11 C45 10 53 15 61 21 L75 23 C81 24 84 27 84 31 L84 35 L13 35 Z" fill="url(#${id})" stroke="#0f172a" stroke-width="1.4" />
        <path d="M13 31 H84 V35 H13 Z" fill="${lo}" fill-opacity="0.65" />
        <path d="M28 14 C37 13 46 15 56 22 L23 22 C24 18 26 15 28 14 Z" fill="#0f172a" fill-opacity="0.86" />
        <path d="M30 15.2 C38 14.6 45 16.4 52 21 L26 21 Z" fill="#e2e8f0" fill-opacity="0.35" />
        <path d="M77 25.5 L83 27.5 L82 30.5 L75 29 Z" fill="#fef08a" />
        <rect x="13.5" y="26.5" width="3.8" height="4" rx="1" fill="#ef4444" />
        ${wheelSvg(27, 35)}
        ${wheelSvg(67, 35)}
      `;
    } else {
      bodyMarkup = `
        <path d="M8 29 L12 20 L28 12 L47 12 L64 20 L82 23 C86 24 88 27 88 31 L88 35 L8 35 Z" fill="url(#${id})" stroke="#0f172a" stroke-width="1.4" />
        <path d="M8 31 H88 V35 H8 Z" fill="${lo}" fill-opacity="0.72" />
        <path d="M14 21 L27 14 L27 21 Z" fill="#0f172a" fill-opacity="0.82" />
        <path d="M17 19.5 L25 15.5 M19 20.5 L26 17" stroke="#94a3b8" stroke-width="1" stroke-opacity="0.65" />
        <path d="M30 14 L46 14 L61 21.5 L29 21.5 Z" fill="#0f172a" fill-opacity="0.9" />
        <path d="M32 15.2 L45 15.2 L57 20.8 L31 20.8 Z" fill="#e2e8f0" fill-opacity="0.36" />
        <path d="M40 24 L54 24 L50 28 L37 28 Z" fill="${lo}" fill-opacity="0.85" />
        <path d="M80 25 L87 27 L86 30 L78 28.5 Z" fill="#fef08a" />
        <rect x="8.5" y="25.5" width="4.2" height="3.5" rx="1" fill="#ef4444" />
        ${wheelSvg(25, 35)}
        ${wheelSvg(69, 35)}
      `;
    }

    return `
      <svg viewBox="0 0 92 44" width="76" height="36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="${id}" x1="0" y1="10" x2="0" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${hi}" />
            <stop offset="48%" stop-color="${color}" />
            <stop offset="100%" stop-color="${lo}" />
          </linearGradient>
        </defs>
        ${bodyMarkup}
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
    dom.mpFeedback.className = isError ? 'text-xs text-rose-400 mt-2' : 'text-xs text-accent mt-2';
  }

  function isHost() {
    return Boolean(mp.playerId && mp.hostId && mp.playerId === mp.hostId);
  }

  function getSelfPlayer() {
    return mp.players.find((p) => p.id === mp.playerId) || null;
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

  function updateGarageUi() {
    if (dom.mpCarBtns) {
      dom.mpCarBtns.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.mpCar === mp.carType);
      });
    }
    if (dom.mpColorBtns) {
      dom.mpColorBtns.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.mpColor === mp.carColor);
      });
    }
  }

  function createLaneNode(p, isMe) {
    const lane = document.createElement('div');
    lane.className = 'mp-highway-lane';

    const finish = document.createElement('div');
    finish.className = 'mp-highway-finish';

    const metaBadge = document.createElement('div');
    metaBadge.className = 'mp-lane-meta';

    const wpmEl = document.createElement('span');
    wpmEl.className = 'mp-lane-wpm';
    const readyPill = document.createElement('span');
    readyPill.className = 'mp-ready-pill';
    metaBadge.appendChild(readyPill);
    metaBadge.appendChild(wpmEl);

    const actor = document.createElement('div');
    actor.className = 'mp-car-actor';

    const tag = document.createElement('div');
    tag.className = `mp-car-tag ${isMe ? 'is-me' : ''}`;
    const tagName = document.createElement('span');
    tagName.className = 'mp-car-tag-name';
    const tagArrow = document.createElement('span');
    tagArrow.className = 'mp-car-tag-arrow';
    tag.appendChild(tagName);
    tag.appendChild(tagArrow);

    const sprite = document.createElement('div');
    sprite.className = 'mp-car-sprite';
    sprite.innerHTML = buildCarSvg(p.carType, p.carColor);

    const reflection = document.createElement('div');
    reflection.className = 'mp-car-reflection';

    actor.appendChild(tag);
    actor.appendChild(sprite);
    actor.appendChild(reflection);

    lane.appendChild(finish);
    lane.appendChild(metaBadge);
    lane.appendChild(actor);

    return {
      lane,
      actor,
      tag,
      tagName,
      sprite,
      wpmEl,
      readyPill,
      isMe,
      carSig: `${p.carType}|${p.carColor}`
    };
  }

  function renderHud(liveRankById) {
    const me = getSelfPlayer();
    const total = Math.max(mp.players.length, 1);
    const myRank = me ? (liveRankById.get(me.id) || 1) : 1;
    const myPct = me ? Math.max(0, Math.min(100, Math.round(me.progress || 0))) : 0;

    if (dom.mpHudName) dom.mpHudName.textContent = me ? me.name : (mp.playerName || 'Player');
    if (dom.mpHudPct) dom.mpHudPct.textContent = `${myPct}%`;
    if (dom.mpHudRank) dom.mpHudRank.textContent = `${myRank}/${total}`;

    if (dom.mpHudDots) {
      dom.mpHudDots.innerHTML = '';
      mp.players.forEach((p, idx) => {
        const dot = document.createElement('span');
        const isMe = p.id === mp.playerId;
        dot.className = `mp-hud-dot ${isMe ? 'is-me' : ''} ${idx % 2 === 0 ? 'top' : 'bottom'}`;
        dot.style.left = `${Math.max(0, Math.min(100, p.progress || 0))}%`;
        dot.style.borderTopColor = p.carColor || '#f59e0b';
        dot.style.borderBottomColor = p.carColor || '#f59e0b';
        dom.mpHudDots.appendChild(dot);
      });
    }
  }

  function renderPlayers() {
    if (!dom.mpTrackList) return;

    const liveIds = new Set(mp.players.map((p) => p.id));

    for (const [id, laneObj] of mp.laneMap.entries()) {
      if (!liveIds.has(id)) {
        laneObj.lane.remove();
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

    mp.laneOrder.forEach((id) => {
      const p = byId.get(id);
      if (!p) return;
      const isMe = p.id === mp.playerId;
      const isRoomHost = p.id === mp.hostId;
      const carSig = `${p.carType}|${p.carColor}`;

      let laneObj = mp.laneMap.get(id);
      if (!laneObj || laneObj.isMe !== isMe) {
        if (laneObj) laneObj.lane.remove();
        laneObj = createLaneNode(p, isMe);
        mp.laneMap.set(id, laneObj);
        dom.mpTrackList.appendChild(laneObj.lane);
      } else if (laneObj.carSig !== carSig) {
        laneObj.sprite.innerHTML = buildCarSvg(p.carType, p.carColor);
        laneObj.carSig = carSig;
      }

      const rank = liveRankById.get(id) || 1;
      const pct = Math.max(0, Math.min(100, Math.round(p.progress || 0)));

      laneObj.tagName.textContent = isMe ? p.name.toUpperCase() : p.name;
      laneObj.lane.style.setProperty('--p', String(pct / 100));
      laneObj.actor.classList.toggle('is-racing', mp.roomStatus === 'racing' && !p.finished && pct > 0);
      laneObj.actor.classList.toggle('is-finished', Boolean(p.finished));
      laneObj.actor.classList.toggle('is-me', isMe);

      if (mp.roomStatus === 'lobby') {
        laneObj.wpmEl.textContent = '';
        if (isRoomHost) {
          laneObj.readyPill.textContent = 'HOST';
          laneObj.readyPill.className = 'mp-ready-pill is-host';
        } else if (p.ready) {
          laneObj.readyPill.textContent = 'READY';
          laneObj.readyPill.className = 'mp-ready-pill is-ready';
        } else {
          laneObj.readyPill.textContent = 'WAITING';
          laneObj.readyPill.className = 'mp-ready-pill is-waiting';
        }
      } else {
        laneObj.wpmEl.textContent = `${p.wpm} WPM`;
        laneObj.readyPill.textContent = p.finished ? `#${rank} FINISHED` : `#${rank}`;
        laneObj.readyPill.className = p.finished
          ? 'mp-ready-pill is-ready'
          : rank === 1
            ? 'mp-ready-pill is-host'
            : 'mp-ready-pill is-waiting';
      }
    });

    renderHud(liveRankById);
  }

  function updateRoomUi() {
    const connected = mp.status === 'connected';
    dom.mpConnectView.classList.toggle('hidden', connected);
    dom.mpRoomView.classList.toggle('hidden', !connected);

    if (!connected) return;

    dom.mpRoomCodeBadge.textContent = mp.roomId;
    dom.mpPlayerCount.textContent = `${mp.players.length}/6`;

    const host = isHost();
    const inLobby = mp.roomStatus === 'lobby';
    const me = getSelfPlayer();
    const others = mp.players.filter((p) => p.id !== mp.hostId);
    const readyCount = others.filter((p) => p.ready).length;
    const allReady = others.length === 0 || readyCount === others.length;

    if (dom.mpGarage) {
      dom.mpGarage.classList.toggle('hidden', !inLobby);
    }
    updateGarageUi();

    dom.mpWordCountBtns.forEach((btn) => {
      const val = parseInt(btn.dataset.mpWords, 10);
      btn.classList.toggle('active', val === mp.wordCount);
      btn.disabled = !host || !inLobby;
      btn.classList.toggle('opacity-50', !host || !inLobby);
    });

    if (dom.mpStartBtn) {
      dom.mpStartBtn.classList.toggle('hidden', !host || !inLobby);
      dom.mpStartBtn.disabled = !allReady;
    }

    if (dom.mpReadyBtn) {
      dom.mpReadyBtn.classList.toggle('hidden', host || !inLobby);
      const myReady = Boolean(me && me.ready);
      dom.mpReadyBtn.textContent = myReady ? 'Ready ✓' : 'Ready';
      dom.mpReadyBtn.className = myReady
        ? 'px-4 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 font-bold text-xs transition cursor-pointer'
        : 'px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition cursor-pointer';
    }

    dom.mpRematchBtn.classList.toggle('hidden', !host || mp.roomStatus !== 'finished');

    if (inLobby) {
      if (host) {
        if (others.length === 0) {
          dom.mpRoomStatusText.textContent = 'Share room code or press Start Race to solo test.';
        } else if (allReady) {
          dom.mpRoomStatusText.textContent = `All ${others.length} player${others.length > 1 ? 's' : ''} ready — press Start Race!`;
        } else {
          dom.mpRoomStatusText.textContent = `Waiting for Ready (${readyCount}/${others.length})...`;
        }
      } else {
        dom.mpRoomStatusText.textContent = me && me.ready
          ? 'You are ready! Waiting for host to start...'
          : 'Pick your car & click Ready to start.';
      }
    } else if (mp.roomStatus === 'countdown') {
      dom.mpRoomStatusText.textContent = 'Engines revving — get ready!';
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

    const qs = new URLSearchParams({
      name,
      carType: mp.carType,
      carColor: mp.carColor
    });
    const socket = new WebSocket(`${wsBase}/ws/${cleanRoom}?${qs.toString()}`);
    mp.ws = socket;

    socket.addEventListener('open', () => {
      mp.status = 'connected';
      setStatusMessage('', false);
      send({
        type: 'join',
        name: mp.playerName,
        carType: mp.carType,
        carColor: mp.carColor
      });
      updateRoomUi();
    });

    socket.addEventListener('message', (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch (_) {
        return;
      }

      if (msg.type === 'error' && msg.message) {
        setStatusMessage(msg.message, true);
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
          setStatusMessage('', false);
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
    loadSavedCar();
    updateGarageUi();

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

    if (dom.mpReadyBtn) {
      dom.mpReadyBtn.addEventListener('click', () => {
        const me = getSelfPlayer();
        const nextReady = !(me && me.ready);
        send({ type: 'ready', ready: nextReady });
      });
    }

    if (dom.mpCarBtns) {
      dom.mpCarBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const car = btn.dataset.mpCar;
          if (!ALLOWED_CARS.includes(car)) return;
          mp.carType = car;
          saveCarPrefs();
          updateGarageUi();
          send({ type: 'set_car', carType: mp.carType, carColor: mp.carColor });
        });
      });
    }

    if (dom.mpColorBtns) {
      dom.mpColorBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const color = btn.dataset.mpColor;
          if (!ALLOWED_COLORS.includes(color)) return;
          mp.carColor = color;
          saveCarPrefs();
          updateGarageUi();
          send({ type: 'set_car', carType: mp.carType, carColor: mp.carColor });
        });
      });
    }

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
