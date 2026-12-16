// spyServer.js
// ═══════════════════════════════════════════════════════════════
//  لعبة الجاسوس — الأدمن بقى لاعب عادي (عنده id حقيقي + بيتحسب)
//  - الجاسوس بياخد كلمة شبه الكلمة الأصلية (من نفس المجموعة)
//  - اللاعب اللي بيفصل/بيخرج بيتعمل له skip (مش بيتحسب في التصويت)
// ═══════════════════════════════════════════════════════════════

const spyWordsData = require('./data/spyWords');

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ✅ بنختار مجموعة الأول، وبعدين كلمتين مختلفتين منها:
//    الكلمة الأصلية للكل + كلمة شبهها للجاسوس.
//    ومفيش مجموعة بتتكرر غير لما كل المجموعات تخلص في نفس الغرفة.
function pickWordPair(room) {
  const validIndexes = spyWordsData.groups
    .map((g, i) => (g.length >= 2 ? i : -1))
    .filter(i => i !== -1);

  room.spyUsedGroups = room.spyUsedGroups || [];

  let available = validIndexes.filter(i => !room.spyUsedGroups.includes(i));
  if (available.length === 0) {
    room.spyUsedGroups = [];
    available = validIndexes;
  }

  const groupIndex = pick(available);
  room.spyUsedGroups.push(groupIndex);

  const group = spyWordsData.groups[groupIndex];
  const word  = pick(group);
  const decoy = pick(group.filter(w => w !== word));

  return { word, decoy };
}

// ══════════════════════════════════════════════════════════
//  Round state helpers
//  room.spyPhase: 'idle' | 'playing' | 'voting' | 'done'
//  room.spyParticipants: ids اللاعبين اللي كانوا في الجولة وقت البداية
// ══════════════════════════════════════════════════════════
function resetSpyRound(room) {
  room.spyId           = null;
  room.spyWord         = null;
  room.spyName         = null;
  room.spyVotes        = {};
  room.spyParticipants = [];
  room.spyPhase        = 'idle';
}

// ✅ اللاعبين اللي في الجولة ولسه موجودين في الغرفة.
//    اللي فصل أو خرج بيتشال من room.players، فبيختفي من هنا تلقائيًا (skip).
function getSpyVoters(room) {
  const participants = room.spyParticipants || [];
  return room.players.filter(p => participants.includes(p.id));
}

function getVoteProgress(room) {
  const voters = getSpyVoters(room);
  const votes  = room.spyVotes || {};
  // بنحسب بس أصوات الموجودين (صوت اللي فصل مش بيتحسب)
  const voted  = voters.filter(p => votes[p.id] !== undefined).length;
  return {
    voted,
    total: voters.length,
    allVoted: voters.length > 0 && voted >= voters.length,
  };
}

function cancelRound(io, room, roomCode, reason) {
  console.log(`🕵️ SPY ROUND CANCELLED | room: ${roomCode} | ${reason}`);
  resetSpyRound(room);
  io.to(roomCode).emit('spy_round_cancelled', { reason });
}

// ✅ بتتنادى من السيرفر الرئيسي بعد ما لاعب يتشال من الغرفة (disconnect أو leave_room)
//    - لو الجاسوس نفسه خرج، أو الباقيين أقل من 2 → الجولة بتتلغي
//    - لو التصويت مفتوح → بنبعت progress جديد عشان الزرار يتفعّل لو الباقيين صوّتوا
function refreshSpyRound(io, rooms, roomCode) {
  const room = rooms[roomCode];
  if (!room || !room.spyId) return;
  if (room.spyPhase !== 'playing' && room.spyPhase !== 'voting') return;

  const voters     = getSpyVoters(room);
  const spyPresent = voters.some(p => p.id === room.spyId);

  if (!spyPresent) {
    const name = room.spyName ? ` (${room.spyName})` : '';
    cancelRound(io, room, roomCode, `الجاسوس${name} خرج من اللعبة — الجولة اتلغت`);
    return;
  }

  if (voters.length < 2) {
    cancelRound(io, room, roomCode, 'عدد اللاعبين مش كفاية — الجولة اتلغت');
    return;
  }

  if (room.spyPhase === 'voting') {
    io.to(roomCode).emit('spy_vote_progress', getVoteProgress(room));
  }
}

function setupSpyServer(socket, io, rooms) {

  // ══════════════════════════════════════════════════════════
  //  spy_start — السيرفر يختار الكلمة والجاسوس من كل اللاعبين
  // ══════════════════════════════════════════════════════════
  socket.on('spy_start', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;

    const player = room.players.find(p => p.socketId === socket.id);
    if (!player?.isAdmin) return;

    // ✅ كل اللاعبين الموجودين دلوقتي بما فيهم الأدمن
    const allPlayers = room.players;
    if (allPlayers.length === 0) return;

    const { word: randomWord, decoy: decoyWord } = pickWordPair(room);
    const spyPlayer = pick(allPlayers);

    room.spyVotes        = {};
    room.spyId           = spyPlayer.id;
    room.spyName         = spyPlayer.name;
    room.spyWord         = randomWord;
    room.spyParticipants = allPlayers.map(p => p.id);
    room.spyPhase        = 'playing';

    console.log(`🕵️ SPY START | room: ${roomCode} | word: "${randomWord}" | decoy: "${decoyWord}" | spy: ${spyPlayer.id}`);

    // ✅ توزيع الكلمات على الكل (بما فيهم الأدمن)
    allPlayers.forEach(p => {
      const isSpy = p.id === spyPlayer.id;
      io.to(p.socketId).emit('player_photo_question', {
        playerId: p.id,
        question: {
          id:       'spy',
          category: 'spy',
          text:     isSpy ? decoyWord : randomWord,
          answer:   '',
          // ⚠️ مش بنقول للجاسوس إنه جاسوس — لازم يكتشف لوحده من الأسئلة
          isSpy:    false,
        },
      });
    });

    io.to(roomCode).emit('update_players', room.players);
  });

  // ══════════════════════════════════════════════════════════
  //  start_spy_voting — أي لاعب يقدر يفتحه (بس لو فيه جولة شغالة)
  // ══════════════════════════════════════════════════════════
  socket.on('start_spy_voting', (roomCode) => {
    const room = rooms[roomCode];
    if (!room || !room.spyId) return;
    if (room.spyPhase !== 'playing' && room.spyPhase !== 'voting') return;

    room.spyPhase = 'voting';
    io.to(roomCode).emit('open_spy_voting');
  });

  // ══════════════════════════════════════════════════════════
  //  submit_spy_vote — مع broadcast لعدد الأصوات لحظيًا
  // ══════════════════════════════════════════════════════════
  socket.on('submit_spy_vote', ({ roomCode, votedForId }) => {
    const room = rooms[roomCode];
    if (!room || !room.spyId) return;
    if (room.spyPhase !== 'playing' && room.spyPhase !== 'voting') return;

    // ✅ الـ voter بنحدده من السيرفر (socket.id) مش من اللي العميل بيبعته
    const voter = room.players.find(p => p.socketId === socket.id);
    if (!voter) return;

    // ✅ لازم المصوّت عليه يكون لاعب موجود في الغرفة
    if (!room.players.some(p => p.id === votedForId)) return;

    room.spyVotes = room.spyVotes || {};
    room.spyVotes[voter.id] = votedForId;

    io.to(roomCode).emit('spy_vote_progress', getVoteProgress(room));
  });

  // ══════════════════════════════════════════════════════════
  //  end_spy_voting — مايتنفذش غير لما كل الموجودين يصوّتوا
  // ══════════════════════════════════════════════════════════
  socket.on('end_spy_voting', (roomCode) => {
    const room = rooms[roomCode];
    if (!room || !room.spyId) return;
    if (room.spyPhase !== 'playing' && room.spyPhase !== 'voting') return; // يمنع الضغط المزدوج (نقاط مرتين)

    const player = room.players.find(p => p.socketId === socket.id);
    if (!player?.isAdmin) return;

    // حماية إضافية من السيرفر: الموجودين بس هما اللي لازم يصوّتوا
    if (!getVoteProgress(room).allVoted) return;

    const voters   = getSpyVoters(room);
    const allVotes = room.spyVotes || {};

    // ✅ بنحسب بس أصوات اللاعبين الموجودين
    const votes = {};
    voters.forEach(p => {
      if (allVotes[p.id] !== undefined) votes[p.id] = allVotes[p.id];
    });

    const spyId     = room.spyId;
    const spyCaught = Object.values(votes).includes(spyId);

    room.spyPhase = 'done';

    // ✅ كل اللاعبين الموجودين (بما فيهم الأدمن) بياخدوا نقاط
    const roundScores = voters.map(p => {
      let pointsEarned = 0;
      if (spyCaught) {
        if (votes[p.id] === spyId) pointsEarned = 1;
      } else {
        if (p.id === spyId) pointsEarned = 1;
      }
      if (pointsEarned > 0) p.score = (p.score || 0) + 1;
      return {
        name: p.name,
        pointsEarned,
        isSpy: p.id === spyId,
        isAdmin: !!p.isAdmin,
      };
    });

    console.log(`🏁 SPY VOTING ENDED | room: ${roomCode} | caught: ${spyCaught}`);

    io.to(roomCode).emit('spy_voting_results', {
      spyCaught,
      spyId,
      players: room.players,
      roundScores,
    });

    io.to(roomCode).emit('update_players', room.players);
  });

  // ✅ عندما يضغط الأدمن زر الرجوع: صفّر الجولة وأرجع الجميع لشاشة الأزرار
  socket.on('spy_cleanup', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;

    const player = room.players.find(p => p.socketId === socket.id);
    if (!player?.isAdmin) return;

    resetSpyRound(room);

    io.to(roomCode).emit('spy_back_to_lobby');
  });

  // ✅ تنظيف الغرفة عند إغلاق اللعبة نهائيًا
  socket.on('close_game', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;

    resetSpyRound(room);
    room.spyUsedGroups = [];

    io.to(roomCode).emit('spy_back_to_lobby');
  });

}

module.exports = setupSpyServer;
module.exports.refreshSpyRound = refreshSpyRound;