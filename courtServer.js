// courtServer.js
// ⚖️ سيرفر لعبة المحكمة — يدعم 2-8 لاعبين

const courtCases = require('./data/courtCases');

const PHASE = {
  WAITING: 'waiting',
  BRIEFING: 'briefing',
  TRIAL: 'trial',
  VOTING: 'voting',
  VERDICT: 'verdict',
  DEBRIEF: 'debrief',
};

const ROLES = {
  JUDGE: 'judge',
  PROSECUTION: 'prosecution',
  DEFENSE: 'defense',
  ACCUSED: 'accused',
  JURY: 'jury',
};

const TEAM = {
  COURT: 'court',
  DEFENSE: 'defense',
};

const courtRooms = {};

// ══════════════════════════════════════════════
// Helpers
// ══════════════════════════════════════════════
function getCaseById(id) {
  return courtCases.find(c => c.meta.id === id) || courtCases[0];
}

function getCaseMeta(c) {
  return {
    id: c.meta.id,
    title: c.meta.title,
    category: c.meta.category,
    difficulty: c.meta.difficulty,
    duration: c.meta.duration,
    caseNumber: c.meta.caseNumber,
  };
}

function getTeam(role) {
  if (role === ROLES.DEFENSE || role === ROLES.ACCUSED) return TEAM.DEFENSE;
  return TEAM.COURT;
}

// ══════════════════════════════════════════════
// توزيع الأدوار — يدعم كل الأعداد
// ══════════════════════════════════════════════
function assignRolesWithHistory(players, roleHistory) {
  const ids = Object.keys(players);
  const n = ids.length;
  const roleMap = {};

  let requiredRoles;

  if (n === 2) {
    // قاضي + متهم (يدافع عن نفسه)
    requiredRoles = [ROLES.JUDGE, ROLES.ACCUSED];
  } else if (n === 3) {
    // قاضي + محامي + متهم (بدون نيابة)
    requiredRoles = [ROLES.JUDGE, ROLES.DEFENSE, ROLES.ACCUSED];
  } else if (n === 4) {
    // كل الأدوار الأساسية
    requiredRoles = [ROLES.JUDGE, ROLES.PROSECUTION, ROLES.DEFENSE, ROLES.ACCUSED];
  } else {
    // 5+: الأدوار الأساسية + محلفين
    requiredRoles = [
      ROLES.JUDGE, ROLES.PROSECUTION, ROLES.DEFENSE, ROLES.ACCUSED,
      ...Array(n - 4).fill(ROLES.JURY),
    ];
  }

  // محاولة توزيع بدون تكرار الدور السابق
  for (let attempt = 0; attempt < 50; attempt++) {
    const shuffled = [...ids].sort(() => Math.random() - 0.5);
    const shuffledRoles = [...requiredRoles].sort(() => Math.random() - 0.5);
    const candidate = {};
    let valid = true;

    for (let i = 0; i < n; i++) {
      candidate[shuffled[i]] = shuffledRoles[i];
      if (roleHistory[shuffled[i]] === shuffledRoles[i] && n > 2) {
        valid = false;
        break;
      }
    }

    if (valid) {
      Object.assign(roleMap, candidate);
      return roleMap;
    }
  }

  // لو فشلت كل المحاولات، اقبل أي توزيع
  const shuffled = [...ids].sort(() => Math.random() - 0.5);
  const shuffledRoles = [...requiredRoles].sort(() => Math.random() - 0.5);
  shuffled.forEach((id, i) => { roleMap[id] = shuffledRoles[i]; });
  return roleMap;
}

// ══════════════════════════════════════════════
// بناء ملف كل دور — حسب الأدوار الموجودة
// ══════════════════════════════════════════════
function buildRoleFile(role, caseData, allRoles = {}) {
  const rolesArray = Object.values(allRoles);
  const hasDefense = rolesArray.includes(ROLES.DEFENSE);
  const hasProsecution = rolesArray.includes(ROLES.PROSECUTION);
  const hasJury = rolesArray.includes(ROLES.JURY);

  switch (role) {
    case ROLES.JUDGE:
      return {
        role,
        publicInfo: caseData.publicInfo,
        courtFile: caseData.courtFile,
        hasProsecution,
        hasDefense,
        hasJury,
        instructions: hasProsecution
          ? 'أنت القاضي. مهمتك إدارة الجلسة، الاستماع للطرفين، واستدعاء الشهود عند الحاجة، ثم إصدار الحكم.'
          : 'أنت القاضي. لا يوجد وكيل نيابة في هذه القضية — أنت من سيطرح الاتهام. استمع للدفاع، استدع الشهود، ثم أصدر حكمك.',
      };

    case ROLES.PROSECUTION:
      return {
        role,
        publicInfo: caseData.publicInfo,
        courtFile: caseData.courtFile,
        prosecutionFile: caseData.prosecutionFile,
        instructions: 'أنت وكيل النيابة. مهمتك إثبات الاتهام. اطلب من القاضي استدعاء شهودك (2 استدعاءات).',
      };

    case ROLES.DEFENSE:
      return {
        role,
        publicInfo: caseData.publicInfo,
        courtFile: caseData.courtFile,
        defenseFile: caseData.defenseFile,
        instructions: 'أنت محامي الدفاع. مهمتك زرع الشك المعقول. اطلب من القاضي استدعاء شهودك (2 استدعاءات).',
      };

    case ROLES.ACCUSED:
      // لو مفيش محامي، المتهم يدافع عن نفسه
      return {
        role,
        publicInfo: caseData.publicInfo,
        accusedSecret: caseData.accusedSecret,
        // ✅ لو مفيش محامي، يدّي المتهم ملف الدفاع كمان
        ...(hasDefense ? {} : { defenseFile: caseData.defenseFile }),
        isSelfDefending: !hasDefense,
        instructions: hasDefense
          ? 'أنت المتهم. أنت تعرف ما حدث بالضبط. استمر في روايتك.'
          : 'أنت المتهم وليس لديك محامي — ستُدافع عن نفسك. عندك ملف الدفاع كمان. استخدمه بحكمة.',
      };

    case ROLES.JURY:
      return {
        role,
        publicInfo: caseData.publicInfo,
        juryFile: caseData.juryFile,
        instructions: 'أنت محلف. استمع للطرفين والشهود، ثم صوّت بضمير.',
      };

    default:
      return { role, instructions: '' };
  }
}

// ══════════════════════════════════════════════
// تحديد من له حق التصويت
// ══════════════════════════════════════════════
function getVoters(players) {
  const rolesArray = Object.values(players).map(p => p.role);
  const hasProsecution = rolesArray.includes(ROLES.PROSECUTION);
  const hasJury = rolesArray.includes(ROLES.JURY);

  // 2-3 لاعبين: القاضي يحكم مباشرة (بدون تصويت)
  if (!hasProsecution && !hasJury) {
    return Object.values(players).filter(p => p.role === ROLES.JUDGE);
  }

  // 4 لاعبين: القاضي + النيابة
  if (!hasJury) {
    return Object.values(players).filter(p =>
      [ROLES.JUDGE, ROLES.PROSECUTION].includes(p.role)
    );
  }

  // 5+: القاضي + النيابة + المحلفين
  return Object.values(players).filter(p =>
    [ROLES.JUDGE, ROLES.PROSECUTION, ROLES.JURY].includes(p.role)
  );
}

// ══════════════════════════════════════════════
// تحديد عدد استدعاءات الشهود
// ══════════════════════════════════════════════
function getSummonsCount(players) {
  const rolesArray = Object.values(players).map(p => p.role);
  const hasProsecution = rolesArray.includes(ROLES.PROSECUTION);
  const hasDefense = rolesArray.includes(ROLES.DEFENSE);

  return {
    prosecution: hasProsecution ? 2 : 0,
    defense: hasDefense ? 2 : 2, // لو مفيش محامي، المتهم يستدعي بنفسه
  };
}

// ══════════════════════════════════════════════
// Build Evidence Cards from caseData
// ══════════════════════════════════════════════
function buildEvidenceCards(caseData) {
  const cards = { prosecution: {}, defense: {} };
  const evidence = caseData.courtFile?.evidence || [];

  evidence.forEach((ev) => {
    const side = ev.side || "prosecution";

    if (side === "prosecution" || side === "both") {
      cards.prosecution[ev.id] = {
        id: ev.id,
        title: ev.title,
        content: ev.content,
        note: ev.note || null,
        side: "prosecution",
      };
    }

    if (side === "defense" || side === "both") {
      cards.defense[ev.id] = {
        id: ev.id,
        title: ev.title,
        content: ev.content,
        note: ev.note || null,
        side: "defense",
      };
    }
  });

  return cards;
}

// ══════════════════════════════════════════════
// Evidence Count Helper
// ══════════════════════════════════════════════
function getEvidenceCount(players, caseData) {
  const rolesArray = Object.values(players).map(p => p.role);
  const hasProsecution = rolesArray.includes(ROLES.PROSECUTION);
  const hasDefense = rolesArray.includes(ROLES.DEFENSE);

  const evidenceCards = buildEvidenceCards(caseData);
  const prosCount = Object.keys(evidenceCards.prosecution || {}).length;
  const defCount = Object.keys(evidenceCards.defense || {}).length;

  return {
    prosecution: hasProsecution ? prosCount : 0,
    defense: hasDefense ? defCount : defCount,
  };
}

// ══════════════════════════════════════════════
// Trial Log Helper
// ══════════════════════════════════════════════
function addTrialEvent(io, roomCode, event) {
  const room = courtRooms[roomCode];
  if (!room) return;

  room.trialLog.push({
    ...event,
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
  });

  io.to(`court_${roomCode}`).emit('court_trial_log_update', {
    trialLog: room.trialLog,
  });
}

// ══════════════════════════════════════════════
// Timer
// ══════════════════════════════════════════════
function startTimer(io, roomCode, seconds, onEnd) {
  const room = courtRooms[roomCode];
  if (!room) return;
  if (room.timer.intervalId) clearInterval(room.timer.intervalId);

  room.timer.seconds = seconds;
  io.to(`court_${roomCode}`).emit('court_timer_update', { seconds });

  room.timer.intervalId = setInterval(() => {
    const r = courtRooms[roomCode];
    if (!r) return;
    r.timer.seconds -= 1;
    io.to(`court_${roomCode}`).emit('court_timer_update', { seconds: r.timer.seconds });
    if (r.timer.seconds <= 0) {
      clearInterval(r.timer.intervalId);
      r.timer.intervalId = null;
      if (typeof onEnd === 'function') onEnd();
    }
  }, 1000);
}

function clearTimer(room) {
  if (room?.timer?.intervalId) {
    clearInterval(room.timer.intervalId);
    room.timer.intervalId = null;
  }
}

// ══════════════════════════════════════════════
// حساب النقاط
// ══════════════════════════════════════════════
function calculateScores(room, verdict) {
  const caseData = room.caseData;
  const truth = caseData.truth;
  const scoring = caseData.scoring;
  const correctVerdict = truth.isGuilty ? 'guilty' : 'not_guilty';
  const judgeCorrect = verdict === correctVerdict;

  const results = {};

  Object.values(room.players).forEach(p => {
    let points = 0;
    let outcome = '';

    switch (p.role) {
      case ROLES.JUDGE:
        points = judgeCorrect ? scoring.correctVerdictPoints : 0;
        outcome = judgeCorrect ? 'حكم عادل' : 'حكم خاطئ';
        break;
      case ROLES.PROSECUTION:
        if (truth.isGuilty && judgeCorrect) {
          points = scoring.correctVerdictPoints;
          outcome = 'أدنت المذنب';
        } else if (!truth.isGuilty && judgeCorrect) {
          points = Math.round(scoring.correctVerdictPoints * 0.6);
          outcome = 'لم تُدِن البريء';
        } else {
          points = 0;
          outcome = 'فشل الاتهام';
        }
        break;
      case ROLES.DEFENSE:
        if (truth.isGuilty && !judgeCorrect) {
          points = scoring.defenseWinPoints;
          outcome = 'أنقذ موكّله';
        } else if (!truth.isGuilty && judgeCorrect) {
          points = scoring.correctVerdictPoints;
          outcome = 'أثبت البراءة';
        } else {
          points = 0;
          outcome = 'لم يُحسم لصالحه';
        }
        break;
      case ROLES.ACCUSED:
        if (truth.isGuilty && !judgeCorrect) {
          points = scoring.defenseWinPoints;
          outcome = 'أفلت من العقاب';
        } else if (!truth.isGuilty && judgeCorrect) {
          points = scoring.correctVerdictPoints;
          outcome = 'أُثبتت براءته';
        } else {
          points = 0;
          outcome = 'صدر الحكم ضده';
        }
        break;
      case ROLES.JURY:
        const jurorVote = room.votes[p.id];
        if (jurorVote === correctVerdict) {
          points = 40;
          outcome = 'صوّت صحيحاً';
        } else {
          points = 0;
          outcome = 'صوّت خطأً';
        }
        break;
    }

    results[p.id] = {
      playerId: p.id,
      playerName: p.name,
      role: p.role,
      team: p.team,
      points,
      outcome,
      vote: room.votes[p.id] || null,
    };
  });

  return results;
}

// ══════════════════════════════════════════════
// Update Stats after each game
// ══════════════════════════════════════════════
function updateStats(room, scores, resultType) {
  if (!room.stats) room.stats = {};

  Object.values(scores).forEach((score) => {
    const pid = score.playerId;
    if (!room.stats[pid]) {
      room.stats[pid] = {
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        points: 0,
        roles: {},
      };
    }

    const s = room.stats[pid];
    s.gamesPlayed += 1;
    s.points += score.points || 0;

    if (!s.roles[score.role]) s.roles[score.role] = 0;
    s.roles[score.role] += 1;

    if (score.points > 0) s.wins += 1;
    else if (score.points < 0) s.losses += 1;
  });
}

function buildDebrief(room, verdict) {
  const truth = room.caseData.truth;
  const correctVerdict = truth.isGuilty ? 'guilty' : 'not_guilty';

  let resultLabel = '';
  let resultType = '';

  if (truth.isGuilty && verdict === 'guilty') {
    resultLabel = '⚖️ حكم عدل — المذنب أُدين';
    resultType = 'justice';
  } else if (truth.isGuilty && verdict !== 'guilty') {
    resultLabel = '🔴 انخدعت المحكمة — المذنب أفلت';
    resultType = 'deceived';
  } else if (!truth.isGuilty && verdict === 'not_guilty') {
    resultLabel = '✅ العدالة انتصرت — البريء أُعلنت براءته';
    resultType = 'justice';
  } else {
    resultLabel = '🔴 ظلم — بريء أُدين';
    resultType = 'injustice';
  }

  const scores = calculateScores(room, verdict);

  // ✅ حدّث الإحصائيات
  updateStats(room, scores, resultType);

  return {
    verdict,
    correctVerdict,
    resultLabel,
    resultType,
    truth: room.caseData.truth,
    debrief: room.caseData.debrief,
    scores,
    witnessLog: room.witnessLog || [],
    stats: room.stats,  // ✅ نبعت الإحصائيات
  };
}

function transitionPhase(io, roomCode, newPhase) {
  const room = courtRooms[roomCode];
  if (!room) return;

  clearTimer(room);
  room.phase = newPhase;
  io.to(`court_${roomCode}`).emit('court_phase_changed', { phase: newPhase });

  switch (newPhase) {
    case PHASE.BRIEFING:
      startTimer(io, roomCode, 240, () => {
        transitionPhase(io, roomCode, PHASE.TRIAL);
      });
      setTimeout(() => {
        if (courtRooms[roomCode]) {
          io.to(`court_${roomCode}`).emit('court_witness_state', {
            witnessCards: room.witnessCards,
            usedWitnesses: room.usedWitnesses,
            summonsLeft: room.summonsLeft,
            witnessLog: room.witnessLog,
          });
          io.to(`court_${roomCode}`).emit('court_evidence_state', {
            evidenceCards: room.evidenceCards,
            usedEvidence: room.usedEvidence,
            evidenceLeft: room.evidenceLeft,
            evidenceLog: room.evidenceLog,
          });
        }
      }, 1000);
      break;

    case PHASE.TRIAL:
      io.to(`court_${roomCode}`).emit('court_witness_state', {
        witnessCards: room.witnessCards,
        usedWitnesses: room.usedWitnesses,
        summonsLeft: room.summonsLeft,
        witnessLog: room.witnessLog,
      });
      io.to(`court_${roomCode}`).emit('court_evidence_state', {
        evidenceCards: room.evidenceCards,
        usedEvidence: room.usedEvidence,
        evidenceLeft: room.evidenceLeft,
        evidenceLog: room.evidenceLog,
      });
      addTrialEvent(io, roomCode, {
        type: 'phase_start',
        icon: '⚖️',
        text: 'بدأت الجلسة',
      });
      break;

    case PHASE.VOTING:
      room.votes = {};
      addTrialEvent(io, roomCode, {
        type: 'phase_end',
        icon: '🗳️',
        text: 'انتهت المرافعة — بدأ التصويت',
      });
      startTimer(io, roomCode, 120, () => {
        resolveVoting(io, roomCode);
      });
      break;

    case PHASE.DEBRIEF:
      io.to(`court_${roomCode}`).emit('court_debrief', buildDebrief(room, room.verdict));
      break;
  }
}

function resolveVoting(io, roomCode) {
  const room = courtRooms[roomCode];
  if (!room) return;
  clearTimer(room);

  const voters = getVoters(room.players);

  // ✅ لو صوت واحد بس (القاضي) → يحكم مباشرة
  if (voters.length <= 1) {
    const judge = Object.values(room.players).find(p => p.role === ROLES.JUDGE);
    const verdict = judge ? (room.votes[judge.id] || 'not_guilty') : 'not_guilty';

    room.verdict = verdict;
    room.phase = PHASE.VERDICT;
    io.to(`court_${roomCode}`).emit('court_verdict_announced', { verdict });
    setTimeout(() => transitionPhase(io, roomCode, PHASE.DEBRIEF), 4000);
    return;
  }

  // تصويت عادي
  const tally = {};
  voters.forEach(p => {
    const v = room.votes[p.id];
    if (v) tally[v] = (tally[v] || 0) + 1;
  });

  let verdict = 'not_guilty';
  let maxVotes = 0;
  Object.entries(tally).forEach(([v, count]) => {
    if (count > maxVotes) { maxVotes = count; verdict = v; }
  });

  // في حالة التعادل، صوت القاضي هو المرجّح
  const judge = Object.values(room.players).find(p => p.role === ROLES.JUDGE);
  if (judge && room.votes[judge.id]) {
    const tied = Object.entries(tally).filter(([_, c]) => c === maxVotes);
    if (tied.length > 1) {
      verdict = room.votes[judge.id];
    }
  }

  room.verdict = verdict;
  room.phase = PHASE.VERDICT;
  io.to(`court_${roomCode}`).emit('court_verdict_announced', { verdict, tally });

  setTimeout(() => transitionPhase(io, roomCode, PHASE.DEBRIEF), 4000);
}

// ══════════════════════════════════════════════
// Main Setup
// ══════════════════════════════════════════════
module.exports = function setupCourtServer(socket, io, rooms) {

  socket.on('court_join', ({ roomCode, playerId, playerName, caseId }) => {
    try {
      if (!courtRooms[roomCode]) {
        const resolvedCaseId = caseId || courtCases[0].meta.id;
        const caseData = getCaseById(resolvedCaseId);

        const mainRoom = rooms[roomCode];
        const adminPlayer = mainRoom?.players?.find(p => p.isAdmin);
        const realHostId = adminPlayer?.id || playerId;

        courtRooms[roomCode] = {
          roomCode,
          caseData,
          phase: PHASE.WAITING,
          players: {},
          roleHistory: {},
          timer: { seconds: 0, intervalId: null },
          votes: {},
          verdict: null,
          readyPlayers: new Set(),
          hostId: realHostId,
          witnessCards: caseData.witnessCards || { prosecution: {}, defense: {} },
          usedWitnesses: [],
          summonsLeft: { prosecution: 2, defense: 2 },
          witnessLog: [],
          trialLog: [],
          stats: {},
          evidenceCards: buildEvidenceCards(caseData),
          usedEvidence: [],
          evidenceLeft: { prosecution: 2, defense: 2 },
          evidenceLog: [],
        };
      }

      const room = courtRooms[roomCode];

      room.players[playerId] = {
        id: playerId,
        name: playerName || 'لاعب',
        socketId: socket.id,
        role: null,
        team: null,
        ready: false,
        avatar: null,      // ✅ جديد
      };

      socket.join(`court_${roomCode}`);
      socket.data = {
        ...socket.data,
        courtRoomCode: roomCode,
        courtPlayerId: playerId,
      };

      const mainRoom = rooms[roomCode];
      const isAdminFromMain = mainRoom?.players?.find(p => p.id === playerId)?.isAdmin || false;
      const isHost = room.hostId === playerId || isAdminFromMain;

      socket.emit('court_joined', {
        roomCode,
        playerId,
        caseInfo: getCaseMeta(room.caseData),
        isHost: isHost,
        players: Object.values(room.players).map(p => ({
          id: p.id,
          name: p.name,
          role: p.role,
          avatar: p.avatar,      // ✅
        })),
      });

      socket.to(`court_${roomCode}`).emit('court_player_joined', {
        playerId,
        playerName: playerName || 'لاعب',
      });

    } catch (err) {
      console.error('[Court] court_join error:', err);
      socket.emit('court_error', { message: 'خطأ في الانضمام' });
    }
  });

  socket.on('court_start_game', ({ roomCode, playerId }) => {
    try {
      const room = courtRooms[roomCode];
      if (!room) return socket.emit('court_error', { message: 'الغرفة غير موجودة' });
      if (room.phase !== PHASE.WAITING) return socket.emit('court_error', { message: 'اللعبة بدأت' });

      // ✅ الحد الأدنى 2 لاعبين
      if (Object.keys(room.players).length < 2) {
        return socket.emit('court_error', { message: 'محتاجين لاعبين على الأقل (قاضي ومتهم)' });
      }

      const mainRoom = rooms[roomCode];
      const isAdmin = mainRoom?.players?.find(p => p.id === playerId)?.isAdmin;
      if (room.hostId !== playerId && !isAdmin) {
        return socket.emit('court_error', { message: 'فقط المضيف يبدأ' });
      }

      const roleMap = assignRolesWithHistory(room.players, room.roleHistory);

      Object.keys(room.players).forEach(pid => {
        const role = roleMap[pid];
        room.players[pid].role = role;
        room.players[pid].team = getTeam(role);
        room.roleHistory[pid] = role;
      });

      // ✅ عدّل عدد الاستدعاءات حسب الأدوار
      room.summonsLeft = getSummonsCount(room.players);

      // ✅ عدّل عدد الأدلة حسب الأدوار
      room.evidenceLeft = getEvidenceCount(room.players, room.caseData);

      Object.values(room.players).forEach(player => {
        const pSocket = io.sockets.sockets.get(player.socketId);
        if (!pSocket) return;

        const file = buildRoleFile(player.role, room.caseData, roleMap);
        pSocket.emit('court_role_assigned', {
          ...file,
          allRoles: Object.fromEntries(
            Object.entries(roleMap).map(([pid, r]) => [
              pid,
              { role: r, name: room.players[pid].name },
            ])
          ),
        });
      });

      transitionPhase(io, roomCode, PHASE.BRIEFING);

    } catch (err) {
      console.error('[Court] court_start_game error:', err);
      socket.emit('court_error', { message: 'خطأ في بدء اللعبة' });
    }
  });

  socket.on('court_player_ready', ({ roomCode, playerId }) => {
    const room = courtRooms[roomCode];
    if (!room || room.phase !== PHASE.BRIEFING) return;

    room.readyPlayers.add(playerId);
    io.to(`court_${roomCode}`).emit('court_ready_update', {
      readyCount: room.readyPlayers.size,
      totalPlayers: Object.keys(room.players).length,
    });

    if (room.readyPlayers.size >= Object.keys(room.players).length) {
      transitionPhase(io, roomCode, PHASE.TRIAL);
    }
  });

  socket.on('court_team_message', ({ roomCode, playerId, message }) => {
    const room = courtRooms[roomCode];
    if (!room) return;
    const player = room.players[playerId];
    if (!player) return;

    const logEntry = {
      playerId,
      playerName: player.name,
      role: player.role,
      message,
      timestamp: Date.now(),
    };

    Object.values(room.players).forEach(p => {
      if (p.team === player.team) {
        const s = io.sockets.sockets.get(p.socketId);
        if (s) s.emit('court_team_message', logEntry);
      }
    });
  });

  socket.on('court_team_typing', ({ roomCode, playerId, isTyping }) => {
    const room = courtRooms[roomCode];
    if (!room) return;
    const player = room.players[playerId];
    if (!player) return;

    Object.values(room.players).forEach(p => {
      if (p.team === player.team && p.id !== playerId) {
        const s = io.sockets.sockets.get(p.socketId);
        if (s) s.emit('court_team_typing', { playerId, isTyping });
      }
    });
  });

  socket.on('court_summon_witness', ({ roomCode, playerId, witnessId, side }) => {
    const room = courtRooms[roomCode];
    if (!room || room.phase !== PHASE.TRIAL) return;

    const player = room.players[playerId];
    if (!player || player.role !== ROLES.JUDGE) {
      return socket.emit('court_error', { message: 'فقط القاضي يستدعي الشهود' });
    }

    if (room.summonsLeft[side] <= 0) {
      return socket.emit('court_error', { message: 'لا توجد استدعاءات متبقية لهذا الفريق' });
    }

    if (room.usedWitnesses.includes(witnessId)) {
      return socket.emit('court_error', { message: 'هذا الشاهد استُدعي بالفعل' });
    }

    const witness = room.witnessCards[side]?.[witnessId];
    if (!witness) {
      return socket.emit('court_error', { message: 'الشاهد غير موجود' });
    }

    room.usedWitnesses.push(witnessId);
    room.summonsLeft[side] -= 1;
    room.witnessLog.push({
      id: witnessId,
      name: witness.name,
      role: witness.role,
      side,
      timestamp: Date.now(),
    });

    addTrialEvent(io, roomCode, {
      type: 'witness_summon',
      icon: '📣',
      text: `استدعى القاضي الشاهد ${witness.name}`,
      side,
      witnessId,
    });

    io.to(`court_${roomCode}`).emit('court_witness_summoned', {
      witness,
      side,
      witnessLog: room.witnessLog,
    });

    io.to(`court_${roomCode}`).emit('court_witness_update', {
      usedWitnesses: room.usedWitnesses,
      summonsLeft: room.summonsLeft,
      witnessLog: room.witnessLog,
    });
  });

  socket.on('court_present_evidence', ({ roomCode, playerId, evidenceId, side }) => {
    const room = courtRooms[roomCode];
    if (!room || room.phase !== PHASE.TRIAL) return;

    const player = room.players[playerId];
    if (!player || player.role !== ROLES.JUDGE) {
      return socket.emit('court_error', { message: 'فقط القاضي يقدّم الأدلة' });
    }

    if (room.evidenceLeft[side] <= 0) {
      return socket.emit('court_error', { message: 'لا توجد أدلة متبقية لهذا الفريق' });
    }

    if (room.usedEvidence.includes(evidenceId)) {
      return socket.emit('court_error', { message: 'هذا الدليل قُدّم بالفعل' });
    }

    const evidence = room.evidenceCards[side]?.[evidenceId];
    if (!evidence) {
      return socket.emit('court_error', { message: 'الدليل غير موجود' });
    }

    room.usedEvidence.push(evidenceId);
    room.evidenceLeft[side] -= 1;
    room.evidenceLog.push({
      id: evidenceId,
      title: evidence.title,
      side,
      timestamp: Date.now(),
    });

    addTrialEvent(io, roomCode, {
      type: 'evidence',
      icon: '🔍',
      text: `قدّم القاضي الدليل: ${evidence.title}`,
      side,
      evidenceId,
    });

    io.to(`court_${roomCode}`).emit('court_evidence_presented', {
      evidence,
      side,
      evidenceLog: room.evidenceLog,
    });

    io.to(`court_${roomCode}`).emit('court_evidence_update', {
      usedEvidence: room.usedEvidence,
      evidenceLeft: room.evidenceLeft,
      evidenceLog: room.evidenceLog,
    });
  });

  socket.on('court_end_trial', ({ roomCode, playerId }) => {
    const room = courtRooms[roomCode];
    if (!room) return;
    const player = room.players[playerId];
    if (!player || player.role !== ROLES.JUDGE) {
      return socket.emit('court_error', { message: 'فقط القاضي ينهي المرافعة' });
    }
    if (room.phase !== PHASE.TRIAL) return;
    transitionPhase(io, roomCode, PHASE.VOTING);
  });

  socket.on('court_vote', ({ roomCode, playerId, verdict }) => {
    const room = courtRooms[roomCode];
    if (!room || room.phase !== PHASE.VOTING) return;
    const player = room.players[playerId];
    if (!player) return;

    // ✅ نتحقق من حق التصويت
    const voters = getVoters(room.players);
    if (!voters.find(v => v.id === playerId)) {
      return socket.emit('court_error', { message: 'ليس لديك حق التصويت' });
    }

    room.votes[playerId] = verdict;
    io.to(`court_${roomCode}`).emit('court_vote_cast', {
      playerId, playerName: player.name, role: player.role,
    });

    // ✅ لو كل المصوتين صوّتوا
    if (voters.every(p => room.votes[p.id])) {
      resolveVoting(io, roomCode);
    }
  });

  socket.on('court_get_cases', () => {
    socket.emit('court_cases_list', {
      cases: courtCases.map(getCaseMeta),
    });
  });

  // ─── تعيين الأفاتار والاسم ───
  socket.on('court_set_avatar', ({ roomCode, playerId, avatar, displayName }) => {
    const room = courtRooms[roomCode];
    if (!room) return;

    const player = room.players[playerId];
    if (!player) return;

    // تحديث الأفاتار والاسم
    player.avatar = avatar;
    if (displayName && displayName.trim()) {
      player.name = displayName.trim();
    }

    // بث التحديث للكل
    io.to(`court_${roomCode}`).emit('court_players_updated', {
      players: Object.values(room.players).map(p => ({
        id: p.id,
        name: p.name,
        role: p.role,
        avatar: p.avatar,
      })),
    });

    console.log(`[Court] ${player.name} set avatar: ${avatar}`);
  });

  socket.on('court_change_case', ({ roomCode, playerId, caseId }) => {
    const room = courtRooms[roomCode];
    if (!room) return;
    const mainRoom = rooms[roomCode];
    const isAdmin = mainRoom?.players?.find(p => p.id === playerId)?.isAdmin;
    if (room.hostId !== playerId && !isAdmin) return;
    if (room.phase !== PHASE.WAITING) return;

    const newCase = getCaseById(caseId);
    room.caseData = newCase;
    room.witnessCards = newCase.witnessCards || { prosecution: {}, defense: {} };
    room.evidenceCards = buildEvidenceCards(newCase);
    room.usedEvidence = [];
    room.evidenceLeft = getEvidenceCount(room.players, newCase);
    room.evidenceLog = [];

    io.to(`court_${roomCode}`).emit('court_case_changed', {
      caseInfo: getCaseMeta(newCase),
    });
  });

  socket.on('court_restart', ({ roomCode, playerId }) => {
    const room = courtRooms[roomCode];
    if (!room) return;
    const mainRoom = rooms[roomCode];
    const isAdmin = mainRoom?.players?.find(p => p.id === playerId)?.isAdmin;
    if (room.hostId !== playerId && !isAdmin) return;

    clearTimer(room);
    room.phase = PHASE.WAITING;
    room.votes = {};
    room.verdict = null;
    room.readyPlayers = new Set();
    room.usedWitnesses = [];
    room.summonsLeft = { prosecution: 2, defense: 2 };
    room.witnessLog = [];

    // ✅ ضيف البلوك ده
    room.usedEvidence = [];
    room.evidenceLeft = getEvidenceCount(room.players, room.caseData);
    room.evidenceLog = [];
    room.trialLog = [];

    Object.values(room.players).forEach(p => {
      p.role = null;
      p.team = null;
      p.ready = false;
    });

    io.to(`court_${roomCode}`).emit('court_restarted', {
      players: Object.values(room.players).map(p => ({ id: p.id, name: p.name })),
    });
  });

  socket.on('court_leave', ({ roomCode, playerId }) => {
    handleLeave(io, socket, roomCode, playerId);
  });
};

function handleLeave(io, socket, roomCode, playerId) {
  const room = courtRooms[roomCode];
  if (!room) return;

  const player = room.players[playerId];
  if (player) {
    delete room.players[playerId];
    room.readyPlayers?.delete(playerId);
    io.to(`court_${roomCode}`).emit('court_player_left', {
      playerId,
      playerName: player.name,
    });
  }

  if (Object.keys(room.players).length === 0) {
    clearTimer(room);
    delete courtRooms[roomCode];
  } else if (room.hostId === playerId) {
    const newHost = Object.values(room.players)[0];
    room.hostId = newHost.id;
    io.to(`court_${roomCode}`).emit('court_host_changed', {
      newHostId: newHost.id,
      newHostName: newHost.name,
    });
  }

  socket.leave(`court_${roomCode}`);
}