// server/footballCluesServer.js
const footballPlayerClues = require('./data/footballPlayerClues');

function setupFootballCluesServer(socket, io, rooms) {
  if (!global.footballCluesRooms) global.footballCluesRooms = {};

  const CLUE_DURATION = 60000;
  const LAST_CLUE_BLOCK = 10000;

  const getGame = (roomCode) => global.footballCluesRooms[roomCode];

  function normalizeAr(str) {
    if (!str) return '';
    let s = str.toString().replace(/[\u064B-\u065F\u0670\u0640]/g, '');
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const code = s.charCodeAt(i);
      if (code === 0x0622 || code === 0x0623 || code === 0x0625 ||
          code === 0x0671 || code === 0x0672 || code === 0x0673) out += '\u0627';
      else if (code === 0x0649) out += '\u064A';
      else if (code === 0x0629) out += '\u0647';
      else if (code === 0x0624) out += '\u0648';
      else if (code === 0x0626 || code === 0x0621) {}
      else if (code >= 0x0600 && code <= 0x06FF) out += s[i];
      else if ((code >= 0x0041 && code <= 0x005A) ||
               (code >= 0x0061 && code <= 0x007A) ||
               (code >= 0x0030 && code <= 0x0039)) out += s[i].toLowerCase();
    }
    return out;
  }
  const compact = (s) => normalizeAr(s).replace(/\s+/g, '');

  const isAdminSocket = (roomCode) => {
    const room = rooms[roomCode];
    const p = room?.players.find(pl => pl.socketId === socket.id);
    return p?.isAdmin === true;
  };

  const clearGameTimers = (game) => {
    if (!game) return;
    if (game.clueTimerTimeout) { clearTimeout(game.clueTimerTimeout); game.clueTimerTimeout = null; }
    if (game.blockTimerTimeout) { clearTimeout(game.blockTimerTimeout); game.blockTimerTimeout = null; }
  };

  const isLastClue = (game) => game.currentClueIndex === game.currentPlayer.clues.length;

  const buildPublicState = (roomCode) => {
    const game = getGame(roomCode);
    if (!game) return null;
    const room = rooms[roomCode];
    const totalPlayers = room ? room.players.length : 0;
    const now = Date.now();
    const timeExpired = game.clueDeadline ? now >= game.clueDeadline : false;
    const revealed = game.showPlayerRevealed;
    const showCardData = game.hintRevealed || revealed;

    return {
      roundId: game.roundId,
      phase: game.phase,
      clues: game.currentPlayer.clues,
      revealedClueCount: game.currentClueIndex,
      totalClues: game.currentPlayer.clues.length,
      nextVotes: game.nextVotes,
      showVotes: game.showVotes,
      totalPlayers,
      answersCount: Object.keys(game.answers || {}).length,
      showPlayerRevealed: game.showPlayerRevealed,
      winnerPlayerId: game.winnerPlayerId,
      correctPlayers: game.correctPlayers,
      currentPlayerName: game.showPlayerRevealed ? game.currentPlayer.name : null,
      currentPlayerImage: game.showPlayerRevealed ? game.currentPlayer.image : null,
      blockedUntil: game.blockedUntil || {},
      blockedTimers: game.blockedTimers || {},
      clueDeadline: game.clueDeadline || null,
      timeExpired,
      hintRevealed: game.hintRevealed || false,
      // ✅ التلميح: لو اللاعب لسه مش مكشوف، متبعتش الاسم ولا الصورة الحقيقية
      hintCard: showCardData ? {
        id: game.currentPlayer.id,
        name: revealed ? game.currentPlayer.name : '؟؟؟',
        image: revealed ? game.currentPlayer.image : null,
        position: game.currentPlayer.position,
        zone: game.currentPlayer.zone,
        club: revealed ? game.currentPlayer.club : '؟؟؟',         // ✅ مخفي لحد الكشف
        clubLogo: revealed ? game.currentPlayer.clubLogo : null,  // ✅ مخفي لحد الكشف
        isRetired: revealed ? game.currentPlayer.isRetired : false,
      } : null,
      allPlayerNames: footballPlayerClues.map(p => ({
        id: p.id, name: p.name, aliases: p.aliases || [],
      })),
    };
  };

  const broadcast = (roomCode) => {
    io.to(roomCode).emit('football_clues_state', buildPublicState(roomCode));
  };

  const startClueTimer = (roomCode) => {
    const game = getGame(roomCode);
    if (!game) return;
    if (game.clueTimerTimeout) { clearTimeout(game.clueTimerTimeout); game.clueTimerTimeout = null; }
    game.clueDeadline = Date.now() + CLUE_DURATION;
    game.clueTimerTimeout = setTimeout(() => {
      const g = getGame(roomCode);
      if (!g) return;
      g.clueTimerTimeout = null;
      io.to(roomCode).emit('football_clues_time_up', { clueIndex: g.currentClueIndex });
      broadcast(roomCode);
    }, CLUE_DURATION + 50);
  };

  socket.on('football_clues_get_state', ({ roomCode }) => {
    const game = getGame(roomCode);
    if (game) socket.emit('football_clues_state', buildPublicState(roomCode));
  });

  socket.on('football_clues_start', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    const old = getGame(roomCode);
    if (old) clearGameTimers(old);

    const idx = Math.floor(Math.random() * footballPlayerClues.length);
    const playerData = footballPlayerClues[idx];

    global.footballCluesRooms[roomCode] = {
      roundId: Date.now(),
      currentPlayer: playerData,
      currentClueIndex: 0,
      nextVotes: [],
      showVotes: [],
      answers: {},
      blockedUntil: {},
      blockedTimers: {},
      showPlayerRevealed: false,
      hintRevealed: false,
      phase: 'waiting',
      correctPlayers: [],
      winnerPlayerId: null,
      clueDeadline: null,
      clueTimerTimeout: null,
      blockTimerTimeout: null,
    };
    broadcast(roomCode);
  });

  socket.on('football_clues_begin', ({ roomCode }) => {
    const game = getGame(roomCode);
    if (!game || game.phase !== 'waiting') return;
    if (!isAdminSocket(roomCode)) return;
    game.currentClueIndex = 1;
    game.phase = 'clues';
    startClueTimer(roomCode);
    broadcast(roomCode);
  });

  socket.on('football_clues_next_vote', ({ roomCode, playerId }) => {
    const game = getGame(roomCode);
    const room = rooms[roomCode];
    if (!game || !room || game.phase !== 'clues' || game.showPlayerRevealed) return;
    if (game.currentClueIndex >= game.currentPlayer.clues.length) return;

    const activeIds = room.players.map(p => p.id);
    game.nextVotes = game.nextVotes.filter(id => activeIds.includes(id));

    if (game.nextVotes.includes(playerId)) return;
    game.nextVotes.push(playerId);

    if (game.nextVotes.length >= room.players.length && room.players.length > 0) {
      game.currentClueIndex++;
      game.nextVotes = [];
      game.blockedTimers = {};

      Object.keys(game.blockedUntil || {}).forEach(pid => {
        if (game.currentClueIndex > game.blockedUntil[pid]) delete game.blockedUntil[pid];
      });

      if (isLastClue(game)) {
        const now = Date.now();
        Object.keys(game.blockedUntil || {}).forEach(pid => {
          if (game.currentClueIndex <= game.blockedUntil[pid]) {
            game.blockedTimers[pid] = now + LAST_CLUE_BLOCK;
          }
          delete game.blockedUntil[pid];
        });
        if (Object.keys(game.blockedTimers).length > 0) {
          if (game.blockTimerTimeout) clearTimeout(game.blockTimerTimeout);
          game.blockTimerTimeout = setTimeout(() => {
            const g = getGame(roomCode);
            if (!g) return;
            g.blockTimerTimeout = null;
            const t = Date.now();
            Object.keys(g.blockedTimers || {}).forEach(pid => {
              if (t >= g.blockedTimers[pid]) delete g.blockedTimers[pid];
            });
            broadcast(roomCode);
          }, LAST_CLUE_BLOCK + 50);
        }
      }

      startClueTimer(roomCode);
    }
    broadcast(roomCode);
  });

  socket.on('football_clues_reveal_hint', ({ roomCode }) => {
    const game = getGame(roomCode);
    if (!game || game.showPlayerRevealed) return;
    if (!isLastClue(game)) return;
    if (game.hintRevealed) return;

    game.hintRevealed = true;
    broadcast(roomCode);
  });

  socket.on('football_clues_submit_answer', ({ roomCode, playerId, answer }) => {
    const game = getGame(roomCode);
    const room = rooms[roomCode];
    if (!game || !room || !answer || !answer.trim()) return;
    if (game.showPlayerRevealed || game.phase !== 'clues') return;

    const now = Date.now();
    if (game.clueDeadline && now >= game.clueDeadline) {
      socket.emit('football_clues_error', { message: 'انتهى الوقت لهذا التلميح' });
      return;
    }

    const clueBlocked =
      game.blockedUntil?.[playerId] !== undefined &&
      game.currentClueIndex <= game.blockedUntil[playerId];
    const timeBlocked =
      game.blockedTimers?.[playerId] && now < game.blockedTimers[playerId];

    if (clueBlocked || timeBlocked) {
      socket.emit('football_clues_error', { message: 'لا يمكنك الإجابة الآن' });
      return;
    }

    const names = [game.currentPlayer.name, ...(game.currentPlayer.aliases || [])];
    const isCorrect = names.some(n => compact(n) === compact(answer));

    if (isCorrect) {
      clearGameTimers(game);
      game.showPlayerRevealed = true;
      game.phase = 'results';
      game.winnerPlayerId = playerId;
      game.correctPlayers = [playerId];
      game.nextVotes = [];
      game.showVotes = [];
      game.clueDeadline = null;

      const player = room.players.find(p => p.id === playerId);
      if (player) {
        player.score += 10;
        io.to(roomCode).emit('update_players', room.players);
      }
      io.to(roomCode).emit('football_clues_toast', {
        type: 'correct',
        playerId,
        playerName: player?.name || '',
      });
    } else {
      const last = isLastClue(game);
      if (last) {
        game.blockedTimers[playerId] = Date.now() + LAST_CLUE_BLOCK;
        if (game.blockTimerTimeout) clearTimeout(game.blockTimerTimeout);
        game.blockTimerTimeout = setTimeout(() => {
          const g = getGame(roomCode);
          if (!g) return;
          g.blockTimerTimeout = null;
          const t = Date.now();
          Object.keys(g.blockedTimers || {}).forEach(pid => {
            if (t >= g.blockedTimers[pid]) delete g.blockedTimers[pid];
          });
          broadcast(roomCode);
        }, LAST_CLUE_BLOCK + 50);
      } else {
        game.blockedUntil[playerId] = game.currentClueIndex + 1;
      }
      game.answers[playerId] = answer.trim();

      const player = room.players.find(p => p.id === playerId);
      io.to(roomCode).emit('football_clues_toast', {
        type: 'wrong',
        playerId,
        playerName: player?.name || '',
        blockMs: last ? LAST_CLUE_BLOCK : null,
      });
    }

    broadcast(roomCode);
  });

  socket.on('football_clues_show_vote', ({ roomCode, playerId }) => {
    const game = getGame(roomCode);
    const room = rooms[roomCode];
    if (!game || !room || game.showPlayerRevealed) return;
    if (game.currentClueIndex < game.currentPlayer.clues.length) return;

    const activeIds = room.players.map(p => p.id);
    game.showVotes = game.showVotes.filter(id => activeIds.includes(id));

    if (game.showVotes.includes(playerId)) return;
    game.showVotes.push(playerId);

    if (game.showVotes.length >= room.players.length && room.players.length > 0) {
      clearGameTimers(game);
      game.showPlayerRevealed = true;
      game.phase = 'results';
      game.nextVotes = [];
      game.clueDeadline = null;
    }
    broadcast(roomCode);
  });

  socket.on('football_clues_back_to_lobby', ({ roomCode }) => {
    if (!isAdminSocket(roomCode)) return;
    const old = getGame(roomCode);
    if (old) clearGameTimers(old);
    delete global.footballCluesRooms[roomCode];
    io.to(roomCode).emit('football_clues_back_to_lobby');
  });
}

module.exports = setupFootballCluesServer;