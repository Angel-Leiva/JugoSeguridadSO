import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { PlayerScore, Lobby, MultiplayerPlayer } from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Load dynamic configuration from environment
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Initialize Gemini SDK with named parameters & telemetry headers
let ai: GoogleGenAI | null = null;
if (GEMINI_API_KEY && GEMINI_API_KEY !== 'MY_GEMINI_API_KEY' && GEMINI_API_KEY.trim() !== '') {
  console.log('Gemini API Key detected. Initializing AI service...');
  ai = new GoogleGenAI({
    apiKey: GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.log('No valid GEMINI_API_KEY found. AI features will fall back to local explanations.');
}

// Lowdb-style file persistence for leaderboard
const DATA_FILE = path.join(process.cwd(), 'scores.json');

function readScores(): PlayerScore[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(content) as PlayerScore[];
    }
  } catch (err) {
    console.error('Error reading scores:', err);
  }
  return [
    { name: 'SysAdmin_Alpha', score: 1850, questionsAnswered: 12, correctAnswers: 11, levelReached: 'Completado', timestamp: new Date(Date.now() - 3600000 * 2).toISOString() },
    { name: 'Kernel_Guru', score: 1600, questionsAnswered: 12, correctAnswers: 10, levelReached: 'Nivel 10', timestamp: new Date(Date.now() - 3600000 * 5).toISOString() },
    { name: 'RootDefender', score: 1450, questionsAnswered: 12, correctAnswers: 9, levelReached: 'Nivel 9', timestamp: new Date(Date.now() - 3600000 * 24).toISOString() },
    { name: 'SecOps_Pro', score: 1200, questionsAnswered: 12, correctAnswers: 8, levelReached: 'Nivel 8', timestamp: new Date(Date.now() - 3600000 * 48).toISOString() }
  ];
}

function saveScores(scores: PlayerScore[]) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(scores, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving scores:', err);
  }
}

// In-Memory Real-time Lobbies State for simultaneous multiplayer gameplay
let lobbies: Lobby[] = [];

// Helper to cleanup stale lobbies (older than 2 hours or finished)
function cleanupLobbies() {
  const twoHoursAgo = Date.now() - 7200000;
  lobbies = lobbies.filter(l => {
    const createdTime = new Date(l.createdAt).getTime();
    return createdTime > twoHoursAgo && l.status !== 'finished';
  });
}

// API Routes
// 1. Leaderboard API
app.get('/api/leaderboard', (req, res) => {
  const scores = readScores();
  // Sort descending by score
  const sorted = [...scores].sort((a, b) => b.score - a.score);
  res.json({ success: true, leaderboard: sorted });
});

app.post('/api/leaderboard', (req, res) => {
  const { name, score, questionsAnswered, correctAnswers, levelReached } = req.body;
  
  if (!name || typeof score !== 'number') {
    return res.status(400).json({ success: false, error: 'Información de participante incompleta.' });
  }

  const scores = readScores();
  const newEntry: PlayerScore = {
    name: name.trim().slice(0, 24) || 'Anónimo',
    score,
    questionsAnswered: questionsAnswered || 0,
    correctAnswers: correctAnswers || 0,
    levelReached: levelReached || 'Completado',
    timestamp: new Date().toISOString()
  };

  scores.push(newEntry);
  saveScores(scores);

  res.json({ success: true, entry: newEntry });
});

// 2. Multiplayer Lobbies API
app.get('/api/lobbies', (req, res) => {
  cleanupLobbies();
  // Return list of available/active rooms
  res.json({ success: true, lobbies });
});

app.post('/api/lobbies/create', (req, res) => {
  const { roomName, creatorName, maxPlayers } = req.body;
  if (!roomName || !creatorName) {
    return res.status(400).json({ success: false, error: 'Falta nombre de sala o creador.' });
  }

  cleanupLobbies();

  const lobbyId = 'lobby_' + Math.random().toString(36).substring(2, 9);
  const playerId = 'player_' + Math.random().toString(36).substring(2, 9);

  const newPlayer: MultiplayerPlayer = {
    id: playerId,
    name: creatorName.trim().slice(0, 15) || 'Creador',
    score: 0,
    currentQuestionIndex: 0,
    isReady: true, // Creator ready by default
    status: 'playing'
  };

  const newLobby: Lobby = {
    id: lobbyId,
    name: roomName.trim().slice(0, 30) || 'Sala CyberSec',
    maxPlayers: Number(maxPlayers) || 4,
    status: 'waiting',
    players: [newPlayer],
    currentQuestionIds: ['perm_1', 'proc_1', 'red_1', 'malware_1', 'perm_2', 'general_1', 'malware_2', 'perm_3', 'proc_2', 'red_2', 'general_2', 'proc_3'], // Shared pool
    createdAt: new Date().toISOString(),
    timeLeft: 240 // 4 minutes of gameplay
  };

  lobbies.push(newLobby);
  res.json({ success: true, lobby: newLobby, playerId });
});

app.post('/api/lobbies/join', (req, res) => {
  const { lobbyId, name } = req.body;
  if (!lobbyId || !name) {
    return res.status(400).json({ success: false, error: 'Falta ID de sala o nombre de jugador.' });
  }

  const lobby = lobbies.find(l => l.id === lobbyId);
  if (!lobby) {
    return res.status(404).json({ success: false, error: 'La sala de juego no existe o ha expirado.' });
  }

  if (lobby.status !== 'waiting') {
    return res.status(400).json({ success: false, error: 'El juego en esta sala ya ha comenzado.' });
  }

  if (lobby.players.length >= lobby.maxPlayers) {
    return res.status(400).json({ success: false, error: 'La sala está completa.' });
  }

  // Check if redundant name
  let finalName = name.trim().slice(0, 15);
  const nameExists = lobby.players.some(p => p.name.toLowerCase() === finalName.toLowerCase());
  if (nameExists) {
    finalName = `${finalName}_${lobby.players.length + 1}`;
  }

  const playerId = 'player_' + Math.random().toString(36).substring(2, 9);
  const newPlayer: MultiplayerPlayer = {
    id: playerId,
    name: finalName || 'Infiltrado',
    score: 0,
    currentQuestionIndex: 0,
    isReady: false,
    status: 'playing'
  };

  lobby.players.push(newPlayer);
  res.json({ success: true, lobby, playerId });
});

app.post('/api/lobbies/ready', (req, res) => {
  const { lobbyId, playerId, isReady } = req.body;
  const lobby = lobbies.find(l => l.id === lobbyId);
  if (!lobby) {
    return res.status(404).json({ success: false, error: 'Sala no encontrada.' });
  }

  const player = lobby.players.find(p => p.id === playerId);
  if (!player) {
    return res.status(404).json({ success: false, error: 'Jugador no encontrado en la sala.' });
  }

  player.isReady = typeof isReady === 'boolean' ? isReady : true;

  // If all players ready, advance state to active
  const allReady = lobby.players.every(p => p.isReady);
  if (allReady && lobby.players.length >= 1) {
    lobby.status = 'active';
  }

  res.json({ success: true, lobby });
});

app.post('/api/lobbies/update-score', (req, res) => {
  const { lobbyId, playerId, score, currentQuestionIndex, status } = req.body;
  const lobby = lobbies.find(l => l.id === lobbyId);
  if (!lobby) {
    return res.status(404).json({ success: false, error: 'Sala no encontrada.' });
  }

  const player = lobby.players.find(p => p.id === playerId);
  if (!player) {
    return res.status(404).json({ success: false, error: 'Jugador no encontrado.' });
  }

  if (typeof score === 'number') player.score = score;
  if (typeof currentQuestionIndex === 'number') player.currentQuestionIndex = currentQuestionIndex;
  if (status) player.status = status;

  // Check if all players completed
  const allFinished = lobby.players.every(p => p.status === 'completed' || p.status === 'abandoned');
  if (allFinished) {
    lobby.status = 'finished';
  }

  res.json({ success: true, lobby });
});

// Timed tick helper to update active lobby timers
setInterval(() => {
  lobbies.forEach(lobby => {
    if (lobby.status === 'active') {
      if (lobby.timeLeft > 0) {
        lobby.timeLeft--;
      } else {
        lobby.status = 'finished';
        lobby.players.forEach(p => p.status = 'completed');
      }
    }
  });
}, 1000);

app.get('/api/lobbies/poll/:lobbyId/:playerId', (req, res) => {
  const { lobbyId, playerId } = req.params;
  const lobby = lobbies.find(l => l.id === lobbyId);
  if (!lobby) {
    // If finished room gets deleted, we send a simulation state as safety or 404
    return res.status(404).json({ success: false, error: 'Sala finalizada o inactiva.' });
  }

  res.json({ success: true, lobby });
});

// 3. Gemini Custom AI Cybersec Mentor Endpoint
app.post('/api/gemini/explain', async (req, res) => {
  const { scenarioName, scenarioText, selectedOption, correctAnswer, userQuery } = req.body;

  if (!scenarioName || !scenarioText) {
    return res.status(400).json({ success: false, error: 'Faltan parámetros del escenario.' });
  }

  const systemInstruction = `
    Eres "Sec-Ops Oracle", un Mentor Experto en Seguridad Informática y Sistemas Operativos. El usuario está jugando "OS Security Defender", un juego de capacitación de ciberseguridad sobre el kernel de GNU/Linux, Windows Internals, vulnerabilidades de sistemas (SUID escalación, buffer overflow, ASLR, TOCTOU, etc.).
    Respondes de forma sumamente precisa, clara y técnica pero comprensiva en ESPAÑOL, usando formato Markdown pulido.
    Usa emojis informáticos sobrios. Explica por qué la opción correcta es óptima y da buenos consejos prácticos para parchar o configurar de manera segura el sistema operativo.
  `;

  const prompt = `
    Escenario de Seguridad: "${scenarioName}"
    Descripción del Problema: "${scenarioText}"
    Opción elegida por el jugador: "${selectedOption || 'Ninguna / Sin contestar'}"
    Opción Correcta Real: "${correctAnswer}"

    Pregunta específica del jugador o duda adicional: "${userQuery || 'Por favor, explícame a fondo este concepto de seguridad y cómo resolverlo en un servidor real.'}"
  `;

  // Fallback local description if Gemini is not set up
  if (!ai) {
    console.log('Using local fallback explanation system.');
    const genericExplanation = `
### 🛡️ Explicación Local (Advisor Offline)

¡Hola, Defensor de Sistemas! Como el Asistente Remoto está en modo fuera de línea por falta de credenciales API, aquí tienes una síntesis técnica local sobre **${scenarioName}**:

1. **Análisis de Vulnerabilidad**: La situación descrita compromete directamente la soberanía del Kernel o la segregación de privilegios de usuario (DAC/MAC) del Sistema Operativo.
2. **Por qué la respuesta correcta es "${correctAnswer}"**:
   - Asegura el principio de menor privilegio (Least Privilege).
   - Impide inyecciones de código indirectas al no heredar SUID vulnerables ni interactuar con búferes no sanitizados.
3. **Pautas de Mitigación en Producción**:
   - Ejecuta auditorías constantes con herramientas como \`lynis\` o \`rkhunter\`.
   - Limita privilegios de ejecutables públicos y mantén actualizados los componentes clave con parches estables del kernel.
   - Aplica segregación estricta de variables de entorno y monitorea procesos con herramientas de auditoría corporativas (\`auditd\` en Linux).
    `;
    return res.json({ success: true, explanation: genericExplanation, mode: 'local' });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    const explanationText = response.text || 'No se pudo obtener una respuesta estructurada del Mentor AI.';
    res.json({ success: true, explanation: explanationText, mode: 'gemini' });
  } catch (error: any) {
    console.error('Gemini API execution error:', error);
    res.status(500).json({
      success: false,
      error: 'Error al contactar al Mentor AI: ' + (error.message || error)
    });
  }
});

// Setup Vite & Static Assets serving
async function setupVite() {
  if (process.env.NODE_ENV !== 'production') {
    console.log('Launching in DEVELOPMENT MODE with Vite Middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    console.log('Launching in PRODUCTION MODE. Serving static production build...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OS Security Defender active at: http://localhost:${PORT}`);
    console.log(`Local scores database: ${DATA_FILE}`);
  });
}

setupVite();
