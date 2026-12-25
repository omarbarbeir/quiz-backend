const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const EventEmitter = require('events');


EventEmitter.defaultMaxListeners = 100;


const app = express();
const server = http.createServer(app);

// Basic middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.get('/', (req, res) => {
  res.send('Quiz Game Server Running');
});

// const io = new Server(server, {
//   cors: {
//     origin: "*",
//     methods: ["GET", "POST"]
//   }
// });


const io = new Server(server, {
  cors: { origin: "*", methods: ["GET","POST"] },
  pingTimeout: 600000,      // 10 minutes (in milliseconds)
  pingInterval: 25000,       // send ping every 25 seconds (default)
  maxHttpBufferSize: 10 * 1024 * 1024,
});

// Import data files (adjust paths as needed)
const cardData = require('./data/cardData');
const randomPhotosData = require('./data_random');
// const swordOfKnowledgeQuestions = require('./data/swordOfKnowledgeQuestions');
const hangmanWordsData = require('./data/hangmanWords');
const mafiosaCases = require('./data/mafiosaCases')
// const { casesDatabase } = require('../main/project/src/data/casesData');
const { createMovieTacToeModule } = require('./movieTacToe');
// const setupCivilRegistry = require('./civilRegistryNamespace');
const setupMusicServer = require('./musicServer');
// setupCivilRegistry(io);
require('./horrorServer')(io);
require('./urbexServer')(io);
require('./courtServer')(io);
require('./ bankElHazServer')(io);
require('./trapOpponentServer')(io);
require('./guessOpponentServer')(io);
require('./headsUpServer')(io);
require('./movieQuizServer')(io);
require('./investigationServer')(io);
require('./codenamesServer')(io);
require('./tabooServer')(io);
require('./basraServer')(io);
require('./bankServer')(io);
require('./shayebServer')(io);
require('./crazy8Server')(io);
require('./solitaireServer')(io);
require('./spiderServer')(io);
require('./memoryServer')(io);
require('./chessServer')(io);
require('./backgammonServer')(io);
require('./snakesServer')(io);
require('./escapeRoomServer')(io);
const setupSpyServer = require('./spyServer');
const { refreshSpyRound } = setupSpyServer; // ✅ بتتنادى بعد ما لاعب يتشال من الغرفة (skip في لعبة الجاسوس)
const setupReverseServer = require('./reverseServer');
const setupWhoamiServer = require('./whoamiServer');
const setupWhoSaidServer = require('./whoSaidServer');
const setupPutWordServer = require('./putWordServer');
const setupSongForServer = require('./songForServer');
const setupCinemaServer = require('./cinemaServer');
const setupFlagsServer = require('./flagsServer');
const setupAutobisServer = require('./autobisServer');
const setupBattleshipServer = require('./battleshipServer');
const setupSwordServer = require('./swordServer');
const setupHangmanServer = require('./hangmanServer');
const setupBracketServer = require('./bracketServer');
const setupTicTacToeServer = require('./ticTacToeServer');
const setupBingoServer = require('./bingoServer');
const setupCourtServer = require('./courtServer');
const setupCardGameServer = require('./cardGameServer');
const setupReverseAudioServer = require('./reverseAudioServer');
const setupFootballAuction = require('./footballAuctionServer');
const setupPenaltyDuelServer = require('./penaltyDuelServer');
const setupFootballClubsServer = require('./footballClubsServer');
const setupFootballCluesServer = require('./footballCluesServer');

const rooms = {};
const pendingActions = {};
const playerActivity = {};
const hangmanState = {};
const MAX_ATTEMPTS = 6;

const movieTTT = createMovieTacToeModule(io,rooms);


const roomVotes = {};
const mafiosaState = {};
const detectiveGames = {};

if (!global.detectiveGames) {
  global.detectiveGames = {};
}




function getMafiosaState(roomCode) {
  const state = mafiosaState[roomCode];
  if (!state) return null;
  return {
  ap: state.ap,
  maxAp: MAX_AP,
  inventory: state.inventory,
  gameOver: state.gameOver,
  };
}




const playerColorPalette = ['#ef4444','#3b82f6','#10b981','#f59e0b','#8b5cf6','#ec4899','#14b8a6','#f97316'];

function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function generateStrokeId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}


function updatePlayerActivity(socketId) {
  playerActivity[socketId] = Date.now();
}

// ✅ لو الأدمن اتشال من الغرفة (فصل أو خرج) → أول لاعب باقي يبقى الأدمن
function ensureRoomAdmin(roomCode) {
  const room = rooms[roomCode];
  if (!room || room.players.length === 0) return;
  if (room.players.some(p => p.socketId === room.admin)) return;

  const newAdmin = room.players[0];
  room.admin = newAdmin.socketId;
  room.adminId = newAdmin.id;
  newAdmin.isAdmin = true;
  console.log(`👑 New admin assigned: ${newAdmin.name}`);
}

// function checkInactivePlayers() {
//   const now = Date.now();
//   const FIVE_MINUTES = 5 * 60 * 1000;
  
//   Object.keys(playerActivity).forEach(socketId => {
//     const lastActivity = playerActivity[socketId];
//     if (now - lastActivity > FIVE_MINUTES) {
//       console.log(`⏰ Disconnecting inactive socket ${socketId}`);
//       const socket = io.sockets.sockets.get(socketId);
//       if (socket) {
//         socket.disconnect(true);
//         delete playerActivity[socketId];
//       }
//     }
//   });
// }

// setInterval(checkInactivePlayers, 60000);

// ===================== SWORD OF KNOWLEDGE – SERVER MODULE =====================

// استيراد الأسئلة من ملف البيانات (يتم مرة واحدة هنا فقط)
// const swordOfKnowledgeQuestions = require('../../server/data/swordOfKnowledgeQuestions');

// تعريف القارات داخلياً (نفس الموجود في العميل حتى لا نعتمد عليه)
const SOK_CONTINENTS = [
  { id: 'africa', name: 'أفريقيا', regions: [
      { id: 'africa1', name: 'مصر' }, { id: 'africa2', name: 'نيجيريا' }, { id: 'africa3', name: 'جنوب أفريقيا' },
      { id: 'africa4', name: 'تونس' }, { id: 'africa5', name: 'الجزائر' }
    ]
  },
  { id: 'asia', name: 'آسيا', regions: [
      { id: 'asia1', name: 'السعودية' }, { id: 'asia2', name: 'الهند' }, { id: 'asia3', name: 'اليابان' },
      { id: 'asia4', name: 'الصين' }, { id: 'asia5', name: 'تايلاند' }
    ]
  },
  { id: 'europe', name: 'أوروبا', regions: [
      { id: 'europe1', name: 'فرنسا' }, { id: 'europe2', name: 'ألمانيا' }, { id: 'europe3', name: 'إيطاليا' },
      { id: 'europe4', name: 'إسبانيا' }, { id: 'europe5', name: 'البرتغال' }
    ]
  },
  { id: 'americas', name: 'الأمريكيتين', regions: [
      { id: 'americas1', name: 'أمريكا' }, { id: 'americas2', name: 'البرازيل' }, { id: 'americas3', name: 'كندا' },
      { id: 'americas4', name: 'الأرجنتين' }, { id: 'americas5', name: 'المكسيك' }
    ]
  },
  { id: 'australia', name: 'أستراليا', regions: [
      { id: 'aus1', name: 'سيدني' }, { id: 'aus2', name: 'ملبورن' }, { id: 'aus3', name: 'بريزبن' },
      { id: 'aus4', name: 'برث' }, { id: 'aus5', name: 'كانبيرا' }
    ]
  },
  { id: 'middleeast', name: 'الشرق الأوسط', regions: [
      { id: 'me1', name: 'الإمارات' }, { id: 'me2', name: 'قطر' }, { id: 'me3', name: 'الكويت' },
      { id: 'me4', name: 'عُمان' }, { id: 'me5', name: 'البحرين' }
    ]
  },
  { id: 'northasia', name: 'شمال آسيا', regions: [
      { id: 'na1', name: 'روسيا' }, { id: 'na2', name: 'كازاخستان' }, { id: 'na3', name: 'منغوليا' },
      { id: 'na4', name: 'كوريا' }, { id: 'na5', name: 'تركيا' }
    ]
  },
  { id: 'southasia', name: 'جنوب آسيا', regions: [
      { id: 'sa1', name: 'باكستان' }, { id: 'sa2', name: 'بنغلاديش' }, { id: 'sa3', name: 'سريلانكا' },
      { id: 'sa4', name: 'نيبال' }, { id: 'sa5', name: 'أفغانستان' }
    ]
  },
];

const MAX_CLAIM_ROUNDS = 4;

// Helper: اختيار سؤال عشوائي من القائمة
function getRandomQuestion() {
  const qs = swordOfKnowledgeQuestions;
  if (!qs || qs.length === 0) return null;
  return qs[Math.floor(Math.random() * qs.length)];
}

// Helper: sanitize game state for client (removes temporary data)
function sanitizeSOK(game) {
  if (!game) return null;
  const copy = { ...game };
  delete copy.timer;
  delete copy.currentQuestion;
  delete copy.pendingAction;
  delete copy.answersArray;
  if (copy.duel) {
    copy.duel = { ...copy.duel };
    delete copy.duel.question;
    delete copy.duel.answers;
  }
  if (!copy.ownership) copy.ownership = {};
  if (!copy.players) copy.players = [];
  return copy;
}

// Helper: get next player (skipping eliminated and skipped)
function getNextPlayerSOK(roomCode, currentPlayerId) {
  const room = rooms[roomCode];
  if (!room) return null;
  const nonAdmins = room.players.filter(p => !p.isAdmin && !p.eliminated);
  if (nonAdmins.length === 0) return null;
  const idx = nonAdmins.findIndex(p => p.id === currentPlayerId);
  let nextIdx = (idx + 1) % nonAdmins.length;
  let nextPlayer = nonAdmins[nextIdx];
  const game = room.sok;
  if (game && game.skippedPlayers) {
    let loopCount = 0;
    while (game.skippedPlayers[nextPlayer.id] && loopCount < nonAdmins.length) {
      delete game.skippedPlayers[nextPlayer.id];
      nextIdx = (nextIdx + 1) % nonAdmins.length;
      nextPlayer = nonAdmins[nextIdx];
      loopCount++;
    }
  }
  return nextPlayer.id;
}

// Helper: get player socket by ID
function getPlayerSocketSOK(roomCode, playerId) {
  const room = rooms[roomCode];
  if (!room) return null;
  const player = room.players.find(p => p.id === playerId);
  if (!player) return null;
  return io.sockets.sockets.get(player.socketId);
}

// Initialize a new game
function initSOKGame(room) {
  const nonAdmins = room.players.filter(p => !p.isAdmin);
  if (nonAdmins.length === 0) {
    console.log('[SOK] No non-admin players – game cannot start');
    return null;
  }

  const shuffledPlayers = [...nonAdmins].sort(() => Math.random() - 0.5);
  const shuffledContinents = [...SOK_CONTINENTS].sort(() => Math.random() - 0.5);

  const ownership = {};
  for (const cont of SOK_CONTINENTS) {
    ownership[cont.id] = {};
    for (const reg of cont.regions) {
      ownership[cont.id][reg.id] = null;
    }
  }

  for (let i = 0; i < shuffledPlayers.length; i++) {
    if (i >= shuffledContinents.length) break;
    const player = shuffledPlayers[i];
    const cont = shuffledContinents[i];
    ownership[cont.id][cont.regions[0].id] = player.id;
  }

  const gamePlayers = nonAdmins.map(p => ({
    id: p.id,
    name: p.name,
    color: p.color,
    eliminated: false
  }));

  return {
    phase: 'claiming',
    ownership,
    turn: nonAdmins[0].id,
    scores: {},
    players: gamePlayers,
    duel: null,
    timer: null,
    pendingAction: null,
    currentQuestion: null,
    answersArray: [],
    roundCount: 0,
    playedInRound: [],
    skippedPlayers: {},
  };
}

// =====================================================
// Socket.io connection handling
// =====================================================
io.on('connection', (socket) => {
  socket.setMaxListeners(100);
  console.log('🔌 New client connected:', socket.id);
  updatePlayerActivity(socket.id);
  setupSpyServer(socket, io, rooms);
  setupMusicServer(socket, io, rooms);
  setupReverseServer(socket, io, rooms);
  setupWhoamiServer(socket, io, rooms);
  setupWhoSaidServer(socket, io, rooms);
  setupPutWordServer(socket, io, rooms);
  setupSongForServer(socket, io, rooms);
  setupCinemaServer(socket, io, rooms);
  setupFlagsServer(socket, io, rooms);
  setupAutobisServer(socket, io, rooms);
  setupBattleshipServer(socket, io, rooms);
  setupSwordServer(socket, io, rooms);
  setupHangmanServer(socket, io, rooms);
  setupBracketServer(socket, io, rooms);
  setupTicTacToeServer(socket, io, rooms);
  setupBingoServer(socket, io, rooms);
  setupCourtServer(socket, io, rooms);
  setupCardGameServer(socket, io, rooms);
  setupReverseAudioServer(socket, io, rooms);
  setupFootballAuction(socket, io, rooms);
  setupPenaltyDuelServer(socket, io, rooms);
  setupFootballClubsServer(socket, io, rooms);
  setupFootballCluesServer(socket, io, rooms);
  movieTTT.registerSocket(socket);

  socket.on('launch_game', ({ roomCode, gameId }) => {
    if (!rooms[roomCode]) return;
    io.to(roomCode).emit('game_launched', { gameId });
  });

  socket.on('close_room', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    
    // ابعت للكل إن الغرفة اتقفلت
    io.to(roomCode).emit('room_closed');
    
    // شيل الغرفة من الذاكرة
    delete rooms[roomCode];
  });

  socket.on('close_game', ({ roomCode }) => {
    if (!rooms[roomCode]) return;
    if (rooms[roomCode].sok?.timer) clearTimeout(rooms[roomCode].sok.timer);
    io.to(roomCode).emit('game_closed');
  });

  // Create room
  socket.on('create_room', ({ playerName } = {}) => {
    updatePlayerActivity(socket.id);
    const roomCode = generateRoomCode();

    // ✅ الأدمن بقى لاعب في players array بـ id حقيقي
    const adminId = `admin_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const adminPlayer = {
      id: adminId,
      name: (playerName && playerName.trim()) || 'Quiz Master',
      score: 0,
      isAdmin: true,
      socketId: socket.id,
      color: playerColorPalette[0],
    };

    rooms[roomCode] = {
      players: [adminPlayer],       // ✅ الأدمن أول لاعب في الغرفة
      admin: socket.id,
      adminId: adminId,             // ✅ مرجع سريع لـ id الأدمن
      activePlayer: null,
      buzzerLocked: false,
      currentQuestion: null,
      whiteboard: { strokes: [], currentStroke: null },
      timer: {
        duration: 120,
        intervalId: null,
        currentTime: null,
        isRunning: false,
      }
    };

    socket.emit('room_created', { roomCode, adminPlayer });
    socket.join(roomCode);
    io.to(roomCode).emit('update_players', rooms[roomCode].players);
    console.log(`🏠 Room created: ${roomCode} by admin ${adminPlayer.name} (${adminId})`);
  });

  // Join room
  socket.on('join_room', ({ roomCode, player }) => {
    updatePlayerActivity(socket.id);
    console.log(`👤 Player ${player.name} joining room: ${roomCode}`);

    if (!rooms[roomCode]) {
      socket.emit('room_not_found');
      console.log(`❌ Room ${roomCode} not found`);
      return;
    }

    // 🛡️ منع نفس السوكيت إنه يدخل مرتين
    if (rooms[roomCode].players.some(p => p.socketId === socket.id)) {
      console.log(`⚠️ Socket ${socket.id} already in room ${roomCode}`);
      socket.emit('update_players', rooms[roomCode].players);
      return;
    }

    // 🎨 لون فريد للاعب
    const nonAdminPlayers = rooms[roomCode].players.filter(p => !p.isAdmin);
    const colorIndex = nonAdminPlayers.length % playerColorPalette.length;
    const assignedColor = player.color || playerColorPalette[colorIndex];

    const playerWithSocket = {
      ...player,
      socketId: socket.id,
      isAdmin: socket.id === rooms[roomCode].admin,  // فقط لو نفس السوكيت
      color: assignedColor,
    };

    rooms[roomCode].players.push(playerWithSocket);
    socket.join(roomCode);
    socket.data = { roomCode, playerId: player.id };

    // ✅ مزامنة كاملة لكل اللاعبين (بما فيهم الأدمن)
    io.to(roomCode).emit('update_players', rooms[roomCode].players);

    socket.emit('whiteboard_state', rooms[roomCode].whiteboard);

    console.log(`✅ ${player.name} joined room ${roomCode} (color: ${assignedColor}). Total: ${rooms[roomCode].players.length}`);
  });

  // ===== WHITEBOARD EVENTS (existing) =====
  socket.on('start_drawing', ({ roomCode, startX, startY, color, size }) => {
    updatePlayerActivity(socket.id);
    if (rooms[roomCode]) {
      const strokeId = generateStrokeId();
      rooms[roomCode].whiteboard.currentStroke = {
        id: strokeId,
        color,
        size,
        points: [{ x: startX, y: startY }]
      };
      
      io.to(roomCode).emit('stroke_started', {
        strokeId,
        color,
        size,
        startX,
        startY
      });
    }
  });

  socket.on('update_drawing', ({ roomCode, x, y }) => {
    updatePlayerActivity(socket.id);
    if (rooms[roomCode] && rooms[roomCode].whiteboard.currentStroke) {
      const stroke = rooms[roomCode].whiteboard.currentStroke;
      stroke.points.push({ x, y });
      
      io.to(roomCode).emit('stroke_updated', {
        strokeId: stroke.id,
        x,
        y
      });
    }
  });

  socket.on('end_drawing', ({ roomCode }) => {
    updatePlayerActivity(socket.id);
    if (rooms[roomCode] && rooms[roomCode].whiteboard.currentStroke) {
      const stroke = rooms[roomCode].whiteboard.currentStroke;
      rooms[roomCode].whiteboard.strokes.push(stroke);
      rooms[roomCode].whiteboard.currentStroke = null;
      
      io.to(roomCode).emit('stroke_ended', {
        strokeId: stroke.id
      });
    }
  });

  socket.on('clear_whiteboard', ({ roomCode }) => {
    updatePlayerActivity(socket.id);
    if (rooms[roomCode]) {
      rooms[roomCode].whiteboard = {
        strokes: [],
        currentStroke: null
      };
      io.to(roomCode).emit('whiteboard_cleared');
    }
  });

  // Grid game – initial state request (per player)
  socket.on('grid_game_init', ({ roomCode, playerId }) => {
    if (!rooms[roomCode]) return;
    if (!rooms[roomCode].gridGames) {
      rooms[roomCode].gridGames = {};
    }
    if (!rooms[roomCode].gridGames[playerId]) {
      rooms[roomCode].gridGames[playerId] = Array.from({ length: 29 }, () => Array(9).fill(''));
    }
    // Send only this player's grid
    socket.emit('grid_game_state', { grid: rooms[roomCode].gridGames[playerId] });
  });

  // Grid cell update (per player)
  socket.on('grid_cell_update', ({ roomCode, playerId, row, col, value }) => {
    if (!rooms[roomCode]) return;
    if (!rooms[roomCode].gridGames) {
      rooms[roomCode].gridGames = {};
    }
    if (!rooms[roomCode].gridGames[playerId]) {
      rooms[roomCode].gridGames[playerId] = Array.from({ length: 29 }, () => Array(9).fill(''));
    }
    if (row >= 0 && row < 29 && col >= 0 && col < 9) {
      rooms[roomCode].gridGames[playerId][row][col] = value;
      // Send the updated grid back to this player only (private)
      socket.emit('grid_game_state', { grid: rooms[roomCode].gridGames[playerId] });
    }
  });


  // ✅ تبديل الطور في كوتشينة (بصرة ↔ بنك) — يمسح الغرفة القديمة
  socket.on('kotshina_switch_mode', ({ roomCode, mode, fromMode }) => {
    if (!roomCode) return;
    const VALID = ['basra', 'bank', 'shayeb', 'crazy8', 'solitaire', 'spider'];
    if (!VALID.includes(mode) || !VALID.includes(fromMode)) return;

    if (fromMode === 'basra' && global.basraRooms?.[roomCode]) delete global.basraRooms[roomCode];
    else if (fromMode === 'bank' && global.bankRooms?.[roomCode]) delete global.bankRooms[roomCode];
    else if (fromMode === 'shayeb' && global.shayebRooms?.[roomCode]) delete global.shayebRooms[roomCode];
    else if (fromMode === 'crazy8' && global.crazy8Rooms?.[roomCode]) delete global.crazy8Rooms[roomCode];
    else if (fromMode === 'solitaire' && global.solitaireRooms?.[roomCode]) delete global.solitaireRooms[roomCode];
    else if (fromMode === 'spider' && global.spiderRooms?.[roomCode]) delete global.spiderRooms[roomCode];

    io.to(roomCode).emit('kotshina_mode_changed', { mode });
  });

  // Random photos question handler (existing)
  socket.on('play_random_question', ({ roomCode, subcategoryId }) => {
    updatePlayerActivity(socket.id);
    console.log(`📸 PLAY RANDOM QUESTION for subcategory: ${subcategoryId} in room: ${roomCode}`);
    
    if (rooms[roomCode]) {
      const room = rooms[roomCode];
      
      room.activePlayer = null;
      room.buzzerLocked = false;
      io.to(roomCode).emit('reset_buzzer');
      
      if (!randomPhotosData['random-photos']) {
        console.error('Random photos category not found in data');
        return;
      }
      
      if (!randomPhotosData['random-photos'][subcategoryId]) {
        console.error(`Subcategory ${subcategoryId} not found in random-photos category`);
        console.log('Available subcategories:', Object.keys(randomPhotosData['random-photos']));
        return;
      }

      const subcatQuestions = randomPhotosData['random-photos'][subcategoryId];
      
      if (!subcatQuestions || subcatQuestions.length === 0) {
        console.error(`No questions found for subcategory: ${subcategoryId}`);
        return;
      }

      const availableIndices = [...Array(subcatQuestions.length).keys()];
      
      room.players.forEach(player => {
        if (availableIndices.length === 0) {
          console.error('Not enough questions for all players');
          return;
        }
        
        const randomIndex = Math.floor(Math.random() * availableIndices.length);
        const questionIndex = availableIndices.splice(randomIndex, 1)[0];
        const randomQuestion = {
          ...subcatQuestions[questionIndex],
          category: 'random-photos',
          subcategory: subcategoryId,
          playerId: player.id
        };
        
        io.to(player.socketId).emit('player_photo_question', randomQuestion);
      });
      
      console.log(`✅ Sent random photos to players in room ${roomCode}`);
    }
  });
  

  // ===== NEW: WHOAMI (unique photo per player) =====
  socket.on('whoami_start', ({ roomCode, assignments }) => {
    updatePlayerActivity(socket.id);
    console.log(`🖼️ WHOAMI START in room ${roomCode} with ${assignments.length} assignments`);
    
    if (!rooms[roomCode]) return;
    
    const room = rooms[roomCode];
    
    assignments.forEach(({ playerId, question }) => {
      const player = room.players.find(p => p.id === playerId);
      if (player) {
        io.to(player.socketId).emit('player_photo_question', {
          playerId,
          question
        });
        console.log(`  ✅ Sent whoami photo to ${player.name}`);
      }
    });
  });

  

  // =====MafiosoGame=====

  const MAX_AP = 10;
  const STARTING_POINTS = 100;
  const INVESTIGATION_COST = 10; // flat cost per suspect
  const BONUS_POINTS = 20;

  function getDialogueNode(suspect, nodeId) {
  return suspect.dialogue.find(d => d.id === nodeId) || null;
  }

  // Start a new case
// ==========================================
// كود استقبال بدء لعبة مافيوسو (Mafiosa Start)
// ==========================================
socket.on('mafiosa_start', ({ roomCode, caseIndex }) => {
    console.log(`[Mafiosa System] Received mafiosa_start for room: ${roomCode}`);

    const room = rooms[roomCode];
    if (!room) {
      console.log(`[Mafiosa Error] Room ${roomCode} not found in servers memory!`);
      socket.emit('mafiosa_error', { 
        message: 'انتهت صلاحية الغرفة أو أعيد تشغيل السيرفر. ارجع للرئيسية وأنشئ غرفة جديدة.' 
      });
      return;
    }

    if (!mafiosaCases || mafiosaCases.length === 0) {
      console.log(`[Mafiosa Error] mafiosaCases array is empty or not defined!`);
      socket.emit('mafiosa_error', { message: 'خطأ في السيرفر: لم يتم العثور على قضايا مافيوسو!' });
      return;
    }

    // ✅ CHANGE 1: was "if (!mafiosaState[roomCode] || mafiosaState[roomCode].gameOver)"
    // Now always reset so any player can start a fresh game
    if (true) {
      console.log(`[Mafiosa System] Initializing new game state for room: ${roomCode}`);
      
      const index = caseIndex !== undefined ? caseIndex : Math.floor(Math.random() * mafiosaCases.length);
      const nonAdmins = room.players.filter(p => !p.isAdmin);
      const playerPoints = {};
      nonAdmins.forEach(p => { playerPoints[p.id] = STARTING_POINTS; });

      mafiosaState[roomCode] = {
        caseIndex: index,
        inventory: [],
        searchedLocations: [],
        ap: MAX_AP,
        gameOver: false,
        votes: {},
        accusationPhase: false,
        playerPoints: playerPoints,
        investigatedSuspects: {},
        dialogueStates: {},
      };
    }

    const currentState = mafiosaState[roomCode];
    const caseData = mafiosaCases[currentState.caseIndex];

    console.log(`[Mafiosa System] Sending case data ("${caseData.title}") to room: ${roomCode}`);

    // ✅ CHANGE 2: tell ALL players a new game is starting (triggers overlay on every client)
    io.to(roomCode).emit('mafiosa_new_game_starting');

    io.to(roomCode).emit('mafiosa_case_data', {
      title: caseData.title,
      description: caseData.description,
      autopsy: caseData.autopsy || null,
      suspects: caseData.suspects,
      evidence: caseData.evidence,
      locations: caseData.locations || {},
      solutionImage: caseData.solution?.winnerImage || null,
    });

    io.to(roomCode).emit('mafiosa_state', {
      inventory: currentState.inventory,
      ap: currentState.ap,
      maxAp: MAX_AP,
      gameOver: currentState.gameOver,
      searchedLocations: currentState.searchedLocations,
      playerPoints: currentState.playerPoints,
      accusationPhase: currentState.accusationPhase,
    });
  });

  // Start investigation – deduct points ONLY if not already investigated this suspect
  socket.on('mafiosa_start_investigation', ({ roomCode, suspectId }) => {
  const state = mafiosaState[roomCode];
  if (!state || state.gameOver) return;
  const playerId = socket.data?.playerId;
  if (!playerId) return;

  // Ensure investigatedSuspects for this player exists
  if (!state.investigatedSuspects[playerId]) {
  state.investigatedSuspects[playerId] = [];
  }

  // Check if already investigated this suspect
  if (state.investigatedSuspects[playerId].includes(suspectId)) {
  // Already investigated – no cost, just allow chat
  socket.emit('mafiosa_investigation_started', { suspectId, points: state.playerPoints[playerId], cost: 0 });
  return;
  }

  // First time – deduct 10 points
  const cost = INVESTIGATION_COST;
  if (state.playerPoints[playerId] < cost) {
  socket.emit('mafiosa_error', { message: `لا يوجد نقاط كافية! التكلفة: ${cost}` });
  return;
  }

  state.playerPoints[playerId] -= cost;
  state.investigatedSuspects[playerId].push(suspectId);

  io.to(roomCode).emit('mafiosa_state', {
  inventory: state.inventory,
  ap: state.ap,
  maxAp: MAX_AP,
  gameOver: state.gameOver,
  searchedLocations: state.searchedLocations,
  playerPoints: state.playerPoints,
  });
  socket.emit('mafiosa_investigation_started', { suspectId, points: state.playerPoints[playerId], cost });
  });

  // Get dialogue for a suspect (no cost)
  socket.on('mafiosa_get_dialogue', ({ roomCode, suspectId }) => {
  const state = mafiosaState[roomCode];
  if (!state) return;
  const caseData = mafiosaCases[state.caseIndex];
  const suspect = caseData.suspects.find(s => s.id === suspectId);
  if (!suspect) return;
  const currentNodeId = state.dialogueStates?.[suspectId] || 'start';
  const node = getDialogueNode(suspect, currentNodeId);
  if (!node) return;
  socket.emit('mafiosa_dialogue', {
  suspectId,
  text: node.text,
  options: node.options || [],
  nodeId: currentNodeId,
  });
  });

  // Player chooses an option in dialogue
  socket.on('mafiosa_choose_option', ({ roomCode, suspectId, optionIndex }) => {
  const state = mafiosaState[roomCode];
  if (!state || state.gameOver) return;
  const caseData = mafiosaCases[state.caseIndex];
  const suspect = caseData.suspects.find(s => s.id === suspectId);
  if (!suspect) return;
  const currentNodeId = state.dialogueStates?.[suspectId] || 'start';
  const currentNode = getDialogueNode(suspect, currentNodeId);
  if (!currentNode || optionIndex >= currentNode.options.length) return;
  const selectedOption = currentNode.options[optionIndex];
  if (!selectedOption.nextNodeId) return;
  if (selectedOption.requiredEvidence && !state.inventory.includes(selectedOption.requiredEvidence)) {
  socket.emit('mafiosa_error', { message: 'ليس لديك الدليل المطلوب!' });
  return;
  }
  if (!state.dialogueStates) state.dialogueStates = {};
  state.dialogueStates[suspectId] = selectedOption.nextNodeId;
  const nextNode = getDialogueNode(suspect, selectedOption.nextNodeId);
  if (nextNode) {
  if (nextNode.unlockedBy) {
  state.ap += 1;
  io.to(roomCode).emit('mafiosa_notification', { message: `⚡ مواجهة ناجحة مع ${suspect.name}!`, type: 'success' });
  }
  if (nextNode.reward) {
  const rewardId = nextNode.reward.split(' ').join('_').toLowerCase();
  if (!state.inventory.includes(rewardId)) {
  state.inventory.push(rewardId);
  io.to(roomCode).emit('mafiosa_inventory_update', { inventory: state.inventory });
  io.to(roomCode).emit('mafiosa_notification', { message: `🔍 تم اكتشاف دليل جديد: ${nextNode.reward}`, type: 'clue' });
  }
  }
  socket.emit('mafiosa_dialogue_update', { suspectId, nodeId: selectedOption.nextNodeId });
  }
  io.to(roomCode).emit('mafiosa_state', {
  inventory: state.inventory,
  ap: state.ap,
  maxAp: MAX_AP,
  gameOver: state.gameOver,
  searchedLocations: state.searchedLocations,
  playerPoints: state.playerPoints,
  });
  });

  // Search a location
  socket.on('mafiosa_search', ({ roomCode, location }) => {
  const state = mafiosaState[roomCode];
  if (!state || state.gameOver) return;
  if (state.ap < 1) {
  socket.emit('mafiosa_error', { message: 'لا يوجد نقاط طاقة كافية!' });
  return;
  }
  if (state.searchedLocations.includes(location)) {
  socket.emit('mafiosa_error', { message: 'تم البحث في هذا المكان بالفعل!' });
  return;
  }
  state.ap -= 1;
  state.searchedLocations.push(location);
  const caseData = mafiosaCases[state.caseIndex];
  const locationData = caseData.locations?.[location];
  if (!locationData || !locationData.evidence || locationData.evidence.length === 0) {
  io.to(roomCode).emit('mafiosa_notification', { message: 'لا يوجد أدلة في هذا المكان!', type: 'info' });
  } else {
  const newEvidence = locationData.evidence.filter(e => !state.inventory.includes(e));
  if (newEvidence.length > 0) {
  state.inventory.push(...newEvidence);
  io.to(roomCode).emit('mafiosa_inventory_update', { inventory: state.inventory });
  const evidenceNames = newEvidence.map(e => {
  const ev = caseData.evidence.find(ev => ev.id === e);
  return ev ? ev.name : e;
  }).join('، ');
  io.to(roomCode).emit('mafiosa_notification', {
  message: `🔍 تم اكتشاف أدلة في ${locationData.name}: ${evidenceNames}`,
  type: 'clue',
  });
  } else {
  io.to(roomCode).emit('mafiosa_notification', { message: 'لا توجد أدلة جديدة في هذا المكان.', type: 'info' });
  }
  }
  io.to(roomCode).emit('mafiosa_state', {
  inventory: state.inventory,
  ap: state.ap,
  maxAp: MAX_AP,
  gameOver: state.gameOver,
  searchedLocations: state.searchedLocations,
  playerPoints: state.playerPoints,
  });
  });

  // Add evidence manually (from dialogue rewards)
  socket.on('mafiosa_add_evidence', ({ roomCode, evidenceId }) => {
  const state = mafiosaState[roomCode];
  if (!state) return;
  if (!state.inventory.includes(evidenceId)) {
  state.inventory.push(evidenceId);
  io.to(roomCode).emit('mafiosa_inventory_update', { inventory: state.inventory });
  }
  });

  // Confront with evidence (manual call)
  socket.on('mafiosa_confront', ({ roomCode, evidenceId }) => {
  const state = mafiosaState[roomCode];
  if (!state || state.gameOver) return;
  if (!state.inventory.includes(evidenceId)) {
  socket.emit('mafiosa_error', { message: 'ليس لديك هذا الدليل!' });
  return;
  }
  if (state.ap < 1) {
  socket.emit('mafiosa_error', { message: 'لا يوجد نقاط طاقة كافية!' });
  return;
  }
  state.ap -= 1;
  state.ap += 1; // success
  io.to(roomCode).emit('mafiosa_notification', { message: `⚡ مواجهة ناجحة!`, type: 'success' });
  io.to(roomCode).emit('mafiosa_state', {
  inventory: state.inventory,
  ap: state.ap,
  maxAp: MAX_AP,
  gameOver: state.gameOver,
  searchedLocations: state.searchedLocations,
  playerPoints: state.playerPoints,
  });
  });

  // Request key autopsy report (costs AP)
  socket.on('mafiosa_get_autopsy', ({ roomCode }) => {
  const state = mafiosaState[roomCode];
  if (!state || state.gameOver) return;
  const caseData = mafiosaCases[state.caseIndex];
  if (!caseData.autopsy || !caseData.autopsy.isKey) {
  socket.emit('mafiosa_error', { message: 'لا يوجد تقرير طبي متقدم في هذه القضية.' });
  return;
  }
  if (state.ap < 1) {
  socket.emit('mafiosa_error', { message: 'لا يوجد نقاط طاقة كافية!' });
  return;
  }
  const autopsyEvidenceId = 'autopsy_report';
  if (state.inventory.includes(autopsyEvidenceId)) {
  socket.emit('mafiosa_error', { message: 'لقد حصلت على التقرير الطبي بالفعل!' });
  return;
  }
  state.ap -= 1;
  state.inventory.push(autopsyEvidenceId);
  io.to(roomCode).emit('mafiosa_inventory_update', { inventory: state.inventory });
  io.to(roomCode).emit('mafiosa_notification', {
  message: `📋 تم الحصول على التقرير الطبي الكامل: ${caseData.autopsy.text}`,
  type: 'clue',
  });
  io.to(roomCode).emit('mafiosa_state', {
  inventory: state.inventory,
  ap: state.ap,
  maxAp: MAX_AP,
  gameOver: state.gameOver,
  searchedLocations: state.searchedLocations,
  playerPoints: state.playerPoints,
  });
  });

  // Start accusation phase (local – only for the player who clicked)
  socket.on('mafiosa_accuse', ({ roomCode }) => {
  const state = mafiosaState[roomCode];
  if (!state) return;
  // Reset votes for this room
  roomVotes[roomCode] = {};
  state.accusationPhase = true;
  // Emit only to the specific socket (the player who clicked)
  socket.emit('mafiosa_accusation_phase');
  });

  // Submit vote
  socket.on('mafiosa_submit_vote', ({ roomCode, playerId, vote }) => {
  if (!roomVotes[roomCode]) roomVotes[roomCode] = {};
  if (roomVotes[roomCode][playerId]) return; // already voted
  roomVotes[roomCode][playerId] = vote;

  const room = rooms[roomCode];
  if (!room) return;
  const nonAdmins = room.players.filter(p => !p.isAdmin);
  const totalPlayers = nonAdmins.length;
  const currentVotes = roomVotes[roomCode];
  const validVotesCount = Object.keys(currentVotes).length;

  console.log(`[Mafiosa] votes: ${validVotesCount}/${totalPlayers}`);

  if (validVotesCount >= totalPlayers && totalPlayers > 0) {
  const state = mafiosaState[roomCode];
  if (!state) return;

  const caseData = mafiosaCases[state.caseIndex];
  const correctCulprit = caseData.solution.culprit;
  const correctWeapon = caseData.solution.weapon;
  const correctMotive = caseData.solution.motive;
  const winners = [];

  for (const [pid, v] of Object.entries(currentVotes)) {
  if (v.suspect === correctCulprit && v.weapon === correctWeapon && v.motive === correctMotive) {
  const player = room.players.find(p => p.id === pid);
  winners.push(player ? player.name : 'محقق سري');
  if (state.playerPoints[pid] !== undefined) {
  state.playerPoints[pid] += BONUS_POINTS;
  }
  }
  }

  state.gameOver = true;
  io.to(roomCode).emit('mafiosa_solution', {
  culprit: correctCulprit,
  weapon: correctWeapon,
  motive: correctMotive,
  winners: winners,
  votes: currentVotes,
  finalPoints: state.playerPoints,
  image: caseData.solution?.winnerImage || null,
  });

  // Clear votes after solution
  delete roomVotes[roomCode];
  }
  });

  // Send cases list to admin
  socket.on('mafiosa_get_cases', ({ roomCode }) => {
  const casesList = mafiosaCases.map((c, idx) => ({ id: idx, title: c.title }));
  socket.emit('mafiosa_cases_list', { cases: casesList });
  }); 

  socket.on('mafiosa_spend_ap', ({ roomCode, amount }) => {
    const state = mafiosaState[roomCode];
    if (!state || state.ap < amount) return;
    state.ap -= amount;
    socket.emit('mafiosa_ap_update', { ap: state.ap });
    io.to(roomCode).emit('mafiosa_state', {
      inventory: state.inventory, ap: state.ap, maxAp: MAX_AP,
      gameOver: state.gameOver, searchedLocations: state.searchedLocations,
      playerPoints: state.playerPoints,
    });
  });


// ============================================================
// معالجات لعبة المحقق الرقمي
// ============================================================
    socket.on('detective_join', ({ roomCode, playerId }) => {
      console.log(`🕵️ Player ${playerId} joined detective game in room ${roomCode}`);

      if (!rooms[roomCode]) {
        rooms[roomCode] = { players: [] };
      }

      if (!rooms[roomCode].players.find(p => p.id === playerId)) {
        rooms[roomCode].players.push({
          id: playerId,
          name: `محقق ${rooms[roomCode].players.length + 1}`
        });
      }

      if (!detectiveGames[roomCode]) {
        detectiveGames[roomCode] = {
          caseId: 'case_murad_01',
          started: false,
          completed: false,
          players: rooms[roomCode].players,
          decryptedImages: [],
          decryptedVideos: [],
          decryptedDocs: [],
          decryptedMessages: [],
          encryptedFolderUnlocked: false,
          extractedEncryptedFolder: false,
          discoveredPhones: false,
          discoveredAtms: false,
          discoveredCameras: false,
          playerAnswers: {},
          correctCulprits: [],
          correctMotive: '',
          solutionSummary: '',
          allPlayersSubmitted: false,
          foundSocialProfiles: {},
        };
      } else {
        detectiveGames[roomCode].players = rooms[roomCode].players;
      }

      socket.join(roomCode);

      if (detectiveGames[roomCode].started) {
        socket.emit('detective_started', detectiveGames[roomCode]);
      } else {
        socket.emit('detective_game_updated', { gameState: detectiveGames[roomCode] });
      }

      socket.to(roomCode).emit('detective_game_updated', {
        gameState: detectiveGames[roomCode]
      });
    });

    // =============================================
    // 2. بدء اللعبة عن طريق الأدمن (رئيس الشرطة)
    // =============================================
    socket.on('start_digital_detective', ({ roomCode, caseId }) => {
      console.log(`👮 Admin started digital detective game in room ${roomCode}`);
      
      if (rooms[roomCode]) {
        rooms[roomCode].currentQuestion = { category: 'digital_detective' };
      }

      const currentPlayers = rooms[roomCode]?.players || [];
      const caseData = casesDatabase[caseId || 'case_murad_01'];
      console.log('caseData correctCulprits:', caseData?.correctCulprits);

      detectiveGames[roomCode] = {
        caseId: 'case_murad_01',
        started: true,
        completed: false,
        players: currentPlayers,
        decryptedImages: [],
        decryptedVideos: [],
        decryptedDocs: [],
        decryptedMessages: [],
        encryptedFolderUnlocked: false,
        extractedEncryptedFolder: false,
        discoveredPhones: false,
        discoveredAtms: false,
        discoveredCameras: false,
        playerAnswers: {},
        correctCulprits: caseData?.correctCulprits || [],
        correctMotive: caseData?.correctMotive || '',
        solutionSummary: caseData?.solutionSummary || '',
        allPlayersSubmitted: false,
        foundSocialProfiles: {},
        closureQuestions: caseData?.closureQuestions || {}
        
      };

      io.to(roomCode).emit('room_update', rooms[roomCode]);
      io.to(roomCode).emit('room_data', rooms[roomCode]);
      io.to(roomCode).emit('detective_started', detectiveGames[roomCode]);
      io.to(roomCode).emit('detective_game_updated', {
        gameState: detectiveGames[roomCode],
        logMessage: '🚀 تم بدء التحقيق بأمر من رئيس الشرطة!',
        logType: 'success'
      });
    });

    // =============================================
    // 3. بدء اللعبة من لاعب آخر
    // =============================================
    socket.on('detective_start', ({ roomCode, caseId }) => {
      console.log(`🚀 Starting detective game in room ${roomCode}`);
      const currentPlayers = rooms[roomCode]?.players || [];
      const caseData = casesDatabase[caseId || 'case_murad_01'];

      detectiveGames[roomCode] = {
        caseId: caseId || 'case_murad_01',
        started: true,
        completed: false,
        players: currentPlayers,
        decryptedImages: [],
        decryptedVideos: [],
        decryptedDocs: [],
        decryptedMessages: [],
        encryptedFolderUnlocked: false,
        extractedEncryptedFolder: false,
        discoveredPhones: false,
        discoveredAtms: false,
        discoveredCameras: false,
        playerAnswers: {},
        correctCulprits: caseData?.correctCulprits || [],
        correctMotive: caseData?.correctMotive || '',
        solutionSummary: caseData?.solutionSummary || '',
        allPlayersSubmitted: false,
        foundSocialProfiles: {},
      };

      io.to(roomCode).emit('detective_started', detectiveGames[roomCode]);
      io.to(roomCode).emit('detective_game_updated', {
        gameState: detectiveGames[roomCode],
        logMessage: '🚀 تم بدء التحقيق!',
        logType: 'success'
      });
    });

    // =============================================
    // 4. المحرك الرئيسي
    // =============================================
    socket.on('detective_action_submit', ({ roomCode, playerId, actionType, payload }) => {
      const game = detectiveGames[roomCode];
      if (!game) return;

      const player = game.players.find(p => p.id === playerId) || { name: 'محقق' };
      let logMessage = '';
      let logType = 'info';

      switch (actionType) {
        case 'SEARCH':
          if (payload.resultData) {
            game.lastSearchResults = payload.resultData;
            logMessage = `🔍 [${player.name}] بحث عن مصطلح!`;
            logType = 'info';
          } else {
            game.lastSearchResults = { results: null };
          }
          break;

        case 'UPDATE_STATE_VALUE':
          if (payload.targetKey) {
            game[payload.targetKey] = payload.value;
          }
          break;

        case 'UPDATE_STATE_ARRAY':
          if (payload.targetKey && payload.value) {
            if (!game[payload.targetKey]) game[payload.targetKey] = [];
            if (!game[payload.targetKey].includes(payload.value)) {
              game[payload.targetKey].push(payload.value);
            }
          }
          break;

        case 'EMAIL_CRACK_SUCCESS':
          game.emailCracked = true;
          logMessage = `🔓 [${player.name}] كسر حماية البريد!`;
          logType = 'success';
          break;

        case 'RESOLVE_CASE':
          game.completed = true;
          logMessage = `🎯 [${player.name}] حل القضية!`;
          logType = 'resolved';
          break;

        case 'RESET_EXTRACTED_DATA':
          game.extractedDocs = [];
          game.decryptedImages = [];
          game.decryptedVideos = [];
          game.decryptedDocs = [];
          game.decryptedMessages = [];
          game.encryptedFolderUnlocked = false;
          game.extractedEncryptedFolder = false;
          logMessage = `🔌 [${player.name}] قطع الاتصال.`;
          logType = 'info';
          break;

        default:
          break;
      }

      io.to(roomCode).emit('detective_game_updated', {
        gameState: game,
        logMessage,
        logType
      });
    });

    // =============================================
    // 5. المزامنة العامة
    // =============================================
    socket.on('custom_sync', ({ roomCode, type, data }) => {
      const game = detectiveGames[roomCode];
      if (!game) return;

      switch (type) {
        case 'sync_report_opened':
          game.hasOpenedReport = true;
          break;
        case 'unlock_location':
          if (!game.unlockedLocations) game.unlockedLocations = [];
          if (data?.locKey && !game.unlockedLocations.includes(data.locKey)) {
            game.unlockedLocations.push(data.locKey);
          }
          break;
        case 'sync_location_select':
          game.selectedLocation = data?.locKey || '';
          break;
        case 'sync_social_profile':
          if (data?.name) {
            game.foundSocialProfiles[data.name] = data;
          }
          break;
        case 'sync_comms':
          if (!game.commsHistory) game.commsHistory = [];
          game.commsHistory.push(data);
          break;
        case 'sync_system_hacked':
          if (!game.hackedSystems) game.hackedSystems = [];
          if (data?.sysKey && !game.hackedSystems.includes(data.sysKey)) {
            game.hackedSystems.push(data.sysKey);
          }
          break;
        default:
          break;
      }

      io.to(roomCode).emit('custom_sync', { type, data });
      io.to(roomCode).emit('detective_game_updated', {
        gameState: game,
        logMessage: getSyncLogMessage(type, data),
        logType: 'discovery'
      });
    });

    // =============================================
    // 6. مزامنة الملفات المفككة
    // =============================================
    socket.on('sync_decrypted_data', ({ roomCode, data }) => {
      const game = detectiveGames[roomCode];
      if (!game) return;

      game.decryptedImages = data.decryptedImages || [];
      game.decryptedVideos = data.decryptedVideos || [];
      game.decryptedDocs = data.decryptedDocs || [];
      game.decryptedMessages = data.decryptedMessages || [];
      game.encryptedFolderUnlocked = data.encryptedFolderUnlocked || false;
      game.extractedEncryptedFolder = data.extractedEncryptedFolder || false;
      game.discoveredPhones = data.discoveredPhones || false;
      game.discoveredAtms = data.discoveredAtms || false;
      game.discoveredCameras = data.discoveredCameras || false;

      io.to(roomCode).emit('sync_decrypted_data', {
        decryptedImages: game.decryptedImages,
        decryptedVideos: game.decryptedVideos,
        decryptedDocs: game.decryptedDocs,
        decryptedMessages: game.decryptedMessages,
        encryptedFolderUnlocked: game.encryptedFolderUnlocked,
        extractedEncryptedFolder: game.extractedEncryptedFolder,
        discoveredPhones: game.discoveredPhones,
        discoveredAtms: game.discoveredAtms,
        discoveredCameras: game.discoveredCameras
      });

      io.to(roomCode).emit('detective_game_updated', {
        gameState: game,
        logMessage: `🔓 تم تحديث الملفات المفككة.`,
        logType: 'info'
      });
    });

    // =============================================
    // 7. استقبال إجابة اللاعب
    // =============================================
    socket.on('submit_case_answer', ({ roomCode, playerId, answer }) => {
      const game = detectiveGames[roomCode];
      if (!game) return;

      if (!game.playerAnswers) game.playerAnswers = {};
      game.playerAnswers[playerId] = answer;

      const correctCulprits = game.correctCulprits || [];
      const questions = game.closureQuestions || {};

      // ── normalize ──
      const normalize = str => str.toLowerCase().trim()
        .replace(/\s+/g, '')
        .replace(/،/g, '')
        .replace(/,/g, '');

      // ── تحقق من المتهمين دايماً بنفس المنطق ──
      const culpritsAnswer = answer['culprits'] || '';
      const culpritsList = typeof culpritsAnswer === 'string'
        ? culpritsAnswer.split(/[,،]/).map(s => s.trim()).filter(Boolean)
        : culpritsAnswer;

      const culpritsCorrect =
        culpritsList.length === correctCulprits.length &&
        culpritsList.every(c =>
          correctCulprits.some(cc =>
            normalize(cc).includes(normalize(c)) ||
            normalize(c).includes(normalize(cc))
          )
        );

      // ── تحقق من باقي الأسئلة ديناميكياً ──
      let score = culpritsCorrect ? 1 : 0;
      const breakdown = [];

      // المتهمون أول حاجة في الـ breakdown
      breakdown.push({
        label: 'المتهمون',
        correct: culpritsCorrect,
        playerAnswer: culpritsList.join('، ') || '—',
        correctAnswer: correctCulprits.join('، ')
      });

      // باقي الأسئلة من closureQuestions — بس مش culprits لأنه اتعمل فوق
      Object.entries(questions).forEach(([key, q]) => {
        if (key === 'culprits') return; // اتعمل فوق

        const playerAnswer = (answer[key] || '').toLowerCase();
        const matched = q.keywords.some(k => playerAnswer.includes(k.toLowerCase()));
        if (matched) score++;

        breakdown.push({
          label: q.label,
          correct: matched,
          playerAnswer: answer[key] || '—',
          correctAnswer: q.keywords.slice(0, 3).join(' / ')
        });
      });

      const totalQuestions = Object.keys(questions).length;
      const isCorrect = score === totalQuestions;

      const totalPlayers = game.players.length;
      const submittedCount = Object.keys(game.playerAnswers).length;
      const allSubmitted = totalPlayers > 0 && submittedCount === totalPlayers;
      game.allPlayersSubmitted = allSubmitted;

      socket.emit('case_answer_result', {
        isCorrect,
        score,
        correctAnswer: {
          culprits: correctCulprits,
          motive: game.correctMotive || '',
          summary: game.solutionSummary || '',
          breakdown
        },
        allSubmitted
      });

      io.to(roomCode).emit('detective_game_updated', {
        gameState: game,
        logMessage: `📋 [${game.players.find(p => p.id === playerId)?.name || 'محقق'}] قدم إجابته — النقاط: ${score}/${totalQuestions}`,
        logType: isCorrect ? 'success' : 'error'
      });
    });

    // =============================================
    // 8. طلب قضية جديدة
    // =============================================
    socket.on('request_new_case', ({ roomCode }) => {
      if (detectiveGames[roomCode]) {
        const allCases = ['case_murad_01', 'case_palace_02', 'case_ship_03', 'case_writer_04', 'case_museum_05', 'case_artist_06', 'case_interpreter_07', 'case_coldcase_08', 'case_plane_9', 'case_witness_10', 'case_judge_11', 'case_hotel_12', 'case_memoirs_13'];
        const currentCase = detectiveGames[roomCode].caseId;
        const availableCases = allCases.filter(c => c !== currentCase);
        const nextCase = availableCases.length > 0
          ? availableCases[Math.floor(Math.random() * availableCases.length)]
          : allCases[Math.floor(Math.random() * allCases.length)];

        const caseData = casesDatabase[nextCase];

        detectiveGames[roomCode] = {
          ...detectiveGames[roomCode],
          caseId: nextCase,
          completed: false,
          decryptedImages: [],
          decryptedVideos: [],
          decryptedDocs: [],
          decryptedMessages: [],
          encryptedFolderUnlocked: false,
          extractedEncryptedFolder: false,
          discoveredPhones: false,
          discoveredAtms: false,
          discoveredCameras: false,
          playerAnswers: {},
          allPlayersSubmitted: false,
          correctCulprits: caseData?.correctCulprits || [],
          correctMotive: caseData?.correctMotive || '',
          solutionSummary: caseData?.solutionSummary || '',
          closureQuestions: caseData?.closureQuestions || {},
        };

        io.to(roomCode).emit('trigger_case_loading');
        io.to(roomCode).emit('detective_game_updated', {
          gameState: detectiveGames[roomCode],
          logMessage: `📡 تم تهيئة القضية الجديدة: ${nextCase}`,
          logType: 'system'
        });
      }
    });

    // =============================================
    // 9. دالة مساعدة
    // =============================================
    function getSyncLogMessage(type, data) {
      switch (type) {
        case 'sync_report_opened': return '📑 تم فتح المحضر.';
        case 'unlock_location': return `🗺️ تم فتح موقع: ${data?.locName || ''}`;
        case 'sync_location_select': return `🔬 فحص موقع: ${data?.locName || ''}`;
        case 'sync_social_profile': return `👤 رصد حساب: ${data?.name || ''}`;
        case 'sync_comms': return `📡 بث اتصال جديد.`;
        case 'sync_system_hacked': return `⚡ اختراق خادم: ${data?.sysName || ''}`;
        default: return '🔄 تحديث في النظام.';
      }
    }






// فحص الفوز بالشبكة


  // ===== EXISTING QUIZ EVENTS =====
  socket.on('buzz', ({ roomCode, playerId }) => {
    updatePlayerActivity(socket.id);
    if (rooms[roomCode]) {
      rooms[roomCode].activePlayer = playerId;
      rooms[roomCode].buzzerLocked = true;
      io.to(roomCode).emit('player_buzzed', playerId);
    }
  });

  socket.on('reset_buzzer', (roomCode) => {
    updatePlayerActivity(socket.id);
    if (rooms[roomCode]) {
      rooms[roomCode].activePlayer = null;
      rooms[roomCode].buzzerLocked = false;
      io.to(roomCode).emit('reset_buzzer');
    }
  });

  socket.on('update_score', ({ roomCode, playerId, change }) => {
    updatePlayerActivity(socket.id);
    if (rooms[roomCode]) {
      const player = rooms[roomCode].players.find(p => p.id === playerId);
      if (player) {
        player.score += change;
        io.to(roomCode).emit('update_score', player);
      }
    }
  });

  socket.on('change_question', ({ roomCode, question }) => {
    updatePlayerActivity(socket.id);
    if (rooms[roomCode]) {
      rooms[roomCode].currentQuestion = question;
      io.to(roomCode).emit('question_changed', question);
    }
  });

  socket.on('end_game', (roomCode) => {
    updatePlayerActivity(socket.id);
    if (rooms[roomCode]) {
      io.to(roomCode).emit('game_ended');
    }
  });

  socket.on('leave_room', ({ roomCode, playerId }) => {
    updatePlayerActivity(socket.id);
    if (!rooms[roomCode]) return;

    rooms[roomCode].players = rooms[roomCode].players.filter(p => p.id !== playerId);

    // ✅ لو اللي خرج هو الأدمن → أول لاعب باقي يبقى الأدمن (قبل ما نبعت update_players)
    ensureRoomAdmin(roomCode);

    io.to(roomCode).emit('player_left', playerId);
    io.to(roomCode).emit('update_players', rooms[roomCode].players);

    if (rooms[roomCode].players.length === 0) {
      if (rooms[roomCode].timerInterval) clearInterval(rooms[roomCode].timerInterval);
      movieTTT.stopTimer(roomCode);
      delete rooms[roomCode];
    } else {
      // ✅ لعبة الجاسوس: اللاعب اللي خرج يتعمل له skip (بعد update_players عشان الكلاينت يستقبله الأول)
      refreshSpyRound(io, rooms, roomCode);
    }
  });

  socket.on('play_audio', (roomCode) => {
    console.log('🖥️ [SERVER] received play_audio for room:', roomCode);
    updatePlayerActivity(socket.id);
    io.to(roomCode).emit('play_audio');
  });

  socket.on('pause_audio', (roomCode) => {
    console.log('🖥️ [SERVER] received pause_audio for room:', roomCode);
    updatePlayerActivity(socket.id);
    io.to(roomCode).emit('pause_audio');
  });

  socket.on('continue_audio', (roomCode, time) => {
    updatePlayerActivity(socket.id);
    io.to(roomCode).emit('continue_audio', time);
  });

  // ----- TIMER (authoritative on server) -----
  socket.on('timer_update', ({ roomCode, seconds, running }) => {
    updatePlayerActivity(socket.id);
    const room = rooms[roomCode];
    if (!room) return;

    // Clear any existing timer interval
    if (room.timerInterval) {
      clearInterval(room.timerInterval);
      room.timerInterval = null;
    }

    room.timerSeconds = seconds;
    room.timerRunning = running;

    // Broadcast immediately
    io.to(roomCode).emit('timer_sync', { seconds, running });

    // If running, start server‑side tick
    if (running) {
      room.timerInterval = setInterval(() => {
        room.timerSeconds += 1;
        io.to(roomCode).emit('timer_sync', {
          seconds: room.timerSeconds,
          running: true
        });
      }, 1000);
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);

    delete playerActivity[socket.id];

    let roomCode = socket.data?.roomCode;
    const playerId = socket.data?.playerId;

    // ✅ الأدمن اللي عمل create_room مفيش له socket.data (بيتحط بس في join_room)،
    //    فبندوّر على الغرفة اللي فيها اللاعب ده بالـ socketId
    if (!roomCode || !rooms[roomCode]) {
      roomCode = Object.keys(rooms).find(code =>
        rooms[code].players?.some(p => p.socketId === socket.id)
      );
    }

    if (!roomCode || !rooms[roomCode]) return;

    // لو السوكيت ده كان الأدمن، نشيله من players
    const adminPlayer = rooms[roomCode].players.find(p => p.socketId === socket.id);
    if (adminPlayer) {
      rooms[roomCode].players = rooms[roomCode].players.filter(p => p.socketId !== socket.id);
      console.log(`❌ ${adminPlayer.name} disconnected from room ${roomCode}`);
    } else if (playerId) {
      const player = rooms[roomCode].players.find(p => p.id === playerId);
      if (player) {
        rooms[roomCode].players = rooms[roomCode].players.filter(p => p.id !== playerId);
        console.log(`❌ ${player.name} disconnected from room ${roomCode}`);
      }
    }

    // تعيين أدمن جديد لو الأدمن القديم خرج وباقي لاعبين
    ensureRoomAdmin(roomCode);

    if (rooms[roomCode].players.length === 0) {
      if (rooms[roomCode].timerInterval) clearInterval(rooms[roomCode].timerInterval);
      movieTTT.stopTimer(roomCode);
      delete rooms[roomCode];
      console.log(`🏠 Room ${roomCode} closed (no players)`);
    } else {
      io.to(roomCode).emit('update_players', rooms[roomCode].players);
      // ✅ لعبة الجاسوس: اللاعب اللي فصل يتعمل له skip (بعد update_players عشان الكلاينت يستقبله الأول)
      refreshSpyRound(io, rooms, roomCode);
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`🃏 Card game system ready!`);
  console.log(`📸 Random photos system ready!`);
  console.log(`🖊️ Whiteboard system ready!`);
  // console.log(`🎲 Dice system ready with ${gameCategories.length} categories!`);
  console.log(`🖼️ Whoami (unique photos) system ready!`);
  console.log(`🕵️ Spy (personalised words) system ready!`);
});