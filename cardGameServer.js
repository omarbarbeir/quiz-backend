// cardGameServer.js
// 🎴 سيرفر لعبة البطاقات — نسخة مستقلة

const cardData = require('./data/cardData');

// ══════════════════════════════════════════════
// Game Categories
// ══════════════════════════════════════════════
const gameCategories = [
  { id: 1, name: 'الفئة 1', description: 'أفلام كوميدي', rules: 'اجمع ٣ بطاقات' },
  { id: 2, name: 'الفئة 2', description: 'ممثلين غنوا في أفلام', rules: 'اجمع ٣ بطاقات' },
  { id: 3, name: 'الفئة 3', description: 'افلام بإسم البطل', rules: 'اجمع ٣ بطاقات' },
  { id: 4, name: 'الفئة 4', description: 'افلام رومانسية', rules: 'اجمع ٣ بطاقات' },
  { id: 5, name: 'الفئة 5', description: 'ممثلين عملوا أكتر من ٣ أفلام بطولة', rules: 'اجمع ٣ بطاقات' },
  { id: 6, name: 'الفئة 6', description: 'ممثلين مثلوا مع عادل إمام', rules: 'اجمع ٣ بطاقات' },
  { id: 7, name: 'الفئة 7', description: 'ممثلين مثلوا مع بعض في نفس الفيلم', rules: 'اجمع ٣ بطاقات' },
  { id: 8, name: 'الفئة 8', description: 'افلام فيهم حد شرب مخدرات', rules: 'اجمع ٣ بطاقات' },
  { id: 9, name: 'الفئة 9', description: 'ممثلين كانوا هربانين من البوليس في أي فيلم', rules: 'اجمع ٣ بطاقات' },
  { id: 10, name: 'الفئة 10', description: 'افلام اكشن', rules: 'اجمع ٣ بطاقات' },
  { id: 11, name: 'الفئة 11', description: 'افلام فيها حد من الابطال مات', rules: 'اجمع ٣ بطاقات' },
  { id: 12, name: 'الفئة 12', description: 'ممثلين مثلوا دور ظابط', rules: 'اجمع ٣ بطاقات' },
  { id: 13, name: 'الفئة 13', description: 'أفلام فيها فرح', rules: 'اجمع ٣ بطاقات' },
  { id: 14, name: 'الفئة 14', description: 'ممثلين ليهم مشاهد بيأكلوا فيها', rules: 'اجمع ٣ بطاقات' },
  { id: 15, name: 'الفئة 15', description: 'أفلام فيها عصابة', rules: 'اجمع ٣ بطاقات' },
  { id: 16, name: 'الفئة 16', description: 'أفلام فيها شخصية بتنتحل شخصية تانيه', rules: 'اجمع ٣ بطاقات' },
  { id: 17, name: 'الفئة 17', description: 'أفلام فيها مطاردة عربيات', rules: 'اجمع ٣ بطاقات' },
  { id: 18, name: 'الفئة 18', description: 'أفلام إسمها من ٣ كلمات', rules: 'اجمع ٣ بطاقات' },
  { id: 19, name: 'الفئة 19', description: 'ممثلين تقدر تذكر إسم شخصيتهم في فيلم علي الأقل', rules: 'اجمع ٣ بطاقات' },
  { id: 20, name: 'الفئة 20', description: 'فيلم ظهر فيه حمام سباحة', rules: 'اجمع ٣ بطاقات' },
  { id: 21, name: 'الفئة 21', description: 'أفلام البطل فيها دخل السجن', rules: 'اجمع ٣ بطاقات' },
  { id: 22, name: 'الفئة 22', description: 'ممثلين ليهم إخوات في فيلم', rules: 'اجمع ٣ بطاقات' },
  { id: 23, name: 'الفئة 23', description: 'ممثلين عملوا إعلان في التليفزيون', rules: 'اجمع ٣ بطاقات' },
  { id: 24, name: 'الفئة 24', description: 'أفلام ظهر فيها حيوان', rules: 'اجمع ٣ بطاقات' },
  { id: 25, name: 'الفئة 25', description: 'ممثلين تقدر تقول ليهم ٥ أفلام', rules: 'اجمع ٣ بطاقات' },
  { id: 26, name: 'الفئة 26', description: 'أفلام تقدر تقول منها ٣ إفيهات', rules: 'اجمع ٣ بطاقات' },
  { id: 27, name: 'الفئة 27', description: 'ممثلين عيطوا في أفلام', rules: 'اجمع ٣ بطاقات' },
  { id: 28, name: 'الفئة 28', description: 'أفلام حصل فيها جريمة قتل', rules: 'اجمع ٣ بطاقات' },
  { id: 29, name: 'الفئة 29', description: 'أفلام تقدر تقول فيها أسماء ٣ شخصيات في الفيلم غير البطل', rules: 'اجمع ٣ بطاقات' },
  { id: 30, name: 'الفئة 30', description: 'فيلم إسمه من كلمة واحدة', rules: 'اجمع ٣ بطاقات' },
  { id: 31, name: 'الفئة 31', description: 'ممثلات شاركوا في فيلم لأحمد حلمي', rules: 'اجمع ٣ بطاقات' },
  { id: 32, name: 'الفئة 32', description: 'ممثل أو ممثلة عملوا دور دكتور (طبيب)', rules: 'اجمع ٣ بطاقات' },
  { id: 33, name: 'الفئة 33', description: 'ممثلين اتقبض عليهم في فيلم', rules: 'اجمع ٣ بطاقات' },
  { id: 34, name: 'الفئة 34', description: 'أفلام بطليها بيتجوزوا في نهاية الفيلم', rules: 'اجمع ٣ بطاقات' },
  { id: 35, name: 'الفئة 35', description: 'فيلم و ٢ ممثلين موجودين فيه', rules: 'اجمع ٣ بطاقات' },
  { id: 36, name: 'الفئة 36', description: 'أفلام فيها مشهد في عربية', rules: 'اجمع ٣ بطاقات' },
  { id: 37, name: 'الفئة 37', description: 'أفلام فيها البطل بيقتل حد', rules: 'اجمع ٣ بطاقات' },
  { id: 38, name: 'الفئة 38', description: 'أفلام بيحصل فيها انفصال بين اتنين', rules: 'اجمع ٣ بطاقات' },
  { id: 39, name: 'الفئة 39', description: 'ممثلين مثلوا مع احمد عز و كريم عبد العزيز', rules: 'اجمع ٣ بطاقات' },
  { id: 40, name: 'الفئة 40', description: 'ممثلين مثلوا مع احمد عز و أحمد السقا', rules: 'اجمع ٣ بطاقات' },
  { id: 41, name: 'الفئة 41', description: 'فيلم فيه أغنية و تقول جزء من الأغنية', rules: 'اجمع ٣ بطاقات' },
  { id: 42, name: 'الفئة 42', description: 'ممثل تقدر تقول إسم شخصيته في فيلمين', rules: 'اجمع ٣ بطاقات' },
];

// ══════════════════════════════════════════════
// Helpers
// ══════════════════════════════════════════════

function shuffleDeck(deck) {
  const newDeck = [...deck];
  for (let i = newDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
  }
  return newDeck;
}

function getNextPlayer(roomCode, currentPlayerId, rooms) {
  const room = rooms[roomCode];
  if (!room || !room.players.length) return null;
  const allPlayers = room.players;
  if (allPlayers.length === 0) return null;
  const currentIndex = allPlayers.findIndex(p => p.id === currentPlayerId);
  const nextIndex = (currentIndex + 1) % allPlayers.length;
  return allPlayers[nextIndex].id;
}

function getNextNonSkippedPlayer(roomCode, currentPlayerId, skippedPlayers, rooms) {
  let nextPlayerId = getNextPlayer(roomCode, currentPlayerId, rooms);
  let skippedCount = 0;
  const room = rooms[roomCode];
  const allPlayers = room.players;
  const totalPlayers = allPlayers.length;

  while (skippedPlayers[nextPlayerId] && skippedCount < totalPlayers) {
    delete skippedPlayers[nextPlayerId];
    nextPlayerId = getNextPlayer(roomCode, nextPlayerId, rooms);
    skippedCount++;
  }

  if (skippedCount >= totalPlayers) {
    Object.keys(skippedPlayers).forEach(playerId => {
      delete skippedPlayers[playerId];
    });
    nextPlayerId = getNextPlayer(roomCode, currentPlayerId, rooms);
  }

  return nextPlayerId;
}

function initializeCardGame(players, deal = false) {
  const filteredDeck = cardData.deck.filter(card =>
    card.type !== 'action' ||
    card.subtype === 'joker' ||
    card.subtype === 'skip' ||
    card.subtype === 'shake' ||
    card.subtype === 'exchange' ||
    card.subtype === 'collective_exchange'
  );

  const shuffledDeck = shuffleDeck(filteredDeck);
  const playerHands = {};

  players.forEach(player => {
    if (deal) {
      const handCards = shuffledDeck.splice(0, 5);
      handCards.forEach((card, index) => {
        card.originalHandIndex = index;
      });
      playerHands[player.id] = handCards;
    } else {
      playerHands[player.id] = [];
    }
  });

  const firstPlayer = players[0]?.id || null;

  return {
    deck: shuffledDeck,
    drawPile: shuffledDeck,
    tableCards: [],
    playerHands,
    currentTurn: firstPlayer,
    gameStarted: true,
    dealt: deal,
    declaredCategory: null,
    challengeInProgress: false,
    playerCircles: Object.fromEntries(players.map(p => [p.id, [null, null, null, null]])),
    playerLevels: Object.fromEntries(players.map(p => [p.id, 1])),
    completedCategories: Object.fromEntries(players.map(p => [p.id, []])),
    categories: gameCategories,
    playerHasDrawn: Object.fromEntries(players.map(p => [p.id, false])),
    playerCategories: Object.fromEntries(players.map(p => [p.id, null])),
    skippedPlayers: {},
    challengeResponses: {},
    challengeRespondedPlayers: [],
    winner: null,
    activeShake: null,
    activeExchange: null,
    activeCollectiveExchange: null,
    shakeSelectedPlayer: null,
    shakePlacedCards: {}
  };
}

function getAllPlayerCardsInOrder(game, playerId) {
  const handCards = game.playerHands[playerId] || [];
  const circleCards = (game.playerCircles[playerId] || []).filter(card => card !== null);
  const allCards = [];

  handCards.forEach((card, index) => {
    card.currentPosition = index;
    card.source = 'hand';
    allCards.push({ ...card });
  });

  circleCards.forEach(card => {
    card.source = 'circle';
    allCards.push({ ...card });
  });

  allCards.sort((a, b) => {
    const aIndex = a.originalHandIndex !== undefined ? a.originalHandIndex : 999;
    const bIndex = b.originalHandIndex !== undefined ? b.originalHandIndex : 999;
    return aIndex - bIndex;
  });

  return allCards;
}

function removeCardFromPlayer(game, playerId, cardId) {
  const handIndex = game.playerHands[playerId].findIndex(c => c.id === cardId);
  if (handIndex !== -1) {
    const [card] = game.playerHands[playerId].splice(handIndex, 1);
    return { card, source: 'hand' };
  }

  const circleIndex = game.playerCircles[playerId].findIndex(c => c && c.id === cardId);
  if (circleIndex !== -1) {
    const card = game.playerCircles[playerId][circleIndex];
    game.playerCircles[playerId][circleIndex] = null;
    return { card, source: 'circle' };
  }

  return null;
}

// ══════════════════════════════════════════════
// Setup
// ══════════════════════════════════════════════
module.exports = function setupCardGameServer(socket, io, rooms) {

  // ─── Initialize ───
  socket.on('card_game_initialize', ({ roomCode }) => {
    if (!rooms[roomCode]) {
      socket.emit('card_game_error', { message: 'Room not found' });
      return;
    }
    try {
      const room = rooms[roomCode];
      if (room.players.length === 0) {
        socket.emit('card_game_error', { message: 'No players in room' });
        return;
      }
      room.cardGame = initializeCardGame(room.players, false);
      io.to(roomCode).emit('card_game_state_update', room.cardGame);
    } catch (error) {
      socket.emit('card_game_error', { message: 'Failed to initialize: ' + error.message });
    }
  });

  // ─── Deal ───
  socket.on('card_game_deal', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room || !room.cardGame) {
      socket.emit('card_game_error', { message: 'Game not found' });
      return;
    }
    const game = room.cardGame;
    if (game.dealt) return;

    room.players.forEach(player => {
      if (game.playerHands[player.id].length === 0) {
        for (let i = 0; i < 5; i++) {
          if (game.drawPile.length > 0) {
            const card = game.drawPile.pop();
            card.originalHandIndex = game.playerHands[player.id].length;
            game.playerHands[player.id].push(card);
          }
        }
      }
    });
    game.dealt = true;
    io.to(roomCode).emit('card_game_state_update', game);
  });

  // ─── Draw ───
  socket.on('card_game_draw', ({ roomCode, playerId }) => {
    const game = rooms[roomCode]?.cardGame;
    if (!game) return socket.emit('card_game_error', { message: 'Game not found' });

    if (game.skippedPlayers[playerId]) {
      return socket.emit('card_game_error', { message: 'You are skipped this turn' });
    }

    if (game.drawPile.length === 0) {
      if (game.tableCards.length > 0) {
        game.drawPile = shuffleDeck([...game.tableCards]);
        game.tableCards = [];
      } else {
        return socket.emit('card_game_error', { message: 'No cards left' });
      }
    }

    if (game.currentTurn !== playerId) {
      return socket.emit('card_game_error', { message: 'Not your turn' });
    }

    if (game.playerHasDrawn[playerId]) {
      return socket.emit('card_game_error', { message: 'Already drawn this turn' });
    }

    const drawnCard = game.drawPile.pop();
    drawnCard.originalHandIndex = game.playerHands[playerId].length;
    game.playerHands[playerId].push(drawnCard);
    game.playerHasDrawn[playerId] = true;

    io.to(roomCode).emit('card_game_state_update', game);
  });

  // ─── Play to table ───
  socket.on('card_game_play_table', ({ roomCode, playerId, cardId }) => {
    const game = rooms[roomCode]?.cardGame;
    if (!game) return;

    if (game.skippedPlayers[playerId]) return socket.emit('card_game_error', { message: 'You are skipped' });
    if (game.currentTurn !== playerId) return socket.emit('card_game_error', { message: 'Not your turn' });
    if (!game.playerHasDrawn[playerId]) return socket.emit('card_game_error', { message: 'Draw first' });

    const cardIndex = game.playerHands[playerId].findIndex(c => c.id === cardId);
    if (cardIndex === -1) return socket.emit('card_game_error', { message: 'Card not found' });

    const [card] = game.playerHands[playerId].splice(cardIndex, 1);
    game.tableCards.push(card);

    game.playerHasDrawn[playerId] = false;
    delete game.skippedPlayers[playerId];

    game.currentTurn = getNextNonSkippedPlayer(roomCode, playerId, game.skippedPlayers, rooms);
    io.to(roomCode).emit('card_game_state_update', game);
  });

  // ─── Take from table ───
  socket.on('card_game_take_table', ({ roomCode, playerId, cardId }) => {
    const game = rooms[roomCode]?.cardGame;
    if (!game) return;

    if (game.skippedPlayers[playerId]) return socket.emit('card_game_error', { message: 'You are skipped' });
    if (game.currentTurn !== playerId) return socket.emit('card_game_error', { message: 'Not your turn' });
    if (game.playerHasDrawn[playerId]) return socket.emit('card_game_error', { message: 'Already drawn' });

    const topCard = game.tableCards[game.tableCards.length - 1];
    if (!topCard || topCard.id !== cardId) return socket.emit('card_game_error', { message: 'Not top card' });
    if (topCard.type === 'action' && topCard.subtype === 'skip') {
      return socket.emit('card_game_error', { message: 'Skip cards cannot be taken' });
    }

    const [card] = game.tableCards.splice(-1, 1);
    card.originalHandIndex = game.playerHands[playerId].length;
    game.playerHands[playerId].push(card);
    game.playerHasDrawn[playerId] = true;

    io.to(roomCode).emit('card_game_state_update', game);
  });

  // ─── Use skip ───
  socket.on('card_game_use_skip', ({ roomCode, playerId, cardId }) => {
    const game = rooms[roomCode]?.cardGame;
    if (!game) return;
    if (game.currentTurn !== playerId) return socket.emit('card_game_error', { message: 'Not your turn' });
    if (!game.playerHasDrawn[playerId]) return socket.emit('card_game_error', { message: 'Draw first' });

    const idx = game.playerHands[playerId].findIndex(c => c.id === cardId);
    if (idx === -1) return socket.emit('card_game_error', { message: 'Card not found' });

    const [skipCard] = game.playerHands[playerId].splice(idx, 1);
    const nextPlayerId = getNextPlayer(roomCode, playerId, rooms);
    game.skippedPlayers[nextPlayerId] = true;
    game.tableCards.push(skipCard);
    game.playerHasDrawn[playerId] = false;
    delete game.skippedPlayers[playerId];
    game.currentTurn = getNextNonSkippedPlayer(roomCode, playerId, game.skippedPlayers, rooms);

    io.to(roomCode).emit('card_game_state_update', game);
  });

  // ─── Use shake ───
  socket.on('card_game_use_shake', ({ roomCode, playerId, cardId }) => {
    const game = rooms[roomCode]?.cardGame;
    const room = rooms[roomCode];
    if (!game) return;
    if (game.currentTurn !== playerId) return socket.emit('card_game_error', { message: 'Not your turn' });
    if (!game.playerHasDrawn[playerId]) return socket.emit('card_game_error', { message: 'Draw first' });

    const idx = game.playerHands[playerId].findIndex(c => c.id === cardId);
    if (idx === -1) return socket.emit('card_game_error', { message: 'Card not found' });

    const [shakeCard] = game.playerHands[playerId].splice(idx, 1);
    game.tableCards.push(shakeCard);
    game.activeShake = {
      playerId, card: shakeCard, selectedPlayer: null,
      placedCards: {}, canComplete: false
    };

    io.to(roomCode).emit('card_game_state_update', game);
    io.to(roomCode).emit('card_game_open_shake_square', {
      playerId,
      playerName: room.players.find(p => p.id === playerId)?.name || 'لاعب',
      actionCard: shakeCard,
    });
  });

  // ─── Use exchange ───
  socket.on('card_game_use_exchange', ({ roomCode, playerId, cardId }) => {
    const game = rooms[roomCode]?.cardGame;
    const room = rooms[roomCode];
    if (!game) return;
    if (game.currentTurn !== playerId) return socket.emit('card_game_error', { message: 'Not your turn' });
    if (!game.playerHasDrawn[playerId]) return socket.emit('card_game_error', { message: 'Draw first' });

    const idx = game.playerHands[playerId].findIndex(c => c.id === cardId);
    if (idx === -1) return socket.emit('card_game_error', { message: 'Card not found' });

    const [exchangeCard] = game.playerHands[playerId].splice(idx, 1);
    game.tableCards.push(exchangeCard);
    game.activeExchange = {
      initiatorId: playerId,
      card: exchangeCard,
      initiatorCard: null, initiatorSource: null,
      responderId: null, responderCard: null, responderSource: null,
      waitingForInitiator: true, waitingForResponder: false,
    };

    io.to(roomCode).emit('card_game_state_update', game);

    const playerCardsInOrder = getAllPlayerCardsInOrder(game, playerId);
    socket.emit('card_game_exchange_choose_card', {
      initiatorId: playerId, actionCard: exchangeCard, playerCards: playerCardsInOrder,
    });
    socket.to(roomCode).emit('card_game_exchange_waiting_with_cards', {
      initiatorId: playerId,
      initiatorName: room.players.find(p => p.id === playerId)?.name || 'لاعب',
    });
  });

  // ─── Exchange choose ───
  socket.on('card_game_exchange_choose_card', ({ roomCode, playerId, cardId, source }) => {
    const game = rooms[roomCode]?.cardGame;
    const room = rooms[roomCode];
    if (!game?.activeExchange) return;
    if (playerId !== game.activeExchange.initiatorId) return;
    if (!game.activeExchange.waitingForInitiator) return;

    const removalResult = removeCardFromPlayer(game, playerId, cardId);
    if (!removalResult) return socket.emit('card_game_error', { message: 'Card not found' });

    const { card: selectedCard, source: cardSource } = removalResult;
    game.activeExchange.initiatorCard = selectedCard;
    game.activeExchange.initiatorSource = cardSource;
    game.activeExchange.waitingForInitiator = false;
    game.activeExchange.waitingForResponder = true;

    io.to(roomCode).emit('card_game_state_update', game);
    io.to(roomCode).emit('card_game_exchange_initiator_chosen', {
      initiatorId: playerId,
      initiatorName: room.players.find(p => p.id === playerId)?.name || 'لاعب',
      initiatorCard: selectedCard,
      initiatorSource: cardSource,
    });
  });

  // ─── Exchange respond ───
  socket.on('card_game_exchange_respond', ({ roomCode, playerId, cardId, source }) => {
    const game = rooms[roomCode]?.cardGame;
    const room = rooms[roomCode];
    if (!game?.activeExchange) return;
    if (playerId === game.activeExchange.initiatorId) return socket.emit('card_game_error', { message: 'Initiator cannot respond' });
    if (!game.activeExchange.waitingForResponder) return;
    if (game.activeExchange.responderId) return socket.emit('card_game_error', { message: 'Someone already responded' });

    const removalResult = removeCardFromPlayer(game, playerId, cardId);
    if (!removalResult) return socket.emit('card_game_error', { message: 'Card not found' });

    const { card: selectedCard, source: cardSource } = removalResult;
    game.activeExchange.responderId = playerId;
    game.activeExchange.responderCard = selectedCard;
    game.activeExchange.responderSource = cardSource;
    game.activeExchange.waitingForResponder = false;

    const initiatorId = game.activeExchange.initiatorId;
    const initiatorCard = game.activeExchange.initiatorCard;
    const initiatorSource = game.activeExchange.initiatorSource;
    const responderId = playerId;
    const responderCard = selectedCard;
    const responderSource = cardSource;

    const initiatorPlayer = room.players.find(p => p.id === initiatorId);
    const responderPlayer = room.players.find(p => p.id === responderId);

    responderCard.originalHandIndex = game.playerHands[initiatorId].length;
    initiatorCard.originalHandIndex = game.playerHands[responderId].length;
    game.playerHands[responderId].push(initiatorCard);
    game.playerHands[initiatorId].push(responderCard);

    game.activeExchange = null;
    game.playerHasDrawn[initiatorId] = false;
    delete game.skippedPlayers[initiatorId];
    game.currentTurn = getNextNonSkippedPlayer(roomCode, initiatorId, game.skippedPlayers, rooms);

    io.to(roomCode).emit('card_game_exchange_completed', {
      initiatorId, initiatorName: initiatorPlayer?.name || 'لاعب',
      responderId, responderName: responderPlayer?.name || 'لاعب',
      initiatorCard, responderCard, initiatorSource, responderSource,
    });
    io.to(roomCode).emit('card_game_state_update', game);
  });

  // ─── Exchange cancel ───
  socket.on('card_game_exchange_cancel', ({ roomCode, playerId }) => {
    const game = rooms[roomCode]?.cardGame;
    const room = rooms[roomCode];
    if (!game?.activeExchange) return;
    if (playerId !== game.activeExchange.initiatorId) return;

    if (game.activeExchange.initiatorCard) {
      const src = game.activeExchange.initiatorSource;
      if (src === 'circle') {
        const emptyIdx = game.playerCircles[playerId].findIndex(c => c === null);
        if (emptyIdx !== -1) game.playerCircles[playerId][emptyIdx] = game.activeExchange.initiatorCard;
        else game.playerHands[playerId].push(game.activeExchange.initiatorCard);
      } else {
        game.playerHands[playerId].push(game.activeExchange.initiatorCard);
      }
    }

    game.activeExchange = null;
    game.playerHasDrawn[playerId] = false;
    delete game.skippedPlayers[playerId];
    game.currentTurn = playerId;

    io.to(roomCode).emit('card_game_exchange_cancelled', { initiatorId: playerId });
    io.to(roomCode).emit('card_game_state_update', game);
  });

  // ═══════════════════════════════════════════════
  // ✨ COLLECTIVE EXCHANGE (كل واحد يطلع اللي معاه)
  // ═══════════════════════════════════════════════
  socket.on('card_game_use_collective_exchange', ({ roomCode, playerId, cardId }) => {
    const game = rooms[roomCode]?.cardGame;
    const room = rooms[roomCode];
    if (!game) return;
    if (game.currentTurn !== playerId) return socket.emit('card_game_error', { message: 'Not your turn' });
    if (!game.playerHasDrawn[playerId]) return socket.emit('card_game_error', { message: 'Draw first' });

    const idx = game.playerHands[playerId].findIndex(c => c.id === cardId);
    if (idx === -1) return socket.emit('card_game_error', { message: 'Card not found' });

    const [collectiveCard] = game.playerHands[playerId].splice(idx, 1);
    game.tableCards.push(collectiveCard);

    game.activeCollectiveExchange = {
      askerId: playerId,
      askedPlayers: [],
      currentTargetId: null,
      askerCard: null,
      targetCard: null,
      phase: 'picking_player',
    };

    io.to(roomCode).emit('card_game_ce_open', {
      askerId: playerId,
      askerName: room.players.find(p => p.id === playerId)?.name || 'لاعب',
      players: room.players.map(p => ({ id: p.id, name: p.name })),
    });

    io.to(roomCode).emit('card_game_state_update', game);
  });

  socket.on('card_game_ce_pick_player', ({ roomCode, playerId, targetId }) => {
    const game = rooms[roomCode]?.cardGame;
    const room = rooms[roomCode];
    if (!game?.activeCollectiveExchange) return;
    const ce = game.activeCollectiveExchange;
    if (ce.askerId !== playerId) return;
    if (ce.askedPlayers.includes(targetId)) return;
    if (targetId === playerId) return;
    if (ce.phase !== 'picking_player') return;

    ce.currentTargetId = targetId;
    ce.phase = 'asking';

    const targetPlayer = room.players.find(p => p.id === targetId);
    const askerPlayer = room.players.find(p => p.id === playerId);

    socket.emit('card_game_ce_asking', {
      targetId,
      targetName: targetPlayer?.name || 'لاعب',
    });

    const targetSocket = io.sockets.sockets.get(targetPlayer?.socketId);
    if (targetSocket) {
      targetSocket.emit('card_game_ce_you_are_asked', {
        askerName: askerPlayer?.name || 'لاعب',
      });
    }
  });

  socket.on('card_game_ce_yes', ({ roomCode, playerId }) => {
    const game = rooms[roomCode]?.cardGame;
    const room = rooms[roomCode];
    if (!game?.activeCollectiveExchange) return;
    const ce = game.activeCollectiveExchange;
    if (ce.askerId !== playerId) return;
    if (ce.phase !== 'asking') return;

    ce.phase = 'picking_cards';
    const targetId = ce.currentTargetId;

    socket.emit('card_game_ce_pick_your_card', {
      role: 'asker',
      playerHand: game.playerHands[playerId],
    });

    const targetSocket = io.sockets.sockets.get(
      room.players.find(p => p.id === targetId)?.socketId
    );
    if (targetSocket) {
      targetSocket.emit('card_game_ce_pick_your_card', {
        role: 'target',
        playerHand: game.playerHands[targetId],
      });
    }
  });

  socket.on('card_game_ce_no', ({ roomCode, playerId }) => {
    const game = rooms[roomCode]?.cardGame;
    if (!game?.activeCollectiveExchange) return;
    if (game.activeCollectiveExchange.askerId !== playerId) return;

    game.activeCollectiveExchange = null;
    game.playerHasDrawn[playerId] = false;
    delete game.skippedPlayers[playerId];
    game.currentTurn = getNextNonSkippedPlayer(roomCode, playerId, game.skippedPlayers, rooms);

    io.to(roomCode).emit('card_game_ce_closed');
    io.to(roomCode).emit('card_game_state_update', game);
  });

  socket.on('card_game_ce_pick_card', ({ roomCode, playerId, cardId }) => {
    const game = rooms[roomCode]?.cardGame;
    const room = rooms[roomCode];
    if (!game?.activeCollectiveExchange) return;
    const ce = game.activeCollectiveExchange;
    if (ce.phase !== 'picking_cards') return;

    const askerId = ce.askerId;
    const targetId = ce.currentTargetId;
    if (playerId !== askerId && playerId !== targetId) return;

    const card = game.playerHands[playerId]?.find(c => c.id === cardId);
    if (!card) return;

    // ✅ لا تسمح بتغيير الكارت بعد ما اختار
    if (playerId === askerId && ce.askerCard) return;
    if (playerId === targetId && ce.targetCard) return;

    if (playerId === askerId) ce.askerCard = card;
    else ce.targetCard = card;

    // ✅ نبعت تأكيد للاعب اللي اختار
    socket.emit('card_game_ce_pick_confirmed', {
      role: playerId === askerId ? 'asker' : 'target',
      cardId: card.id,
      cardName: card.name,
      waitingForOther: !(ce.askerCard && ce.targetCard),
    });

    // ✅ لو الاتنين اختاروا → نبدل
    if (ce.askerCard && ce.targetCard) {
      const askerHand = game.playerHands[askerId];
      const targetHand = game.playerHands[targetId];
      const aIdx = askerHand.findIndex(c => c.id === ce.askerCard.id);
      const tIdx = targetHand.findIndex(c => c.id === ce.targetCard.id);
      if (aIdx === -1 || tIdx === -1) return;

      const aCard = askerHand.splice(aIdx, 1)[0];
      const tCard = targetHand.splice(tIdx, 1)[0];
      askerHand.push(tCard);
      targetHand.push(aCard);

      const askerName = room.players.find(p => p.id === askerId)?.name || 'لاعب';
      const targetName = room.players.find(p => p.id === targetId)?.name || 'لاعب';

      ce.askedPlayers.push(targetId);
      ce.currentTargetId = null;
      ce.askerCard = null;
      ce.targetCard = null;
      ce.phase = 'picking_player';

      io.to(roomCode).emit('card_game_ce_swap', {
        askerId, askerName, targetId, targetName,
        askerGave: aCard, askerReceived: tCard,
      });

      socket.emit('card_game_ce_back_to_picking', {
        askedPlayers: ce.askedPlayers,
      });

      const targetSocket = io.sockets.sockets.get(
        room.players.find(p => p.id === targetId)?.socketId
      );
      if (targetSocket) {
        targetSocket.emit('card_game_ce_target_done');
      }

      io.to(roomCode).emit('card_game_state_update', game);
    }
  });

  socket.on('card_game_ce_close', ({ roomCode, playerId }) => {
    const game = rooms[roomCode]?.cardGame;
    if (!game?.activeCollectiveExchange) return;
    if (game.activeCollectiveExchange.askerId !== playerId) return;

    game.activeCollectiveExchange = null;
    game.playerHasDrawn[playerId] = false;
    delete game.skippedPlayers[playerId];
    game.currentTurn = getNextNonSkippedPlayer(roomCode, playerId, game.skippedPlayers, rooms);

    io.to(roomCode).emit('card_game_ce_closed');
    io.to(roomCode).emit('card_game_state_update', game);
  });

  // ─── Move to circle ───
  socket.on('card_game_move_to_circle', ({ roomCode, playerId, circleIndex, cardId }) => {
    const game = rooms[roomCode]?.cardGame;
    if (!game) return;
    if (game.currentTurn !== playerId) return;
    if (!game.playerHasDrawn[playerId]) return;

    const idx = game.playerHands[playerId].findIndex(c => c.id === cardId);
    if (idx === -1) return;
    const [card] = game.playerHands[playerId].splice(idx, 1);
    game.playerCircles[playerId][circleIndex] = card;
    io.to(roomCode).emit('card_game_state_update', game);
  });

  socket.on('card_game_remove_from_circle', ({ roomCode, playerId, circleIndex }) => {
    const game = rooms[roomCode]?.cardGame;
    if (!game) return;
    if (game.currentTurn !== playerId) return;
    if (!game.playerHasDrawn[playerId]) return;

    const card = game.playerCircles[playerId][circleIndex];
    if (card) {
      game.playerCircles[playerId][circleIndex] = null;
      card.originalHandIndex = game.playerHands[playerId].length;
      game.playerHands[playerId].push(card);
      io.to(roomCode).emit('card_game_state_update', game);
    }
  });

  // ─── Shake place all ───
  socket.on('card_game_shake_place_all', ({ roomCode, playerId }) => {
    const game = rooms[roomCode]?.cardGame;
    const room = rooms[roomCode];
    if (!game?.activeShake) return;

    const anyPlaced = Object.keys(game.activeShake.placedCards).length > 0;
    if (anyPlaced) return socket.emit('card_game_error', { message: 'Someone already placed' });

    const handCards = [...game.playerHands[playerId]];
    const circleCards = game.playerCircles[playerId].filter(c => c !== null);
    const all = [...handCards, ...circleCards];
    if (all.length === 0) return socket.emit('card_game_error', { message: 'No cards' });

    game.playerHands[playerId] = [];
    game.playerCircles[playerId] = [null, null, null, null];

    if (!game.activeShake.placedCards[playerId]) game.activeShake.placedCards[playerId] = [];
    game.activeShake.placedCards[playerId].push(...all);
    game.activeShake.canComplete = true;

    io.to(roomCode).emit('card_game_shake_all_cards_placed', {
      playerId,
      playerName: room.players.find(p => p.id === playerId)?.name || 'لاعب',
      cardCount: all.length, cards: all, canComplete: true,
    });
    io.to(roomCode).emit('card_game_state_update', game);
  });

  socket.on('card_game_complete_shake', ({ roomCode, playerId }) => {
    const game = rooms[roomCode]?.cardGame;
    if (!game?.activeShake) return;
    if (!game.activeShake.canComplete) return;

    const initiatorId = game.activeShake.playerId;
    const placedCards = game.activeShake.placedCards;
    const all = Object.values(placedCards).flat();

    if (all.length > 0) {
      game.tableCards.unshift(...all);
      Object.keys(placedCards).forEach(pid => {
        for (let i = 0; i < 5; i++) {
          if (game.drawPile.length > 0) {
            const c = game.drawPile.pop();
            c.originalHandIndex = i;
            game.playerHands[pid].push(c);
          } else break;
        }
      });
    }

    game.activeShake = null;
    game.playerHasDrawn[initiatorId] = false;
    delete game.skippedPlayers[initiatorId];
    game.currentTurn = getNextNonSkippedPlayer(roomCode, initiatorId, game.skippedPlayers, rooms);

    io.to(roomCode).emit('card_game_shake_completed', { playerId, totalCards: all.length });
    io.to(roomCode).emit('card_game_state_update', game);
  });

  // ─── Dice ───
  socket.on('card_game_roll_dice', ({ roomCode, playerId }) => {
    const diceValue = Math.floor(Math.random() * gameCategories.length) + 1;
    const category = gameCategories.find(cat => cat.id === diceValue);
    socket.emit('card_game_dice_rolled', { diceValue });
    if (category) socket.emit('card_game_dice_category', { category });
  });

  // ─── Declare ───
  socket.on('card_game_declare', ({ roomCode, playerId }) => {
    const game = rooms[roomCode]?.cardGame;
    const room = rooms[roomCode];
    if (!game) return;
    if (game.currentTurn !== playerId) return;
    if (!game.playerHasDrawn[playerId]) return;

    const filled = game.playerCircles[playerId].filter(c => c !== null);
    const nonJoker = filled.filter(c => c.type !== 'action' || c.subtype !== 'joker');

    if (nonJoker.length >= 2 && filled.length >= 3) {
      game.declaredCategory = {
        playerId,
        playerName: room.players.find(p => p.id === playerId)?.name || 'Unknown',
        category: game.playerCategories[playerId],
        cards: filled,
      };
      game.challengeInProgress = true;
      game.challengeResponses = {};
      game.challengeRespondedPlayers = [];
      io.to(roomCode).emit('card_game_state_update', game);
    } else {
      socket.emit('card_game_error', { message: 'Not enough cards' });
    }
  });

  // ─── Challenge ───
  socket.on('card_game_challenge_response', ({ roomCode, playerId, accept, declaredPlayerId }) => {
    const game = rooms[roomCode]?.cardGame;
    const room = rooms[roomCode];
    if (!game?.challengeInProgress) return;
    if (playerId === declaredPlayerId) return;

    if (!game.challengeRespondedPlayers.includes(playerId)) {
      game.challengeRespondedPlayers.push(playerId);
      game.challengeResponses[playerId] = accept;
      io.to(roomCode).emit('card_game_state_update', game);
    }

    const others = room.players.filter(p => p.id !== declaredPlayerId);
    const allResponded = others.every(p => game.challengeRespondedPlayers.includes(p.id));

    if (allResponded) {
      const allAccepted = others.every(p => game.challengeResponses[p.id] === true);

      if (allAccepted) {
        const completedPlayer = room.players.find(p => p.id === declaredPlayerId);
        if (completedPlayer) {
          const completedCards = game.playerCircles[declaredPlayerId].filter(c => c !== null);
          completedCards.forEach(c => game.tableCards.unshift(c));
          game.completedCategories[declaredPlayerId].push(game.playerCategories[declaredPlayerId]);
          game.playerLevels[declaredPlayerId] = Math.min(5, game.playerLevels[declaredPlayerId] + 1);
          game.playerCircles[declaredPlayerId] = [null, null, null, null];

          for (let i = 0; i < 3; i++) {
            if (game.drawPile.length > 0) {
              const c = game.drawPile.pop();
              c.originalHandIndex = i;
              game.playerHands[declaredPlayerId].push(c);
            }
          }

          if (game.playerLevels[declaredPlayerId] >= 5) {
            game.winner = declaredPlayerId;
            io.to(roomCode).emit('card_game_winner_announced', {
              playerId: declaredPlayerId, winnerName: completedPlayer.name,
            });
          }
        }
      }

      game.challengeInProgress = false;
      game.declaredCategory = null;
      game.challengeResponses = {};
      game.challengeRespondedPlayers = [];
      game.currentTurn = declaredPlayerId;
      game.playerHasDrawn[declaredPlayerId] = true;
      io.to(roomCode).emit('card_game_state_update', game);
    }
  });

  // ─── Reset / Exit / Shuffle ───
  socket.on('card_game_reset_any_player', ({ roomCode }) => {
    if (!rooms[roomCode]?.players.length) return;
    const newState = initializeCardGame(rooms[roomCode].players);
    rooms[roomCode].cardGame = newState;
    io.to(roomCode).emit('card_game_reset');
    io.to(roomCode).emit('card_game_state_update', newState);
  });

  socket.on('card_game_exit', ({ roomCode }) => {
    if (rooms[roomCode]) {
      rooms[roomCode].cardGame = null;
      io.to(roomCode).emit('card_game_exited');
    }
  });

  socket.on('card_game_reset', ({ roomCode }) => {
    if (!rooms[roomCode]?.players.length) return;
    rooms[roomCode].cardGame = initializeCardGame(rooms[roomCode].players);
    io.to(roomCode).emit('card_game_reset');
    io.to(roomCode).emit('card_game_state_update', rooms[roomCode].cardGame);
  });

  socket.on('card_game_shuffle', ({ roomCode }) => {
    const game = rooms[roomCode]?.cardGame;
    if (!game) return;
    const all = [...game.drawPile, ...game.tableCards];
    if (all.length === 0) return socket.emit('card_game_error', { message: 'No cards' });
    game.drawPile = shuffleDeck(all);
    game.tableCards = [];
    io.to(roomCode).emit('card_game_state_update', game);
  });
};