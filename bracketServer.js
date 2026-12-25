// bracketServer.js
// 🏆 دور الـ 16 – منطق السيرفر
// signature: (socket, io, rooms)
//
// التعديلات الجديدة:
//  1) التصويت قابل للتغيير (voterChoices بيحفظ اختيار كل لاعب، والعدّ بيتعاد من الصفر)
//  2) اختيارات اللاعبين خاصة: مش بتتبعت للكل، كل لاعب بياخد اختياراته هو بس (bracket_my_votes)
//  3) حسم التعادل: bracket_break_tie (أدمن بس) — قرعة أو اختيار فريق
//  4) bracket_next_round: لو لسه فيه تعادل بيعمل قرعة بدل ما يفضّل الفريق الأول دايمًا

const MAX_ROUNDS = 4; // 16 → 8 → 4 → 2

function makeEmptyBracket() {
  return {
    rounds: Array.from({ length: MAX_ROUNDS }, () => ({ matches: [] })),
    currentRoundIndex: 0,
    winner: null,
  };
}

function makeMatch(team1, team2) {
  return {
    team1,
    team2,
    votes: {},          // { [اسم الفريق]: عدد الأصوات }
    voters: [],         // ids اللي صوّتوا
    voterChoices: {},   // { [playerId]: اسم الفريق }  ← خاص بالسيرفر، مش بيتبعت للكل
    winner: null,
    tieMethod: null,    // 'random' | 'admin' لو اتحسم بعد تعادل
  };
}

// إعادة العدّ من اختيارات اللاعبين (عشان تغيير الصوت مايتعدش مرتين)
function recount(match) {
  match.votes = { [match.team1]: 0, [match.team2]: 0 };
  Object.values(match.voterChoices || {}).forEach((c) => {
    if (c === match.team1 || c === match.team2) match.votes[c] += 1;
  });
  match.voters = Object.keys(match.voterChoices || {});
}

// النسخة اللي بتتبعت للكل: من غير اختيارات اللاعبين الفردية
function publicBracket(bracket) {
  return {
    ...bracket,
    rounds: bracket.rounds.map((r) => ({
      ...r,
      matches: r.matches.map(({ voterChoices, ...m }) => m),
    })),
  };
}

// اختيارات لاعب معيّن: { "roundIndex-matchIndex": teamName }
function votesOfPlayer(bracket, playerId) {
  const out = {};
  if (!playerId) return out;
  bracket.rounds.forEach((r, ri) => {
    r.matches.forEach((m, mi) => {
      const c = m.voterChoices?.[playerId];
      if (c) out[`${ri}-${mi}`] = c;
    });
  });
  return out;
}

module.exports = function setupBracketServer(socket, io, rooms) {

  const emitState = (roomCode, bracket) => {
    io.to(roomCode).emit('bracket_state', publicBracket(bracket));
  };

  const isAdminOf = (room) => {
    const player = room?.players?.find((p) => p.socketId === socket.id);
    return !!player?.isAdmin;
  };

  // ---------- INIT ----------
  socket.on('bracket_init', ({ roomCode, playerId }) => {
    if (!roomCode) return;
    const room = rooms[roomCode];
    if (!room) return;

    if (!room.bracket) room.bracket = makeEmptyBracket();

    socket.emit('bracket_state', publicBracket(room.bracket));
    // اختيارات اللاعب نفسه (عشان تفضل ظاهرة بعد الريفريش)
    socket.emit('bracket_my_votes', votesOfPlayer(room.bracket, playerId));
  });

  // ---------- RANDOMIZE (admin only) ----------
  socket.on('bracket_randomize', ({ roomCode, names }) => {
    if (!roomCode) return;
    const room = rooms[roomCode];
    if (!room) return;
    if (!isAdminOf(room)) return;
    if (!Array.isArray(names) || names.length === 0) return;

    const shuffled = [...names].sort(() => Math.random() - 0.5);
    const matches = [];
    for (let i = 0; i < 8; i++) {
      matches.push(
        makeMatch(
          shuffled[i * 2] || `فريق ${i * 2 + 1}`,
          shuffled[i * 2 + 1] || `فريق ${i * 2 + 2}`
        )
      );
    }
    room.bracket = makeEmptyBracket();
    room.bracket.rounds[0].matches = matches;
    emitState(roomCode, room.bracket);
  });

  // ---------- VOTE (الكل) — يدعم تغيير الصوت ----------
  socket.on('bracket_vote', ({ roomCode, roundIndex, matchIndex, choice, playerId }) => {
    if (!roomCode || !playerId) return;
    const room = rooms[roomCode];
    if (!room?.bracket) return;

    const bracket = room.bracket;
    if (roundIndex !== bracket.currentRoundIndex) return;   // التصويت للدور الحالي بس
    const match = bracket.rounds[roundIndex]?.matches?.[matchIndex];
    if (!match) return;
    if (match.winner) return;                               // الماتش اتقفل
    if (choice !== match.team1 && choice !== match.team2) return;

    if (!match.voterChoices) match.voterChoices = {};
    match.voterChoices[playerId] = choice;                  // يستبدل صوته القديم لو غيّر رأيه
    recount(match);

    emitState(roomCode, bracket);
  });

  // ---------- BREAK TIE (admin only) ----------
  // choice = اسم فريق  أو  'random' للقرعة
  socket.on('bracket_break_tie', ({ roomCode, roundIndex, matchIndex, choice }) => {
    if (!roomCode) return;
    const room = rooms[roomCode];
    if (!room?.bracket) return;
    if (!isAdminOf(room)) return;

    const bracket = room.bracket;
    if (roundIndex !== bracket.currentRoundIndex) return;
    const match = bracket.rounds[roundIndex]?.matches?.[matchIndex];
    if (!match || match.winner) return;

    // لازم يكون تعادل فعلًا
    const a = match.votes?.[match.team1] || 0;
    const b = match.votes?.[match.team2] || 0;
    if (a !== b) return;

    if (choice === 'random') {
      match.winner = Math.random() < 0.5 ? match.team1 : match.team2;
      match.tieMethod = 'random';
    } else if (choice === match.team1 || choice === match.team2) {
      match.winner = choice;
      match.tieMethod = 'admin';
    } else {
      return;
    }

    emitState(roomCode, bracket);
  });

  // ---------- NEXT ROUND (admin only) ----------
  socket.on('bracket_next_round', ({ roomCode }) => {
    if (!roomCode) return;
    const room = rooms[roomCode];
    if (!room?.bracket) return;
    if (!isAdminOf(room)) return;

    const bracket = room.bracket;
    const currentRound = bracket.rounds[bracket.currentRoundIndex];
    if (!currentRound) return;

    // احسم الفائزين
    currentRound.matches.forEach((match) => {
      if (match.winner) return;
      const t1 = match.votes?.[match.team1] || 0;
      const t2 = match.votes?.[match.team2] || 0;
      if (t1 === t2) {
        // تعادل لسه ما اتحسمش (الواجهة المفروض تمنعه) → قرعة عادلة بدل ما نفضّل الفريق الأول
        match.winner = Math.random() < 0.5 ? match.team1 : match.team2;
        match.tieMethod = 'random';
      } else {
        match.winner = t1 > t2 ? match.team1 : match.team2;
      }
    });

    const winners = currentRound.matches.map((m) => m.winner);
    const nextRoundIndex = bracket.currentRoundIndex + 1;

    if (nextRoundIndex >= MAX_ROUNDS) {
      // خلصت — الفائز النهائي
      if (winners.length === 1) bracket.winner = winners[0];
      bracket.currentRoundIndex = MAX_ROUNDS;
    } else {
      const nextRound = bracket.rounds[nextRoundIndex];
      nextRound.matches = [];
      for (let i = 0; i < winners.length; i += 2) {
        nextRound.matches.push(makeMatch(winners[i], winners[i + 1]));
      }
      bracket.currentRoundIndex = nextRoundIndex;
    }
    emitState(roomCode, bracket);
  });

  // ---------- RESET (admin only) ----------
  socket.on('bracket_reset', ({ roomCode }) => {
    if (!roomCode) return;
    const room = rooms[roomCode];
    if (!room) return;
    if (!isAdminOf(room)) return;
    room.bracket = makeEmptyBracket();
    emitState(roomCode, room.bracket);
  });

  // ---------- CLEANUP ----------
  socket.on('bracket_cleanup', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room?.bracket) return;
    if (!isAdminOf(room)) return;   // ✅
    room.bracket = null;
  });

  // ---------- CLOSE GAME (الأدمن فقط) ----------
  socket.on('close_game', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room?.bracket) return;
    // ✅ فقط الأدمن يقفل اللعبة
    if (room.admin !== socket.id) return;
    room.bracket = null;
  });

  // ---------- PLAYER LEAVE (لاعب عادي) ----------
  socket.on('player_leave_game', () => {
    // التصويت بيتحفظ بـ playerId في كل مباراة (voterChoices)،
    // فخروج لاعب مابيفقدش أي حاجة، والباقيين بيكملوا عادي.
  });
};