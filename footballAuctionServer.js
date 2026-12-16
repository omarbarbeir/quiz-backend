// footballAuctionServer.js
const PLAYERS_DB = require('./data/footballPlayersData');
const { defaultLogo } = require('./data/footballTeamsData');

module.exports = (socket, io, rooms) => {
  const PALETTE = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

  const getState = (roomCode) => rooms[roomCode]?.footballAuction || null;
  const setState = (roomCode, state) => { if (rooms[roomCode]) rooms[roomCode].footballAuction = state; };
  const clearState = (roomCode) => { if (rooms[roomCode]?.footballAuction) delete rooms[roomCode].footballAuction; };

  const broadcastState = (roomCode) => {
    const state = getState(roomCode);
    if (!state) return;
    io.to(roomCode).emit('football_auction_state', state);
  };

  const getSenderPlayer = (roomCode, socket) => {
    const room = rooms[roomCode];
    return room?.players.find(p => p.socketId === socket.id) || null;
  };

  const generateRandomPlayer = (position) => {
    const arabicNames = ['أحمد', 'محمد', 'محمود', 'مصطفى', 'كريم', 'عمر', 'علي', 'حسن', 'حسين', 'ياسر', 'خالد', 'سعيد', 'أيمن', 'هشام', 'طارق', 'صلاح', 'رمضان', 'شريف', 'إبراهيم', 'يوسف'];
    const randomName = arabicNames[Math.floor(Math.random() * arabicNames.length)];
    const randomRating = Math.floor(Math.random() * 15) + 75;
    return { id: Date.now() + Math.random(), name: randomName, position, rating: randomRating, image: '' };
  };

  const generateBalancedPool = () => {
    const pool = [];
    const positions = [
      { pos: 'GK', count: 2 },
      { pos: 'DEF', count: 4 },
      { pos: 'MID', count: 4 },
      { pos: 'ATT', count: 4 },
      { pos: 'COACH', count: 2 },
    ];
    for (const { pos, count } of positions) {
      const available = PLAYERS_DB.filter(p => p.position === pos);
      const shuffled = [...available].sort(() => 0.5 - Math.random());
      for (let i = 0; i < count; i++) {
        if (shuffled[i]) pool.push({ ...shuffled[i] });
        else pool.push(generateRandomPlayer(pos));
      }
    }
    return pool.sort(() => 0.5 - Math.random());
  };

  const getTotalFilledSlots = (state) => {
    let count = 0;
    ['A', 'B'].forEach(tid => {
      if (state.bidders[tid]?.squad) count += Object.keys(state.bidders[tid].squad).length;
    });
    return count;
  };

  const isTeamFull = (team) => Object.keys(team?.squad || {}).length >= 8;

  const checkAllActed = (roomCode) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'bidding') return;
    const aActed = state.bids.A !== null || state.passed?.A;
    const bActed = state.bids.B !== null || state.passed?.B;
    if (aActed && bActed) {
      state.phase = 'reveal_bids';
      broadcastState(roomCode);
    }
  };

  const createGameState = (participants, auctioneerIndex) => {
    const auctioneer = participants[auctioneerIndex];
    const bidderA = participants[(auctioneerIndex + 1) % participants.length];
    const bidderB = participants[(auctioneerIndex + 2) % participants.length];
    return {
      phase: 'setup',
      bidders: {
        A: { id: bidderA.id, name: bidderA.name, teamName: '', color: PALETTE[0], budget: 150, squad: {}, logo: defaultLogo, isReady: false },
        B: { id: bidderB.id, name: bidderB.name, teamName: '', color: PALETTE[1], budget: 150, squad: {}, logo: defaultLogo, isReady: false },
      },
      auctioneerId: auctioneer.id,
      auctioneerName: auctioneer.name,
      auctioneerOrder: participants.map(p => p.id),
      auctioneerIndex,
      palette: PALETTE,
      pool: generateBalancedPool(),
      currentPlayer: null,
      bids: { A: null, B: null },
      passed: { A: false, B: false },
      timer: 20,
      musicPlaying: false,
      revealedKeys: [],
      scoresRevealed: false,
      auctioneerPlacesFor: null,
      winner: null,
      winningBid: 0,
    };
  };

  socket.on('fa_init', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    clearState(roomCode);
    const allPlayers = room.players;
    if (allPlayers.length < 3) {
      socket.emit('fa_error', { message: `اللعبة محتاجة 3 لاعبين على الأقل. متوفر حالياً: ${allPlayers.length}` });
      return;
    }
    const adminPlayer = allPlayers.find(p => p.isAdmin);
    let participants;
    if (adminPlayer) {
      const others = allPlayers.filter(p => !p.isAdmin).sort(() => 0.5 - Math.random());
      participants = [adminPlayer, others[0], others[1]].filter(Boolean);
    } else {
      participants = [...allPlayers].sort(() => 0.5 - Math.random()).slice(0, 3);
    }
    if (participants.length < 3) {
      socket.emit('fa_error', { message: 'محتاج 3 لاعبين للمشاركة في المزاد' });
      return;
    }
    setState(roomCode, createGameState(participants, 0));
    broadcastState(roomCode);
  });

  socket.on('fa_next_round', ({ roomCode, playerId }) => {
    const room = rooms[roomCode];
    if (!room) return;
    const state = getState(roomCode);
    if (!state || state.phase !== 'game_over') return;
    const player = room.players.find(p => p.id === playerId);
    if (!player?.isAdmin) {
      socket.emit('fa_error', { message: 'فقط الأدمن يمكنه بدء جولة جديدة' });
      return;
    }
    const order = state.auctioneerOrder || [];
    const participants = order.map(id => room.players.find(p => p.id === id)).filter(Boolean);
    if (participants.length < 3) return;
    const nextIndex = (state.auctioneerIndex + 1) % 3;
    setState(roomCode, createGameState(participants, nextIndex));
    broadcastState(roomCode);
  });

  socket.on('fa_setup_team', ({ roomCode, teamId, name, color, logo }) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'setup') return;
    if (name !== undefined) {
      state.bidders[teamId].teamName = name;
      state.bidders[teamId].isReady = false;
    }
    if (color) state.bidders[teamId].color = color;
    if (logo !== undefined) state.bidders[teamId].logo = logo || defaultLogo;
    broadcastState(roomCode);
  });

  socket.on('fa_ready_team', ({ roomCode, teamId }) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'setup') return;
    if (!state.bidders[teamId].teamName.trim()) return;
    state.bidders[teamId].isReady = true;
    broadcastState(roomCode);
  });

  socket.on('fa_start_game', ({ roomCode }) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'setup') return;
    if (!state.bidders.A.isReady || !state.bidders.B.isReady) {
      socket.emit('fa_error', { message: 'اللاعبين لسه مجهزوش فرقهم!' });
      return;
    }
    state.phase = 'selecting';
    state.currentPlayer = null;
    state.bids = { A: null, B: null };
    state.passed = { A: false, B: false };
    broadcastState(roomCode);
  });

  socket.on('fa_toggle_music', ({ roomCode, playing }) => {
    const state = getState(roomCode);
    if (!state) return;
    state.musicPlaying = playing;
    broadcastState(roomCode);
  });

  socket.on('fa_select_player', ({ roomCode, playerId }) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'selecting') return;
    const sender = getSenderPlayer(roomCode, socket);
    if (!sender || sender.id !== state.auctioneerId) {
      socket.emit('fa_error', { message: 'فقط الدلال يقدر يختار لاعب' });
      return;
    }
    const index = state.pool.findIndex(p => p.id === playerId);
    if (index === -1) return;
    const selected = state.pool.splice(index, 1)[0];
    state.currentPlayer = selected;

    const aPoor = state.bidders.A.budget === 0;
    const bPoor = state.bidders.B.budget === 0;

    // ✅ لو فيه فريق ميزانيته 0 → مفيش مزايدة، ندخل مرحلة التوزيع المباشر
    if (aPoor || bPoor) {
      state.phase = 'free_assign';
      state.bids = { A: null, B: null };
      state.passed = { A: false, B: false };
      state.winner = null;
      state.winningBid = 0;
      broadcastState(roomCode);
      return;
    }

    // ✅ الحالة العادية: مزايدة
    state.phase = 'bidding';
    state.bids = { A: null, B: null };
    state.passed = { A: false, B: false };
    state.timer = 20;
    state.isTieBreaker = false;
    broadcastState(roomCode);
  });

  // ✅ التوزيع المباشر لما واحد فلوسه خلصت
  socket.on('fa_assign_free_player', ({ roomCode, teamId }) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'free_assign') return;
    const sender = getSenderPlayer(roomCode, socket);
    if (!sender || sender.id !== state.auctioneerId) {
      socket.emit('fa_error', { message: 'فقط الدلال يقدر يوزع اللاعب' });
      return;
    }
    if (!['A', 'B'].includes(teamId)) return;
    const team = state.bidders[teamId];
    if (!team) return;

    if (isTeamFull(team)) {
      const otherId = teamId === 'A' ? 'B' : 'A';
      if (isTeamFull(state.bidders[otherId])) {
        state.phase = 'game_over';
        state.revealedKeys = [];
        state.scoresRevealed = false;
        broadcastState(roomCode);
        return;
      }
      socket.emit('fa_error', { message: 'الفريق ده ملآن، اختار الفريق التاني' });
      return;
    }

    state.winner = teamId;
    state.winningBid = 0;
    state.phase = 'placing';
    state.auctioneerPlacesFor = null;
    broadcastState(roomCode);
  });

  socket.on('fa_submit_bid', ({ roomCode, teamId, amount }) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'bidding') return;
    const player = state.bidders[teamId];
    if (!state.currentPlayer) return;
    if (player.budget === 0) {
      socket.emit('fa_error', { message: 'ميزانيتك خلصت! استنى الخصم' });
      return;
    }
    if (amount > player.budget) {
      socket.emit('fa_error', { message: 'المبلغ أكبر من ميزانيتك!' });
      return;
    }
    state.bids[teamId] = amount;
    broadcastState(roomCode);
    checkAllActed(roomCode);
  });

  socket.on('fa_pass_bid', ({ roomCode, teamId }) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'bidding') return;
    const otherTeamId = teamId === 'A' ? 'B' : 'A';
    const otherTeam = state.bidders[otherTeamId];
    if (otherTeam.budget > 0) {
      socket.emit('fa_error', { message: 'التمرير متاح بس لو الخصم فلوسه خلصت' });
      return;
    }
    if (!state.passed) state.passed = { A: false, B: false };
    state.passed[teamId] = true;
    broadcastState(roomCode);
    checkAllActed(roomCode);
  });

  socket.on('fa_confirm_winner', ({ roomCode }) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'reveal_bids') return;

    const bidA = state.bids.A ?? 0;
    const bidB = state.bids.B ?? 0;
    const passedA = state.passed?.A || false;
    const passedB = state.passed?.B || false;

    if (passedA && passedB) {
      const poorA = state.bidders.A.budget === 0;
      const poorB = state.bidders.B.budget === 0;
      let teamToReceive;
      if (poorA && !poorB) teamToReceive = 'A';
      else if (poorB && !poorA) teamToReceive = 'B';
      else teamToReceive = Math.random() > 0.5 ? 'A' : 'B';

      if (isTeamFull(state.bidders[teamToReceive])) {
        const other = teamToReceive === 'A' ? 'B' : 'A';
        if (!isTeamFull(state.bidders[other])) teamToReceive = other;
        else {
          state.phase = 'game_over';
          state.revealedKeys = [];
          state.scoresRevealed = false;
          broadcastState(roomCode);
          return;
        }
      }
      state.auctioneerPlacesFor = teamToReceive;
      state.phase = 'auctioneer_placing';
      state.winner = null;
      state.winningBid = 0;
      broadcastState(roomCode);
      return;
    }

    if (passedA) {
      state.winner = 'B';
      state.winningBid = bidB;
    } else if (passedB) {
      state.winner = 'A';
      state.winningBid = bidA;
    } else {
      if (bidA === bidB) {
        state.isTieBreaker = true;
        state.bids = { A: null, B: null };
        state.passed = { A: false, B: false };
        state.phase = 'bidding';
        state.timer = 10;
        broadcastState(roomCode);
        return;
      }
      state.winner = bidA > bidB ? 'A' : 'B';
      state.winningBid = Math.max(bidA, bidB);
    }

    const winnerTeam = state.bidders[state.winner];
    if (isTeamFull(winnerTeam)) {
      const otherTeamId = state.winner === 'A' ? 'B' : 'A';
      if (isTeamFull(state.bidders[otherTeamId])) {
        state.phase = 'game_over';
        state.revealedKeys = [];
        state.scoresRevealed = false;
        broadcastState(roomCode);
        return;
      }
      state.auctioneerPlacesFor = otherTeamId;
      state.phase = 'auctioneer_placing';
      state.winner = null;
      state.winningBid = 0;
      broadcastState(roomCode);
      return;
    }

    state.phase = 'placing';
    broadcastState(roomCode);
  });

  socket.on('fa_place_player', ({ roomCode, teamId, slot }) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'placing' || state.winner !== teamId) return;
    const player = state.bidders[teamId];
    if (player.budget < state.winningBid) return;
    if (player.squad[slot]) {
      socket.emit('fa_error', { message: 'المكان ده مش فاضي' });
      return;
    }
    player.budget -= state.winningBid;
    player.squad[slot] = state.currentPlayer;

    if (state.pool.length === 0 || (isTeamFull(state.bidders.A) && isTeamFull(state.bidders.B))) {
      state.phase = 'game_over';
      state.revealedKeys = [];
      state.scoresRevealed = false;
    } else {
      state.phase = 'next_ready';
    }
    broadcastState(roomCode);
  });

  socket.on('fa_auctioneer_place_player', ({ roomCode, slot }) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'auctioneer_placing') return;
    const sender = getSenderPlayer(roomCode, socket);
    if (!sender || sender.id !== state.auctioneerId) {
      socket.emit('fa_error', { message: 'فقط الدلال يقدر يحط اللاعب' });
      return;
    }
    const teamId = state.auctioneerPlacesFor;
    if (!teamId) return;
    const team = state.bidders[teamId];
    if (team.squad[slot]) {
      socket.emit('fa_error', { message: 'المكان ده مش فاضي' });
      return;
    }
    team.squad[slot] = state.currentPlayer;
    state.auctioneerPlacesFor = null;
    state.winner = null;
    state.winningBid = 0;

    if (state.pool.length === 0 || (isTeamFull(state.bidders.A) && isTeamFull(state.bidders.B))) {
      state.phase = 'game_over';
      state.revealedKeys = [];
      state.scoresRevealed = false;
    } else {
      state.phase = 'next_ready';
    }
    broadcastState(roomCode);
  });

  socket.on('fa_next_card', ({ roomCode }) => {
    const state = getState(roomCode);
    if (!state) return;
    state.phase = 'selecting';
    state.currentPlayer = null;
    broadcastState(roomCode);
  });

  socket.on('fa_reveal_plans', ({ roomCode }) => {
    const state = getState(roomCode);
    if (!state) return;
    state.phase = 'game_over';
    state.revealedKeys = [];
    state.scoresRevealed = false;
    broadcastState(roomCode);
  });

  socket.on('fa_reveal_slot', ({ roomCode, teamId, slotId }) => {
    const state = getState(roomCode);
    if (!state || state.phase !== 'game_over') return;
    if (!state.bidders[teamId]?.squad?.[slotId]) return;
    const key = `${teamId}-${slotId}`;
    if (!state.revealedKeys) state.revealedKeys = [];
    if (state.revealedKeys.includes(key)) return;
    state.revealedKeys.push(key);
    const totalFilled = getTotalFilledSlots(state);
    if (state.revealedKeys.length >= totalFilled) {
      ['A', 'B'].forEach(tid => {
        let score = 0;
        Object.entries(state.bidders[tid].squad).forEach(([slot, p]) => {
          if (slot.startsWith(p.position)) score += 1;
        });
        state.bidders[tid].score = score;
      });
      state.scoresRevealed = true;
    }
    broadcastState(roomCode);
  });

  socket.on('football_auction_soft_exit', ({ roomCode }) => {
    clearState(roomCode);
  });
};