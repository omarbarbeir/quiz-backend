// reverseAudioServer.js
module.exports = (socket, io, rooms) => {
  /* ═══════════════ ألوان الفرق (من غير بمبي أو بنفسجي) ═══════════════ */
  const TEAM_PALETTE = [
    { id: 'cyan',    name: 'سيان',     color: '#22d3ee' },
    { id: 'amber',   name: 'ذهبي',     color: '#f59e0b' },
    { id: 'emerald', name: 'أخضر',     color: '#10b981' },
    { id: 'red',     name: 'أحمر',     color: '#ef4444' },
    { id: 'blue',    name: 'أزرق',     color: '#3b82f6' },
    { id: 'orange',  name: 'برتقالي',  color: '#f97316' },
    { id: 'lime',    name: 'ليموني',   color: '#a3e635' },
    { id: 'sand',    name: 'رملي',     color: '#d6c7a1' },
  ];
  const colorById = (id) => (TEAM_PALETTE.find((c) => c.id === id) || TEAM_PALETTE[0]).color;

  const CATEGORIES = ['لاعب كورة', 'أكلة', 'ممثل', 'فيلم', 'مكان', 'شيء', 'مغني', 'مسلسل'];

  /* ═══════════════ تطبيع الكتابة العربي (عدّل هنا) ═══════════════
     الهدف: التخمين الصح ما يتحسبش غلط بسبب همزة أو تشكيل أو مسافة. */
  const STRIP_AL = true; // "الاهلي" = "اهلي"  (بيشيل "ال" من أول أي كلمة أطول من 3 حروف)

  const normalize = (input) => {
    let s = String(input ?? '').normalize('NFKC').toLowerCase();
    s = s
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '') // التشكيل
      .replace(/\u0640/g, '')                             // التطويل: كـــورة
      .replace(/[أإآٱ]/g, 'ا')                             // الهمزات على الألف
      .replace(/ى/g, 'ي').replace(/ئ/g, 'ي')              // ى ئ ← ي
      .replace(/ؤ/g, 'و').replace(/ء/g, '')               // ؤ ← و، والهمزة لوحدها تتشال
      .replace(/ة/g, 'ه')                                  // ة ← ه
      .replace(/ک/g, 'ك').replace(/ی/g, 'ي')              // حروف فارسية من بعض الكيبوردات
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))  // أرقام عربية ← إنجليزي
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/['’`]/g, '')                               // apostrophe بيتشال
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')                   // أي علامة ترقيم ← مسافة
      .replace(/\s+/g, ' ')
      .trim();
    if (STRIP_AL) {
      // أول كلمة بس: "الاهلي" ← "اهلي". الكلمات اللي بعدها بتفضل زي ما هي عشان "عبد الرحمن" = "عبدالرحمن"
      const [first, ...rest] = s.split(' ');
      const stripped = first.length > 3 && first !== 'الله' && first.startsWith('ال') ? first.slice(2) : first;
      s = [stripped, ...rest].join(' ');
    }
    return s;
  };

  // المقارنة بتتجاهل المسافات كمان: "ابو تريكة" = "ابوتريكة" و"عبد الله" = "عبدالله"
  const answerKey = (s) => normalize(s).replace(/\s+/g, '');
  const isSameAnswer = (guess, target) => {
    const a = answerKey(guess);
    const b = answerKey(target);
    return a.length > 0 && a === b;
  };

  /* ═══════════════ State helpers ═══════════════ */
  const getState = (roomCode) => rooms[roomCode]?.reverseAudio || null;
  const setState = (roomCode, state) => { if (rooms[roomCode]) rooms[roomCode].reverseAudio = state; };
  const clearState = (roomCode, reason) => {
    if (rooms[roomCode]?.reverseAudio) {
      console.log(`🗑️ [clearState] ${reason}`, { roomCode, phase: rooms[roomCode].reverseAudio.phase });
      delete rooms[roomCode].reverseAudio;
    }
  };

  const publicView = (state) => {
    if (state.phase === 'result' || state.phase === 'game_over') return state;
    return {
      ...state,
      guesses: undefined,
      submittedBy: Object.keys(state.guesses || {}),
    };
  };

  const broadcastState = (roomCode) => {
    const state = getState(roomCode);
    if (!state) return;
    io.to(roomCode).emit('reverse_audio_state', publicView(state));
  };

  const sendStateTo = (socket, roomCode) => {
    const state = getState(roomCode);
    if (!state) return;
    socket.emit('reverse_audio_state', publicView(state));
  };

  const pickFromList = (list, excludeId) => {
    if (!list || list.length === 0) return null;
    const pool = excludeId ? list.filter((p) => p.id !== excludeId) : list;
    const final = pool.length > 0 ? pool : list;
    return final[Math.floor(Math.random() * final.length)];
  };

  const pickCategories = () => [...CATEGORIES].sort(() => 0.5 - Math.random()).slice(0, 3);

  /* ═══════════════ Rounds ═══════════════ */
  const startSoloRound = (roomCode, room, lastSpeakerId) => {
    const speaker = pickFromList(room.players, lastSpeakerId);
    if (!speaker) return false;
    const prev = getState(roomCode) || {};

    setState(roomCode, {
      ...prev,
      mode: 'solo',
      phase: 'recording',
      speakerId: speaker.id,
      speakerName: speaker.name,
      speakingTeamId: null,
      guessingTeamId: null,
      originalWord: null,
      reversedAudio: null,
      guesses: {},
      results: null,
      roundNumber: (prev.roundNumber || 0) + 1,
      speakerIsRecording: false,
      categoryOptions: pickCategories(),
      chosenCategory: null,
    });
    broadcastState(roomCode);
    return true;
  };

  const startTeamRound = (roomCode, room, speakingTeamId) => {
    const state = getState(roomCode);
    if (!state || !state.teams) return false;
    const speakingTeam = state.teams[speakingTeamId];
    const guessingTeamId = speakingTeamId === 'A' ? 'B' : 'A';
    const guessingTeam = state.teams[guessingTeamId];
    if (!speakingTeam || !guessingTeam || speakingTeam.players.length === 0) return false;

    const speaker = pickFromList(speakingTeam.players, speakingTeam.lastSpeakerId);
    if (!speaker) return false;

    state.teams[speakingTeamId].lastSpeakerId = speaker.id;
    state.mode = 'team';
    state.phase = 'recording';
    state.speakerId = speaker.id;
    state.speakerName = speaker.name;
    state.speakingTeamId = speakingTeamId;
    state.guessingTeamId = guessingTeamId;
    state.originalWord = null;
    state.reversedAudio = null;
    state.guesses = {};
    state.results = null;
    state.roundNumber = (state.roundNumber || 0) + 1;
    state.speakerIsRecording = false;
    state.categoryOptions = pickCategories();
    state.chosenCategory = null;
    broadcastState(roomCode);
    return true;
  };

  const reveal = (roomCode) => {
    const state = getState(roomCode);
    const room = rooms[roomCode];
    if (!state || !room || state.phase !== 'guessing') return;

    const results = [];
    const guesserPlayers = state.mode === 'team'
      ? state.teams[state.guessingTeamId].players
      : room.players.filter((p) => p.id !== state.speakerId);

    if (!state.streaks) state.streaks = {};
    if (!state.guessHistory) state.guessHistory = [];

    state.guessHistory.unshift({
      word: state.originalWord,
      speaker: state.speakerName,
      round: state.roundNumber,
    });
    if (state.guessHistory.length > 10) state.guessHistory.pop();

    for (const [pid, guess] of Object.entries(state.guesses)) {
      const player = room.players.find((p) => p.id === pid);
      const correct = isSameAnswer(guess, state.originalWord);

      if (correct) {
        if (state.mode === 'team') state.teams[state.guessingTeamId].score += 1;
        else if (player) player.score = (player.score || 0) + 1;
        state.streaks[pid] = (state.streaks[pid] || 0) + 1;
      } else {
        state.streaks[pid] = 0;
      }

      results.push({
        playerId: pid, playerName: player?.name || 'مجهول',
        guess, correct, submitted: true,
        streak: state.streaks[pid],
      });
    }

    guesserPlayers.forEach((p) => {
      if (state.guesses[p.id] === undefined) {
        if (state.streaks[p.id] !== undefined) state.streaks[p.id] = 0;
        results.push({
          playerId: p.id, playerName: p.name,
          guess: null, correct: false, submitted: false,
          streak: 0,
        });
      }
    });

    state.phase = 'result';
    state.results = {
      originalWord: state.originalWord,
      speakerId: state.speakerId,
      speakerName: state.speakerName,
      guesses: results,
      correctCount: results.filter((r) => r.correct).length,
      totalGuessers: guesserPlayers.length,
      mode: state.mode,
      speakingTeamId: state.speakingTeamId,
      guessingTeamId: state.guessingTeamId,
      teams: state.mode === 'team' ? {
        A: { name: state.teams.A.name, color: state.teams.A.color, score: state.teams.A.score },
        B: { name: state.teams.B.name, color: state.teams.B.color, score: state.teams.B.score },
      } : null,
    };

    io.to(roomCode).emit('reverse_audio_state', state);
    io.to(roomCode).emit('update_players', room.players);
  };

  /* ═══════════════ Socket events ═══════════════ */
  socket.on('reverse_audio_init', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    const existing = getState(roomCode);
    if (existing) {
      if (!existing.streaks) existing.streaks = {};
      if (!existing.guessHistory) existing.guessHistory = [];
      sendStateTo(socket, roomCode);
      return;
    }
    setState(roomCode, {
      mode: null, phase: 'mode_select', roundNumber: 0, guesses: {},
      playerCount: room.players.length,
      streaks: {}, guessHistory: [],
    });
    broadcastState(roomCode);
  });

  socket.on('reverse_audio_soft_exit', ({ roomCode }) => { clearState(roomCode, 'soft_exit'); });

  socket.on('reverse_audio_start', ({ roomCode, mode }) => {
    const room = rooms[roomCode];
    if (!room) return;

    if (mode === 'team') {
      if (room.players.length < 4) return socket.emit('reverse_audio_error', { message: 'طور الفرق محتاج 4 لاعبين على الأقل' });
      const shuffled = [...room.players].sort(() => Math.random() - 0.5);
      const half = Math.ceil(shuffled.length / 2);
      setState(roomCode, {
        mode: 'team', phase: 'team_setup',
        teams: {
          A: { name: 'الفريق الأول', color: colorById('cyan'), players: shuffled.slice(0, half).map((p) => ({ id: p.id, name: p.name, isAdmin: !!p.isAdmin })), score: 0, lastSpeakerId: null },
          B: { name: 'الفريق التاني', color: colorById('amber'), players: shuffled.slice(half).map((p) => ({ id: p.id, name: p.name, isAdmin: !!p.isAdmin })), score: 0, lastSpeakerId: null },
        },
        palette: TEAM_PALETTE, roundNumber: 0, guesses: {}, streaks: {}, guessHistory: [],
      });
      broadcastState(roomCode);
      return;
    }

    if (room.players.length < 2) return socket.emit('reverse_audio_error', { message: 'محتاج لاعبين اتنين على الأقل' });
    setState(roomCode, { mode: 'solo', roundNumber: 0, guesses: {}, streaks: {}, guessHistory: [] });
    startSoloRound(roomCode, room, null);
  });

  socket.on('reverse_audio_select_category', ({ roomCode, category }) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'recording') return;
    state.chosenCategory = category;
    broadcastState(roomCode);
  });

  socket.on('reverse_audio_update_team', ({ roomCode, teamId, name, color, playerId }) => {
    const state = getState(roomCode);
    const room = rooms[roomCode];
    if (!state || state.phase !== 'team_setup' || !state.teams || !state.teams[teamId]) return;
    const player = room?.players.find((p) => p.id === playerId);
    if (!player?.isAdmin && !state.teams[teamId].players.find((p) => p.id === playerId)) return;
    if (name !== undefined && name.trim()) state.teams[teamId].name = name.trim().slice(0, 20);
    if (color !== undefined && TEAM_PALETTE.find((c) => c.color === color)) state.teams[teamId].color = color;
    broadcastState(roomCode);
  });

  socket.on('reverse_audio_confirm_teams', ({ roomCode, playerId }) => {
    const state = getState(roomCode);
    const room = rooms[roomCode];
    if (!state || state.phase !== 'team_setup' || !room) return;
    if (!room.players.find((p) => p.id === playerId)?.isAdmin) return;
    startTeamRound(roomCode, room, 'A');
  });

  socket.on('reverse_audio_submit_recording', ({ roomCode, playerId, originalWord, reversedAudio }) => {
    const room = rooms[roomCode];
    const state = getState(roomCode);
    if (!room) return socket.emit('reverse_audio_error', { message: 'الغرفة مش موجودة' });
    if (!reversedAudio || !originalWord?.trim()) return socket.emit('reverse_audio_error', { message: 'بيانات ناقصة' });
    if (!state) return;

    state.speakerIsRecording = false;
    if (playerId !== state.speakerId) return socket.emit('reverse_audio_error', { message: 'أنت مش المتحدث' });

    state.originalWord = originalWord.trim();
    state.reversedAudio = reversedAudio;
    state.phase = 'guessing';
    broadcastState(roomCode);
  });

  socket.on('reverse_audio_submit_guess', ({ roomCode, playerId, guess }) => {
    const state = getState(roomCode);
    const room = rooms[roomCode];
    if (!state) return socket.emit('reverse_audio_error', { message: 'اللعبة اتلغت' });
    if (!room) return socket.emit('reverse_audio_error', { message: 'الغرفة مش موجودة' });
    if (state.phase !== 'guessing') return socket.emit('reverse_audio_error', { message: 'اللعبة في مرحلة تانية' });
    if (playerId === state.speakerId) return;
    if (!guess?.trim()) return socket.emit('reverse_audio_error', { message: 'اكتب تخمينك الأول' });
    if (state.guesses[playerId] !== undefined) return socket.emit('reverse_audio_error', { message: 'خمنت خلاص' });

    if (state.mode === 'team') {
      const guessingTeam = state.teams[state.guessingTeamId];
      if (!guessingTeam.players.find((p) => p.id === playerId)) return socket.emit('reverse_audio_error', { message: 'مش دور فريقك' });
    }

    state.guesses[playerId] = guess.trim();
    broadcastState(roomCode);

    const guesserPlayers = state.mode === 'team'
      ? state.teams[state.guessingTeamId].players
      : room.players.filter((p) => p.id !== state.speakerId);

    if (guesserPlayers.length > 0 && guesserPlayers.every((p) => state.guesses[p.id] !== undefined)) {
      reveal(roomCode);
    }
  });

  socket.on('reverse_audio_speaker_recording_state', ({ roomCode, isRecording }) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'recording') return;
    state.speakerIsRecording = !!isRecording;
    broadcastState(roomCode);
  });

  socket.on('reverse_audio_reveal', ({ roomCode }) => reveal(roomCode));

  socket.on('reverse_audio_next_round', ({ roomCode }) => {
    const state = getState(roomCode);
    const room = rooms[roomCode];
    if (!state || !room) return;
    if (state.mode === 'team') startTeamRound(roomCode, room, state.speakingTeamId === 'A' ? 'B' : 'A');
    else startSoloRound(roomCode, room, state.speakerId);
  });

  socket.on('reverse_audio_end', ({ roomCode }) => {
    const state = getState(roomCode);
    const room = rooms[roomCode];
    if (!state || !room) return;

    // حساب الـ MVP (mvpColor فاضي في الفردي، والواجهة بتستخدم لونها الأساسي)
    let mvpName = 'لا أحد';
    let mvpScore = 0;
    let mvpColor = null;
    let maxStreak = 0;
    let streakPlayer = '';

    if (state.mode === 'team' && state.teams) {
      const a = state.teams.A; const b = state.teams.B;
      const winner = a.score >= b.score ? a : b;
      mvpName = winner.name;
      mvpScore = winner.score;
      mvpColor = winner.color;
    } else {
      const sorted = [...room.players].sort((a, b) => b.score - a.score);
      if (sorted.length > 0) {
        mvpName = sorted[0].name;
        mvpScore = sorted[0].score;
      }
    }

    for (const [pid, streak] of Object.entries(state.streaks || {})) {
      if (streak > maxStreak) { maxStreak = streak; streakPlayer = room.players.find((p) => p.id === pid)?.name || ''; }
    }

    state.phase = 'game_over';
    state.gameOverStats = {
      mvpName, mvpScore, mvpColor,
      maxStreak, streakPlayer,
      allPlayers: state.mode === 'solo' ? [...room.players].sort((a, b) => b.score - a.score) : null,
    };

    broadcastState(roomCode);
  });
};