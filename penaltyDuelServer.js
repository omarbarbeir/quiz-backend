// server/penaltyDuelServer.js
const { findClub, customClub } = require('./data/penaltyDuelClubs');

const CLUB_SELECT_MS   = 20000;
const KICKER_SELECT_MS = 25000;
const PICK_MS          = 15000;
const REVEAL_MS        = 3500;
const START_DELAY_MS   = 1200;

// ───────────────────────── helpers ─────────────────────────
function _zoneDistance(z1, z2) {
  const r1 = Math.floor((z1 - 1) / 3);
  const c1 = (z1 - 1) % 3;
  const r2 = Math.floor((z2 - 1) / 3);
  const c2 = (z2 - 1) % 3;
  return Math.max(Math.abs(r1 - r2), Math.abs(c1 - c2)); // 0=same, 1=adjacent, 2=far
}

function _computeResult(zone, power, keeperZone) {
  const dist = _zoneDistance(zone, keeperZone);
  const rnd = Math.random();

  // ── Save chance (مع الـ adjacency) ──
  let saveChance = 0;
  if (power === 1) {
    saveChance = dist === 0 ? 1.0 : 0;
  } else if (power === 2) {
    saveChance = dist === 0 ? 0.8 : dist === 1 ? 0.15 : 0;
  } else {
    saveChance = dist === 0 ? 0.6 : dist === 1 ? 0.15 : 0;
  }
  if (rnd < saveChance) return 'save';

  // ── Miss chance (لو الحارس مش في الزون) ──
  const rnd2 = Math.random();
  const missChance = power === 1 ? 0 : power === 2 ? 0.05 : 0.2;
  if (rnd2 < missChance) return 'miss';

  return 'goal';
}

function defaultKickers() {
  return [1, 2, 3, 4, 5].map(i => `مسدد ${i}`);
}

function _publicState(state) {
  return {
    phase: state.phase,
    scores: [...state.scores],
    turnIndex: state.turnIndex,
    maxTurns: state.maxTurns,
    suddenDeath: state.suddenDeath,
    shots: state.shots,
    players: state.players.map(p => ({
      socketId: p.socketId,
      playerId: p.playerId,
      name: p.name,
      club: p.club,
      kickers: p.kickers,
    })),
    currentTurn: state.currentTurn ? {
      shooterIdx: state.currentTurn.shooterIdx,
      shooterPicked: !!state.currentTurn.shooterPick,
      keeperPicked: !!state.currentTurn.keeperPick,
      deadline: state.currentTurn.deadline,
      durationMs: PICK_MS,
      kickerName: state.currentTurn.kickerName,
      kickerIndex: state.currentTurn.kickerIndex,
    } : null,
    winnerIdx: state.winnerIdx,
    rematchVotes: [...state.rematchVotes],
  };
}

function _broadcast(roomCode, io, rooms) {
  const state = rooms[roomCode]?.penaltyDuel;
  if (!state) return;
  io.to(roomCode).emit('penalty_duel_state', _publicState(state));
}

function _cleanup(state) {
  if (!state?.timers) return;
  clearTimeout(state.timers.club);
  clearTimeout(state.timers.kicker);
  clearTimeout(state.timers.pick);
  clearTimeout(state.timers.reveal);
  clearTimeout(state.timers.next);
}

// ───────────────────────── module ─────────────────────────
function setupPenaltyDuelServer(socket, io, rooms) {

  // ── Admin starts ──
  socket.on('penalty_duel_start', ({ roomCode } = {}) => {
    const room = rooms[roomCode];
    if (!room) return;

    const existing = room.penaltyDuel;
    if (existing && ['club-select', 'kicker-select', 'playing', 'reveal', 'starting'].includes(existing.phase)) return;

    const nonAdmins = room.players.filter(p => !p.isAdmin);
    let duelists = nonAdmins.slice(0, 2);
    if (duelists.length < 2) {
      const adminP = room.players.find(p => p.isAdmin);
      if (adminP && !duelists.some(d => d.id === adminP.id)) duelists.push(adminP);
    }
    if (duelists.length < 2) {
      socket.emit('penalty_duel_error', { message: 'محتاج لاعبين اتنين على الأقل لبدء ركلات الترجيح.' });
      return;
    }

    const state = {
      phase: 'club-select',
      players: duelists.map(p => ({
        socketId: p.socketId,
        playerId: p.id,
        name: p.name,
        club: null,
        kickers: null,
      })),
      scores: [0, 0],
      turnIndex: 0,
      maxTurns: 10,
      suddenDeath: false,
      shots: [],
      currentTurn: null,
      winnerIdx: null,
      rematchVotes: new Set(),
      timers: { club: null, kicker: null, pick: null, reveal: null, next: null },
    };

    room.penaltyDuel = state;
    _broadcast(roomCode, io, rooms);
    io.to(roomCode).emit('penalty_duel_phase', { phase: 'club-select', durationMs: CLUB_SELECT_MS });

    state.timers.club = setTimeout(() => {
      state.players.forEach(p => {
        if (!p.club) p.club = customClub(p.name, p.name);
      });
      _goToKickerSelect(roomCode, io, rooms);
    }, CLUB_SELECT_MS);
  });

  // ── Player picks club ──
  socket.on('penalty_duel_set_club', ({ roomCode, clubName } = {}) => {
    const room = rooms[roomCode];
    const state = room?.penaltyDuel;
    if (!state || state.phase !== 'club-select') return;

    const me = state.players.find(p => p.socketId === socket.id);
    if (!me) return;

    const matched = findClub(clubName);
    me.club = matched || customClub(clubName, me.name);

    _broadcast(roomCode, io, rooms);

    if (state.players.every(p => p.club)) {
      clearTimeout(state.timers.club);
      _goToKickerSelect(roomCode, io, rooms);
    }
  });

  // ── Player picks kickers order ──
  socket.on('penalty_duel_set_kickers', ({ roomCode, kickers } = {}) => {
    const room = rooms[roomCode];
    const state = room?.penaltyDuel;
    if (!state || state.phase !== 'kicker-select') return;

    const me = state.players.find(p => p.socketId === socket.id);
    if (!me) return;

    const arr = Array.isArray(kickers) ? kickers.slice(0, 5).map(k => String(k || '').trim()) : [];
    while (arr.length < 5) arr.push('');
    me.kickers = arr.map((k, i) => k || `مسدد ${i + 1}`);

    _broadcast(roomCode, io, rooms);

    if (state.players.every(p => p.kickers)) {
      clearTimeout(state.timers.kicker);
      _startMatch(roomCode, io, rooms);
    }
  });

  // ── Player submits pick ──
  socket.on('penalty_duel_pick', ({ roomCode, zone, power } = {}) => {
    const room = rooms[roomCode];
    const state = room?.penaltyDuel;
    if (!state || state.phase !== 'playing' || !state.currentTurn) return;

    const shooterIdx = state.currentTurn.shooterIdx;
    const shooterSocket = state.players[shooterIdx].socketId;
    const keeperSocket  = state.players[1 - shooterIdx].socketId;

    const z = Number(zone);
    if (!(z >= 1 && z <= 9)) return;

    if (socket.id === shooterSocket) {
      if (state.currentTurn.shooterPick) return;
      const p = Number(power);
      if (!(p >= 1 && p <= 3)) return;
      state.currentTurn.shooterPick = { zone: z, power: p };
    } else if (socket.id === keeperSocket) {
      if (state.currentTurn.keeperPick) return;
      state.currentTurn.keeperPick = { zone: z };
    } else {
      return;
    }

    _broadcast(roomCode, io, rooms);

    if (state.currentTurn.shooterPick && state.currentTurn.keeperPick) {
      _resolveTurn(roomCode, io, rooms);
    }
  });

  // ── Rematch ──
  socket.on('penalty_duel_rematch', ({ roomCode } = {}) => {
    const room = rooms[roomCode];
    const state = room?.penaltyDuel;
    if (!state || state.phase !== 'ended') return;
    if (!state.players.some(p => p.socketId === socket.id)) return;

    state.rematchVotes.add(socket.id);
    _broadcast(roomCode, io, rooms);

    if (state.rematchVotes.size >= 2) {
      state.scores = [0, 0];
      state.turnIndex = 0;
      state.shots = [];
      state.suddenDeath = false;
      state.winnerIdx = null;
      state.currentTurn = null;
      state.rematchVotes.clear();
      state.phase = 'club-select';
      state.players.forEach(p => { p.club = null; p.kickers = null; });

      _broadcast(roomCode, io, rooms);
      io.to(roomCode).emit('penalty_duel_phase', { phase: 'club-select', durationMs: CLUB_SELECT_MS });

      state.timers.club = setTimeout(() => {
        state.players.forEach(p => {
          if (!p.club) p.club = customClub(p.name, p.name);
        });
        _goToKickerSelect(roomCode, io, rooms);
      }, CLUB_SELECT_MS);
    }
  });

  // ── Stop / exit — بيرجع الكل لشاشة الباز ──
  socket.on('penalty_duel_stop', ({ roomCode } = {}) => {
    const room = rooms[roomCode];
    if (!room?.penaltyDuel) return;
    _cleanup(room.penaltyDuel);
    delete room.penaltyDuel;
    io.to(roomCode).emit('penalty_duel_stopped');
  });

  // ── Disconnect cleanup ──
  socket.on('disconnect', () => {
    for (const [code, room] of Object.entries(rooms)) {
      const state = room?.penaltyDuel;
      if (!state) continue;
      if (state.players.some(p => p.socketId === socket.id)) {
        _cleanup(state);
        delete room.penaltyDuel;
        io.to(code).emit('penalty_duel_stopped');
      }
    }
  });
}

// ───────────────────────── engine ─────────────────────────
function _goToKickerSelect(roomCode, io, rooms) {
  const room = rooms[roomCode];
  const state = room?.penaltyDuel;
  if (!state) return;

  state.phase = 'kicker-select';
  _broadcast(roomCode, io, rooms);
  io.to(roomCode).emit('penalty_duel_phase', { phase: 'kicker-select', durationMs: KICKER_SELECT_MS });

  state.timers.kicker = setTimeout(() => {
    state.players.forEach(p => {
      if (!p.kickers) {
        // fallback: أول 5 من لاعيبة النادي
        const clubPlayers = p.club?.players || [];
        const first5 = clubPlayers.slice(0, 5);
        while (first5.length < 5) first5.push(`مسدد ${first5.length + 1}`);
        p.kickers = first5;
      }
    });
    _startMatch(roomCode, io, rooms);
  }, KICKER_SELECT_MS);
}

function _startMatch(roomCode, io, rooms) {
  const room = rooms[roomCode];
  const state = room?.penaltyDuel;
  if (!state) return;

  state.phase = 'starting';
  state.turnIndex = 0;
  state.scores = [0, 0];
  state.shots = [];
  state.suddenDeath = false;
  state.winnerIdx = null;

  _broadcast(roomCode, io, rooms);
  io.to(roomCode).emit('penalty_duel_phase', { phase: 'starting', durationMs: START_DELAY_MS });

  state.timers.next = setTimeout(() => _startTurn(roomCode, io, rooms), START_DELAY_MS);
}

function _startTurn(roomCode, io, rooms) {
  const room = rooms[roomCode];
  const state = room?.penaltyDuel;
  if (!state) return;

  const shooterIdx = state.turnIndex % 2;
  const kickerIndex = Math.floor(state.turnIndex / 2) % 5;
  const kickerName = state.players[shooterIdx].kickers?.[kickerIndex] || `مسدد ${kickerIndex + 1}`;

  state.phase = 'playing';
  state.currentTurn = {
    shooterIdx,
    shooterPick: null,
    keeperPick: null,
    deadline: Date.now() + PICK_MS,
    kickerIndex,
    kickerName,
  };
  _broadcast(roomCode, io, rooms);

  state.timers.pick = setTimeout(() => {
    if (!state.currentTurn) return;
    if (!state.currentTurn.shooterPick) {
      state.currentTurn.shooterPick = {
        zone: 1 + Math.floor(Math.random() * 9),
        power: 1 + Math.floor(Math.random() * 3),
        auto: true,
      };
    }
    if (!state.currentTurn.keeperPick) {
      state.currentTurn.keeperPick = {
        zone: 1 + Math.floor(Math.random() * 9),
        auto: true,
      };
    }
    _resolveTurn(roomCode, io, rooms);
  }, PICK_MS);
}

function _resolveTurn(roomCode, io, rooms) {
  const room = rooms[roomCode];
  const state = room?.penaltyDuel;
  if (!state || !state.currentTurn) return;
  clearTimeout(state.timers.pick);

  const shooterIdx = state.currentTurn.shooterIdx;
  const keeperIdx = 1 - shooterIdx;
  const sp = state.currentTurn.shooterPick || { zone: 5, power: 2, auto: true };
  const kp = state.currentTurn.keeperPick  || { zone: 5, auto: true };

  const result = _computeResult(sp.zone, sp.power, kp.zone);
  if (result === 'goal') state.scores[shooterIdx]++;

  const shot = {
    turnIndex: state.turnIndex,
    shooterIdx,
    shooterName: state.players[shooterIdx].name,
    kickerName: state.currentTurn.kickerName,
    keeperName:  state.players[keeperIdx].name,
    zone: sp.zone,
    power: sp.power,
    keeperZone: kp.zone,
    result,
    auto: { shooter: !!sp.auto, keeper: !!kp.auto },
  };
  state.shots.push(shot);
  state.phase = 'reveal';

  io.to(roomCode).emit('penalty_duel_reveal', {
    ...shot,
    scores: [...state.scores],
    durationMs: REVEAL_MS,
  });
  _broadcast(roomCode, io, rooms);

  state.timers.reveal = setTimeout(() => {
    state.turnIndex++;
    if (_checkMatchEnd(roomCode, io, rooms)) return;
    _startTurn(roomCode, io, rooms);
  }, REVEAL_MS);
}

function _checkMatchEnd(roomCode, io, rooms) {
  const room = rooms[roomCode];
  const state = room?.penaltyDuel;
  if (!state) return true;

  const t = state.turnIndex;

  if (t <= 10) {
    const shotsLeftFor = (idx) => {
      let c = 0;
      for (let i = t; i < 10; i++) if (i % 2 === idx) c++;
      return c;
    };
    const leftA = shotsLeftFor(0), leftB = shotsLeftFor(1);
    if (state.scores[0] > state.scores[1] + leftB) { _endMatch(roomCode, io, rooms); return true; }
    if (state.scores[1] > state.scores[0] + leftA) { _endMatch(roomCode, io, rooms); return true; }

    if (t === 10) {
      if (state.scores[0] !== state.scores[1]) { _endMatch(roomCode, io, rooms); return true; }
      state.suddenDeath = true;
    }
    return false;
  }

  if (state.suddenDeath && t >= 12 && t % 2 === 0) {
    if (state.scores[0] !== state.scores[1]) { _endMatch(roomCode, io, rooms); return true; }
  }
  return false;
}

function _endMatch(roomCode, io, rooms) {
  const room = rooms[roomCode];
  const state = room?.penaltyDuel;
  if (!state) return;

  state.phase = 'ended';
  state.currentTurn = null;
  state.winnerIdx = state.scores[0] > state.scores[1] ? 0 : 1;

  io.to(roomCode).emit('penalty_duel_end', {
    winnerIdx: state.winnerIdx,
    scores: [...state.scores],
    shots: state.shots,
    suddenDeath: state.suddenDeath,
    players: state.players.map(p => ({
      socketId: p.socketId, name: p.name, club: p.club, kickers: p.kickers,
    })),
  });
  _broadcast(roomCode, io, rooms);
}

module.exports = setupPenaltyDuelServer;