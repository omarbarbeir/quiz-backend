// server/footballClubsServer.js
const { PLAYERS } = require('./data/footballPlayers');
const { CLUBS } = require('./data/footballClubs');

const PLAYER_COLORS = [
  { id: 'emerald', name: 'زمردي',   hex: '#10b981' },
  { id: 'gold',    name: 'ذهبي',    hex: '#fbbf24' },
  { id: 'sky',     name: 'سماوي',   hex: '#38bdf8' },
  { id: 'rose',    name: 'مرجاني',  hex: '#f43f5e' },
  { id: 'violet',  name: 'بنفسجي',  hex: '#a855f7' },
  { id: 'orange',  name: 'برتقالي', hex: '#fb923c' },
  { id: 'pink',    name: 'وردي',    hex: '#ec4899' },
  { id: 'cyan',    name: 'فيروزي',  hex: '#06b6d4' },
];

const PHASE_TIMEOUTS = {
  clubSelect: 70000,
  guessing:   30000,
};

const SURPRISES = ['double', 'random', 'speed'];
const nextSurprise = (round) => round + 2 + Math.floor(Math.random() * 3); // كل 2 لـ 4 جولات

function normalize(str) {
  return String(str || '').trim().toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ');
}

function findPlayer(raw) {
  const q = normalize(raw);
  if (!q) return null;
  for (const p of PLAYERS) {
    if (normalize(p.name) === q) return p;
    if (p.aliases?.some(a => normalize(a) === q)) return p;
  }
  for (const p of PLAYERS) {
    if (normalize(p.name).includes(q)) return p;
    if (p.aliases?.some(a => normalize(a).includes(q))) return p;
  }
  return null;
}

function checkGuess(rawName, clubIds) {
  const player = findPlayer(rawName);
  if (!player) return { found: false, matched: [], player: null };
  const matched = clubIds.filter(id => player.clubs.includes(id));
  return { found: true, matched, player };
}

function isClubAvailable(clubId) {
  return PLAYERS.some(p => p.clubs.includes(clubId));
}

function publicState(state) {
  return {
    phase: state.phase,
    round: state.round || 1,
    surprise: state.surprise || null,
    matchOver: !!state.matchOver,
    pickers: state.pickers || [],
    mode: state.mode || 'solo',
    teamScores: state.teamScores || { a: 0, b: 0 },
    players: state.players.map((p, idx) => ({
      idx,
      socketId: p.socketId,
      playerId: p.playerId,
      name: p.name,
      color: p.color,
      team: p.team || null,
      avatar: p.avatar,
      category: p.category,
      club: p.club,
      // إجابات الباقيين ما تتبعتش قبل الكشف
      guess: state.phase === 'guessing' ? '' : p.guess,
      submitted: p.submitted,
      score: p.score,
      used: p.used || [],
      doubleUsed: !!p.doubleUsed,
      stats: p.stats || { hat: 0, zero: 0, expert: 0 },
    })),
    clubs: state.clubs.map(c => ({
      id: c.id, name: c.name, colors: c.colors, logo: c.logo,
    })),
    deadline: state.deadline,
    durationMs: state.durationMs,
    winnerIndices: state.winnerIndices,
    rematchVotes: [...state.rematchVotes],
    clubLogos: Object.fromEntries(CLUBS.map(c => [c.id, c.logo])),
  };
}

// في طور الفرق لازم كل واحد يختار، والفريقين يبقى فيهم لاعيبة
function isReady(state) {
  if (!state.players.every(p => p.name && p.color)) return false;
  if (state.mode !== 'teams') return true;
  return state.players.every(p => p.team) && ['a', 'b'].every(t => state.players.some(p => p.team === t));
}

// 3 بس بيختاروا في الجولة، والأولوية للي اختار أقل
function choosePickers(state, keep = []) {
  const kept = state.players.filter(p => keep.includes(p.socketId));
  const rest = state.players.filter(p => !keep.includes(p.socketId))
    .sort((a, b) => (a.pickCount || 0) - (b.pickCount || 0));
  return [...kept, ...rest].slice(0, 3).map(p => p.socketId);
}

const allPicked = (state) =>
  state.players.filter(p => state.pickers.includes(p.socketId)).every(p => p.club);

function broadcast(roomCode, io, rooms) {
  const state = rooms[roomCode]?.footballClubs;
  if (!state) return;
  io.to(roomCode).emit('fc2_state', publicState(state));
}

function cleanup(state) {
  if (!state?.timers) return;
  clearTimeout(state.timers.phase);
}

function setupFootballClubsServer(socket, io, rooms) {

  // ─── Start (admin) ───
  socket.on('fc2_start', ({ roomCode } = {}) => {
    const room = rooms[roomCode];
    if (!room) return;

    const existing = room.footballClubs;
    if (existing && existing.phase !== 'ended') {
      broadcast(roomCode, io, rooms);
      return;
    }

    const allPlayers = room.players.slice(0, 8); // 8 ألوان = 8 لاعبين
    if (allPlayers.length < 2) {
      socket.emit('fc2_error', { message: 'محتاج لاعبين 2 على الأقل لبدء اللعبة.' });
      return;
    }

    const state = {
      phase: 'identity',
      round: 1,
      players: allPlayers.map(p => ({
        socketId: p.socketId,
        playerId: p.id,
        name: p.name,
        color: null,
        category: null,
        club: null,
        guess: '',
        submitted: false,
        score: 0,
      })),
      clubs: [],
      deadline: null, // التخصيص من غير وقت
      durationMs: null,
      winnerIndices: [],
      rematchVotes: new Set(),
      timers: { phase: null },
    };

    room.footballClubs = state;
    broadcast(roomCode, io, rooms);

  });

  // ─── Request current state (retry-safe) ───
  socket.on('fc2_request_state', ({ roomCode } = {}) => {
    const state = rooms[roomCode]?.footballClubs;
    if (!state) return;
    socket.emit('fc2_state', publicState(state));
  });

  socket.on('fc2_set_mode', ({ roomCode, mode } = {}) => {
    const state = rooms[roomCode]?.footballClubs;
    if (!state || state.phase !== 'identity' || !['solo', 'teams'].includes(mode)) return;
    state.mode = mode;
    broadcast(roomCode, io, rooms);
    if (isReady(state)) _startClubSelectPhase(roomCode, io, rooms);
  });

  // ─── Set identity ───
  socket.on('fc2_set_identity', ({ roomCode, name, color, avatar, team } = {}) => {
    const state = rooms[roomCode]?.footballClubs;
    if (!state || state.phase !== 'identity') return;
    const me = state.players.find(p => p.socketId === socket.id);
    if (!me) return;

    if (team === 'a' || team === 'b') me.team = team;
    if (typeof avatar === 'string' && avatar.startsWith('/avatars/')) me.avatar = avatar;

    if (name !== undefined) {
      const n = String(name).trim().slice(0, 20);
      if (n) me.name = n;
    }
    if (color !== undefined) {
      const taken = state.players.some(p => p.socketId !== socket.id && p.color?.id === color);
      if (!taken) {
        const found = PLAYER_COLORS.find(c => c.id === color);
        if (found) me.color = found;
      }
    }

    broadcast(roomCode, io, rooms);

    if (isReady(state)) {
      clearTimeout(state.timers.phase);
      _startClubSelectPhase(roomCode, io, rooms);
    }
  });

  // ─── Set category ───
  socket.on('fc2_set_category', ({ roomCode, categoryId } = {}) => {
    const state = rooms[roomCode]?.footballClubs;
    if (!state || state.phase !== 'club-select') return;
    const me = state.players.find(p => p.socketId === socket.id);
    if (!me || me.club) return;
    me.category = categoryId;
    broadcast(roomCode, io, rooms);
  });

  // ─── Set club ───
  socket.on('fc2_set_club', ({ roomCode, clubId } = {}) => {
    const state = rooms[roomCode]?.footballClubs;
    if (!state || state.phase !== 'club-select') return;
    const me = state.players.find(p => p.socketId === socket.id);
    if (!me || me.club || !state.pickers.includes(me.socketId)) return;

    if (state.players.some(p => p.socketId !== socket.id && p.club?.id === clubId)) {
      socket.emit('fc2_error', { message: 'النادي ده اتاخد بالفعل!' });
      return;
    }
    const club = CLUBS.find(c => c.id === clubId);
    if (!club) return;

    me.club = club;
    broadcast(roomCode, io, rooms);

    if (allPicked(state)) {
      clearTimeout(state.timers.phase);
      _startGuessingPhase(roomCode, io, rooms);
    }
  });

  // ─── Submit guess ───
  socket.on('fc2_submit_guess', ({ roomCode, guess, double } = {}) => {
    const state = rooms[roomCode]?.footballClubs;
    if (!state || state.phase !== 'guessing') return;
    const me = state.players.find(p => p.socketId === socket.id);
    if (!me || me.submitted) return;

    const text = String(guess || '').trim().slice(0, 40);
    const found = findPlayer(text);
    if (found && me.used?.includes(found.name)) {
      socket.emit('fc2_error', { message: 'قلت اللاعب ده قبل كده، اختار غيره' });
      return;
    }
    me.guess = text;
    me.doubleOn = !!double && !me.doubleUsed;
    me.submitted = true;
    broadcast(roomCode, io, rooms);

    if (state.players.every(p => p.submitted)) {
      clearTimeout(state.timers.phase);
      _computeResults(roomCode, io, rooms);
    }
  });

  // ─── New round: لما كل الموجودين يضغطوا، من غير أي وقت ───
  socket.on('fc2_rematch', ({ roomCode } = {}) => {
    const state = rooms[roomCode]?.footballClubs;
    if (!state || state.phase !== 'results') return;
    if (!state.players.some(p => p.socketId === socket.id)) return;
    state.rematchVotes.add(socket.id);
    broadcast(roomCode, io, rooms);
    _maybeNextRound(roomCode, io, rooms);
  });

  // ─── خروج لاعب (والباقي يكمل) ───
  socket.on('fc2_leave', ({ roomCode } = {}) => {
    _removePlayer(roomCode, socket.id, io, rooms);
  });

  socket.on('fc2_end_match', ({ roomCode } = {}) => {
    const state = rooms[roomCode]?.footballClubs;
    if (!state || state.phase !== 'results') return;
    if (!state.players.some(p => p.socketId === socket.id)) return;
    state.matchOver = true;
    state.rematchVotes.clear();
    broadcast(roomCode, io, rooms);
  });

  // ─── Stop ───
  socket.on('fc2_stop', ({ roomCode } = {}) => {
    const room = rooms[roomCode];
    if (!room?.footballClubs) return;
    cleanup(room.footballClubs);
    delete room.footballClubs;
    io.to(roomCode).emit('fc2_stopped');
  });

  socket.on('disconnect', () => {
    Object.keys(rooms).forEach(code => _removePlayer(code, socket.id, io, rooms));
  });
}

// ─── phase transitions ───
function _removePlayer(roomCode, socketId, io, rooms) {
  const room = rooms[roomCode];
  const state = room?.footballClubs;
  if (!state || !state.players.some(p => p.socketId === socketId)) return;

  state.players = state.players.filter(p => p.socketId !== socketId);
  state.rematchVotes.delete(socketId);

  if (state.players.length < 2) {
    cleanup(state);
    delete room.footballClubs;
    io.to(roomCode).emit('fc2_stopped');
    return;
  }

  // لو اللي خرج كان عليه الدور، حد تاني ياخد مكانه
  if (state.phase === 'club-select') state.pickers = choosePickers(state, state.pickers);

  broadcast(roomCode, io, rooms);

  // لو اللي خرج كان هو اللي مستنيينه، كمّل على طول
  if (state.phase === 'identity' && isReady(state)) {
    clearTimeout(state.timers.phase);
    _startClubSelectPhase(roomCode, io, rooms);
  } else if (state.phase === 'club-select' && allPicked(state)) {
    clearTimeout(state.timers.phase);
    _startGuessingPhase(roomCode, io, rooms);
  } else if (state.phase === 'guessing' && state.players.every(p => p.submitted)) {
    clearTimeout(state.timers.phase);
    _computeResults(roomCode, io, rooms);
  } else if (state.phase === 'results') {
    _maybeNextRound(roomCode, io, rooms);
  }
}

function _maybeNextRound(roomCode, io, rooms) {
  const state = rooms[roomCode]?.footballClubs;
  if (!state || state.rematchVotes.size < state.players.length) return;

  const newMatch = !!state.matchOver;
  state.players.forEach(p => {
    Object.assign(p, { category: null, club: null, guess: '', submitted: false });
    if (newMatch) Object.assign(p, { score: 0, pickCount: 0, used: [], doubleUsed: false, stats: null });
  });
  state.round = newMatch ? 1 : state.round + 1;
  state.clubs = [];
  state.winnerIndices = [];
  state.rematchVotes.clear();
  if (newMatch) { state.matchOver = false; state.surpriseRound = null; state.teamScores = null; }
  _startRound(roomCode, io, rooms);
}

function _startRound(roomCode, io, rooms) {
  const state = rooms[roomCode]?.footballClubs;
  if (!state) return;
  state.surpriseRound = state.surpriseRound || nextSurprise(0) + 1;
  state.surprise = null;
  if (state.round !== state.surpriseRound) {
    _startClubSelectPhase(roomCode, io, rooms);
    return;
  }
  state.surprise = SURPRISES[Math.floor(Math.random() * SURPRISES.length)];
  state.surpriseRound = nextSurprise(state.round);
  state.phase = 'surprise';
  state.deadline = null;
  broadcast(roomCode, io, rooms);
  state.timers.phase = setTimeout(() => {
    if (state.surprise === 'random') _startGuessingPhase(roomCode, io, rooms);
    else _startClubSelectPhase(roomCode, io, rooms);
  }, 3500);
}

function _startClubSelectPhase(roomCode, io, rooms) {
  const state = rooms[roomCode]?.footballClubs;
  if (!state) return;

  state.phase = 'club-select';
  state.pickers = choosePickers(state);
  state.deadline = Date.now() + PHASE_TIMEOUTS.clubSelect;
  state.durationMs = PHASE_TIMEOUTS.clubSelect;

  broadcast(roomCode, io, rooms);

  state.timers.phase = setTimeout(() => {
    const takenIds = new Set(state.players.filter(p => p.club).map(p => p.club.id));
    state.players.forEach(p => {
      if (!p.club && state.pickers.includes(p.socketId)) {
        const avail = CLUBS.filter(c => !takenIds.has(c.id) && isClubAvailable(c.id));
        const pick = avail.length > 0
          ? avail[Math.floor(Math.random() * avail.length)]
          : CLUBS[0];
        p.club = pick;
        takenIds.add(pick.id);
      }
    });
    _startGuessingPhase(roomCode, io, rooms);
  }, PHASE_TIMEOUTS.clubSelect);
}

function _startGuessingPhase(roomCode, io, rooms) {
  const state = rooms[roomCode]?.footballClubs;
  if (!state) return;

  state.phase = 'guessing';
  state.clubs = state.surprise === 'random'
    ? CLUBS.filter(c => PLAYERS.filter(p => p.clubs.includes(c.id)).length >= 3)
        .sort(() => Math.random() - 0.5).slice(0, 3)
    : state.players.map(p => p.club).filter(Boolean);
  // اللي اختار في الجولة دي دوره يتأخر
  if (state.surprise !== 'random') {
    state.players.forEach(p => { if (p.club) p.pickCount = (p.pickCount || 0) + 1; });
  }

  // لو ٢ لاعبين بس — ضيف نادي ثالث عشوائي
  if (state.clubs.length === 2) {
    const takenIds = new Set(state.clubs.map(c => c.id));
    const available = CLUBS.filter(c => {
      if (takenIds.has(c.id)) return false;
      const playerCount = PLAYERS.filter(p => p.clubs.includes(c.id)).length;
      return playerCount >= 3;
    });
    if (available.length > 0) {
      const random = available[Math.floor(Math.random() * available.length)];
      state.clubs.push(random);
    }
  }

  state.durationMs = state.surprise === 'speed' ? 15000 : PHASE_TIMEOUTS.guessing;
  state.deadline = Date.now() + state.durationMs;

  broadcast(roomCode, io, rooms);

  state.timers.phase = setTimeout(() => {
    state.players.forEach(p => { p.submitted = true; });
    _computeResults(roomCode, io, rooms);
  }, state.durationMs);
}

function _computeResults(roomCode, io, rooms) {
  const state = rooms[roomCode]?.footballClubs;
  if (!state) return;

  const clubIds = state.clubs.map(c => c.id);

  const picks = state.players.map(p => findPlayer(p.guess)?.name);
  const results = state.players.map((p, idx) => {
    const r = checkGuess(p.guess, clubIds);
    const hits = r.matched.length;
    const doubled = !!p.doubleOn;
    // المفاجأة دبل، وكارت الدبل: صح يضاعف، صفر يخسر نقطة
    let roundPoints = hits * (state.surprise === 'double' ? 2 : 1);
    if (doubled) {
      roundPoints = hits ? roundPoints * 2 : -1;
      p.doubleUsed = true;
      p.doubleOn = false;
    }
    if (r.player) p.used = [...(p.used || []), r.player.name];
    p.stats = p.stats || { hat: 0, zero: 0, expert: 0 };
    if (hits === clubIds.length) p.stats.hat++;
    if (!hits) p.stats.zero++;
    else if (picks.filter(n => n === picks[idx]).length === 1) p.stats.expert++;
    const oldScore = p.score;
    p.score += roundPoints;
    if (state.mode === 'teams' && p.team) {
      state.teamScores = state.teamScores || { a: 0, b: 0 };
      state.teamScores[p.team] += roundPoints;
    }

    return {
      playerIdx: idx,
      socketId: p.socketId,
      playerName: p.name,
      color: p.color,
      guess: p.guess,
      found: r.found,
      matchedPlayerName: r.player?.name || null,
      cells: state.clubs.map(c => ({
        clubId: c.id,
        correct: r.matched.includes(c.id),
      })),
      roundPoints,
      doubled,
      oldScore,
      totalScore: p.score,
    };
  });

  state.phase = 'results';
  state.deadline = null;

  let maxScore = -1;
  let winners = [];
  results.forEach((r, i) => {
    if (r.totalScore > maxScore) { maxScore = r.totalScore; winners = [i]; }
    else if (r.totalScore === maxScore) winners.push(i);
  });
  state.winnerIndices = winners;

  io.to(roomCode).emit('fc2_results', { results, winnerIndices: winners });
  broadcast(roomCode, io, rooms);

}

module.exports = setupFootballClubsServer;