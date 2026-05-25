import React, { useState, useEffect } from 'react';
import { Shield, Terminal, Users, Play, Trophy, Cpu, Plus, Send, RefreshCw, Key, ShieldAlert } from 'lucide-react';
import { PlayerScore, Lobby } from './types';
import CommandHeader from './components/CommandHeader';
import LeaderboardView from './components/LeaderboardView';
import ActiveLobby from './components/ActiveLobby';
import SoloGameView from './components/SoloGameView';
import MultiplayerGameView from './components/MultiplayerGameView';

export default function App() {
  // Global Session State
  const [playerName, setPlayerName] = useState<string>(() => {
    return localStorage.getItem('os_sec_player_name') || '';
  });
  const [nameInput, setNameInput] = useState(playerName);
  const [isNameRegistered, setIsNameRegistered] = useState(!!playerName);

  // Layout screens: 'menu' | 'solo' | 'lobby-wait' | 'multiplayer-play'
  const [currentScreen, setCurrentScreen] = useState<'menu' | 'solo' | 'lobby-wait' | 'multiplayer-play'>('menu');

  // Server Entities
  const [leaderboard, setLeaderboard] = useState<PlayerScore[]>([]);
  const [lobbies, setLobbies] = useState<Lobby[]>([]);
  const [activeLobby, setActiveLobby] = useState<Lobby | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string>('');

  // Creation state
  const [roomNameInput, setRoomNameInput] = useState('');
  const [maxPlayersInput, setMaxPlayersInput] = useState(4);

  // Status flags
  const [isLoadingScores, setIsLoadingScores] = useState(false);
  const [isLoadingLobbies, setIsLoadingLobbies] = useState(false);
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [isSubmittingSoloScore, setIsSubmittingSoloScore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 1. Initial Data Fetching
  const fetchLeaderboard = async () => {
    setIsLoadingScores(true);
    try {
      const response = await fetch('/api/leaderboard');
      const data = await response.json();
      if (data.success) {
        setLeaderboard(data.leaderboard);
      }
    } catch (err) {
      console.error('Error contacting database for scores:', err);
    } finally {
      setIsLoadingScores(false);
    }
  };

  const fetchLobbies = async () => {
    setIsLoadingLobbies(true);
    try {
      const response = await fetch('/api/lobbies');
      const data = await response.json();
      if (data.success) {
        setLobbies(data.lobbies);
      }
    } catch (err) {
      console.error('Error fetching lobbies list:', err);
    } finally {
      setIsLoadingLobbies(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
    fetchLobbies();
  }, []);

  // 2. Poll and Sync Active Lobby Server side state (Lobby status & Concurrent players)
  useEffect(() => {
    if (!activeLobby || !myPlayerId) return;

    let isSubscribed = true;
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/lobbies/poll/${activeLobby.id}/${myPlayerId}`);
        if (!response.ok) {
          throw new Error('Room expired or deleted.');
        }

        const data = await response.json();
        if (data.success && isSubscribed) {
          const lobbyData: Lobby = data.lobby;
          setActiveLobby(lobbyData);

          // Trigger screen state migrations based on synchronized backend room state
          if (lobbyData.status === 'active' && currentScreen === 'lobby-wait') {
            setCurrentScreen('multiplayer-play');
          }
        }
      } catch (err: any) {
        console.error('Lobby polling alert:', err);
        if (isSubscribed) {
          setErrorMessage('La sala ha sido clausurada o expiró por inctividad.');
          handleLeaveLobby();
        }
      }
    }, 2000);

    return () => {
      isSubscribed = false;
      clearInterval(pollInterval);
    };
  }, [activeLobby, myPlayerId, currentScreen]);

  // Actions
  const handleRegisterName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim().slice(0, 18);
    if (!cleanName) {
      setErrorMessage('Por favor, ingresa un nombre válido.');
      return;
    }

    setPlayerName(cleanName);
    localStorage.setItem('os_sec_player_name', cleanName);
    setIsNameRegistered(true);
    setErrorMessage(null);
  };

  const handleCreateLobby = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName) return;

    const title = roomNameInput.trim() || `CyberSec Lb_${playerName.slice(0, 5)}`;
    setIsCreatingRoom(true);

    try {
      const response = await fetch('/api/lobbies/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomName: title,
          creatorName: playerName,
          maxPlayers: maxPlayersInput
        })
      });

      const data = await response.json();
      if (data.success) {
        setActiveLobby(data.lobby);
        setMyPlayerId(data.playerId);
        setCurrentScreen('lobby-wait');
        setRoomNameInput('');
        fetchLobbies();
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al crear la sala multijugador.');
    } finally {
      setIsCreatingRoom(false);
    }
  };

  const handleJoinLobby = async (lobbyId: string) => {
    if (!playerName) {
      setErrorMessage('Primero registra tu nombre para ingresar en combate.');
      return;
    }

    try {
      const response = await fetch('/api/lobbies/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lobbyId,
          name: playerName
        })
      });

      const data = await response.json();
      if (data.success) {
        setActiveLobby(data.lobby);
        setMyPlayerId(data.playerId);
        setCurrentScreen('lobby-wait');
        setErrorMessage(null);
        fetchLobbies();
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'No se pudo unirse a la sala.');
    }
  };

  const handleReadyToggle = async (isReady: boolean) => {
    if (!activeLobby || !myPlayerId) return;

    try {
      const response = await fetch('/api/lobbies/ready', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lobbyId: activeLobby.id,
          playerId: myPlayerId,
          isReady
        })
      });

      const data = await response.json();
      if (data.success) {
        setActiveLobby(data.lobby);
      }
    } catch (err) {
      console.error('Error syncing ready state:', err);
    }
  };

  const handleLeaveLobby = () => {
    setActiveLobby(null);
    setMyPlayerId('');
    setCurrentScreen('menu');
    fetchLobbies();
  };

  const handleLaunchSoloGame = () => {
    if (!playerName) {
      setErrorMessage('Ingresa tu identificador militar/académico para iniciar la campaña.');
      return;
    }
    setCurrentScreen('solo');
    setErrorMessage(null);
  };

  const submitSoloScoreToLeaderboard = async (finalScore: number, correctCount: number) => {
    setIsSubmittingSoloScore(true);
    let level = 'Iniciado';
    if (correctCount >= 10) level = 'SYSADMIN SUPREMO';
    else if (correctCount >= 7) level = 'KERNEL WARDEN';

    try {
      const response = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: playerName,
          score: finalScore,
          questionsAnswered: 12, // Match size of questions pool
          correctAnswers: correctCount,
          levelReached: level
        })
      });

      const data = await response.json();
      if (data.success) {
        fetchLeaderboard();
        setCurrentScreen('menu');
      }
    } catch (err) {
      console.error('Error submitting core score record:', err);
    } finally {
      setIsSubmittingSoloScore(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cyber-black text-slate-100 selection:bg-cyber-cyan/30">
      
      {/* Dynamic Top Navigation Header */}
      <CommandHeader 
        playerName={isNameRegistered ? playerName : undefined} 
        activeLobbyName={activeLobby ? activeLobby.name : undefined}
      />

      <main className="flex-1 py-8 px-4 sm:px-6 relative">
        
        {/* Error Notification Alert */}
        {errorMessage && (
          <div className="max-w-4xl mx-auto mb-6 p-4 rounded-lg bg-cyber-red/15 border border-cyber-red text-cyber-red font-mono text-xs flex justify-between items-center animate-fade-in">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4.5 h-4.5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button 
              onClick={() => setErrorMessage(null)} 
              className="px-2 py-0.5 rounded bg-cyber-red/20 hover:bg-cyber-red/40 text-cyber-red text-[11px] font-bold cursor-pointer"
            >
              OK
            </button>
          </div>
        )}

        {/* -------------------- MAIN DASHBOARD MENU -------------------- */}
        {currentScreen === 'menu' && (
          <div className="max-w-7xl mx-auto">
            
            {/* Intro Welcome Card */}
            <div className="text-center mb-10 max-w-2xl mx-auto">
              <span className="px-3 py-1 bg-cyber-cyan/10 border border-cyber-cyan/45 text-cyber-cyan text-xs font-mono font-bold rounded-full uppercase tracking-wider">
                Academia Táctica de Ciberdefensa
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold uppercase mt-3 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-slate-100 to-cyber-cyan">
                Seguridad en Sistemas Operativos
              </h2>
              <p className="text-slate-400 text-sm sm:text-base font-mono mt-3 leading-relaxed">
                Ejecuta misiones tácticas, defiende al kernel virtual contra ataques reales y demuestra tu destreza técnica en tiempo real.
              </p>
            </div>

            {/* Main Menu Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: Player Registry & Modes Form */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* 1. Name Registry */}
                <div className="bg-cyber-dark/80 border border-slate-800 rounded-xl p-5 sm:p-6 shadow-lg">
                  <h3 className="text-base font-bold uppercase tracking-wider text-slate-200 mb-4 flex items-center gap-2 font-sans">
                    <Key className="w-5 h-5 text-cyber-cyan" /> 1. Registro de Defensor
                  </h3>

                  {!isNameRegistered ? (
                    <form onSubmit={handleRegisterName} className="flex flex-col sm:flex-row gap-3">
                      <input
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="Ingresa tu clave/nombre (ej. SysWarden)"
                        maxLength={18}
                        className="flex-1 bg-cyber-black/70 border border-slate-700/60 rounded-lg px-4 py-3 text-sm text-slate-100 font-mono placeholder:text-slate-500 focus:outline-none focus:border-cyber-cyan transition"
                        type="text"
                      />
                      <button
                        type="submit"
                        className="bg-cyber-cyan text-cyber-black hover:bg-cyan-400 font-bold font-mono px-6 py-3 rounded-lg transition-all cursor-pointer text-xs sm:text-sm shadow-md hover:shadow-cyan-500/20"
                      >
                        REGISTRAR
                      </button>
                    </form>
                  ) : (
                    <div className="flex justify-between items-center p-3 rounded-lg bg-cyber-cyan/5 border border-cyber-cyan/30">
                      <div className="font-mono text-sm">
                        <span className="text-slate-400">OPERADOR AUTENTICADO:</span>
                        <span className="text-cyber-cyan font-bold block text-base uppercase animate-pulse">{playerName}</span>
                      </div>
                      <button
                        onClick={() => setIsNameRegistered(false)}
                        className="text-xs font-mono text-slate-400 hover:text-cyber-red underline cursor-pointer"
                        type="button"
                      >
                        Cambiar Nombre
                      </button>
                    </div>
                  )}
                </div>

                {/* 2. Game Modes Launch Area */}
                {isNameRegistered && (
                  <div className="space-y-6 animate-fade-in">
                    
                    {/* Solo Mission launcher */}
                    <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-5 sm:p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-radial-at-t from-[#111c33] to-[#0a0f1d]">
                      <div>
                        <span className="text-[10px] font-mono text-cyber-cyan font-bold tracking-widest block uppercase">DIAGNÓSTICO OFFLINE</span>
                        <h4 className="text-lg font-bold text-slate-100 uppercase mt-0.5">Campáña en Solitario</h4>
                        <p className="text-xs text-slate-400 leading-relaxed font-mono mt-1.5 max-w-md">
                          Enfréntate a una prueba técnica rigurosa de 12 preguntas que auditan permisos, buffer overflows, kernel parches y control de accesos.
                        </p>
                      </div>
                      <button
                        onClick={handleLaunchSoloGame}
                        className="bg-cyber-cyan text-cyber-black hover:bg-cyan-400 font-extrabold font-mono text-xs sm:text-sm px-6 py-3.5 rounded-lg cursor-pointer transition flex items-center justify-center gap-1.5 shrink-0 self-start sm:self-center shadow-lg"
                        type="button"
                      >
                        <Play className="w-4 h-4" /> INICIAR CAMPAÑA
                      </button>
                    </div>

                    {/* Multiplayer Section */}
                    <div className="bg-cyber-dark/80 border border-slate-800 rounded-xl p-5 sm:p-6 shadow-md">
                      <div className="border-b border-slate-800 pb-3 mb-5">
                        <span className="text-[10px] font-mono text-cyber-green font-bold tracking-widest block uppercase">CONEXIÓN SIMULTÁNEA EN RED</span>
                        <h4 className="text-lg font-bold text-slate-100 uppercase mt-0.5 flex items-center gap-1.5">
                          <Users className="w-5 h-5 text-cyber-green" /> Batalla de Coder-Defenders
                        </h4>
                      </div>

                      {/* Create room sub-form */}
                      <form onSubmit={handleCreateLobby} className="p-4 rounded-lg bg-slate-950/60 border border-slate-850 space-y-4 mb-6">
                        <span className="text-xs font-semibold font-mono text-slate-400 block uppercase tracking-wide">
                          CREAR NUEVA SALA DE COMBATE:
                        </span>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] font-mono text-slate-500 block mb-1">CÓDIGO/NOMBRE SALA</label>
                            <input
                              value={roomNameInput}
                              onChange={(e) => setRoomNameInput(e.target.value)}
                              placeholder="Ej. Sala Hackers Delta"
                              className="w-full bg-cyber-black/80 border border-slate-700/50 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyber-green"
                              type="text"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-mono text-slate-500 block mb-1">CAPACIDAD DE JUGADORES</label>
                            <select
                              value={maxPlayersInput}
                              onChange={(e) => setMaxPlayersInput(Number(e.target.value))}
                              className="w-full bg-cyber-black/80 border border-slate-700/50 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyber-green"
                            >
                              <option value={2}>2 Defensores (Guerra Rápida)</option>
                              <option value={4}>4 Defensores (Estándar)</option>
                              <option value={6}>6 Defensores (Academia Completa)</option>
                              <option value={8}>8 Defensores (Simultáneo Máximo)</option>
                            </select>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isCreatingRoom}
                          className="w-full py-2.5 bg-cyber-green/15 hover:bg-cyber-green text-cyber-green hover:text-cyber-black font-mono font-bold text-xs rounded-lg transition border border-cyber-green/35 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                        >
                          <Plus className="w-4 h-4" />
                          {isCreatingRoom ? 'CREANDO ENLACE...' : 'CREAR SALA MULTIJUGADOR'}
                        </button>
                      </form>

                      {/* Live Rooms List */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs font-mono">
                          <span className="font-semibold text-slate-400 uppercase tracking-wide">
                            SALAS ABIERTAS ACTUAlMENTE:
                          </span>
                          <button
                            onClick={fetchLobbies}
                            disabled={isLoadingLobbies}
                            className="p-1 px-2.5 rounded bg-slate-900 border border-slate-800 hover:text-cyber-green cursor-pointer text-[10px] flex items-center gap-1.5 text-slate-400"
                            type="button"
                          >
                            <RefreshCw className={`w-3 h-3 ${isLoadingLobbies ? 'animate-spin' : ''}`} />
                            Buscar salas
                          </button>
                        </div>

                        {lobbies.length === 0 ? (
                          <div className="p-4 rounded-lg border border-dashed border-slate-800 bg-slate-950/35 text-center">
                            <p className="text-xs font-mono text-slate-500">No hay salas abiertas en la red en este microsegundo.</p>
                            <p className="text-[10px] font-mono text-cyber-cyan mt-1">¡Utiliza el formulario de arriba y convoca a tus compañeros creando la tuya!</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {lobbies.map(l => (
                              <div
                                key={l.id}
                                className="p-3.5 rounded-lg border border-slate-800 bg-slate-950/40 flex justify-between items-center hover:border-slate-700 transition"
                              >
                                <div className="font-mono text-xs">
                                  <span className="font-bold text-slate-200 block text-sm uppercase">{l.name}</span>
                                  <div className="flex items-center gap-2 mt-1 text-slate-500 text-[10px]">
                                    <span>CÓDIGO: {l.id}</span>
                                    <span>•</span>
                                    <span>CONCURRENCIA: {l.players.length}/{l.maxPlayers}</span>
                                  </div>
                                </div>

                                <button
                                  onClick={() => handleJoinLobby(l.id)}
                                  disabled={l.status !== 'waiting' || l.players.length >= l.maxPlayers}
                                  className="px-4 py-2 bg-cyber-green/10 hover:bg-cyber-green text-cyber-green hover:text-cyber-black text-xs font-mono font-bold rounded border border-cyber-green/30 cursor-pointer transition disabled:opacity-35 disabled:cursor-not-allowed shrink-0"
                                  type="button"
                                >
                                  {l.status !== 'waiting'
                                    ? 'CORRIENDO'
                                    : l.players.length >= l.maxPlayers
                                    ? 'CUBIERTO'
                                    : 'UNIRSE >'}
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Global Leaderboard View */}
              <div className="lg:col-span-5">
                <LeaderboardView
                  leaderboard={leaderboard}
                  onRefresh={fetchLeaderboard}
                  isLoading={isLoadingScores}
                />
              </div>

            </div>
          </div>
        )}

        {/* -------------------- SOLO GAME SCREEN -------------------- */}
        {currentScreen === 'solo' && (
          <SoloGameView
            playerName={playerName}
            onBackToMenu={() => setCurrentScreen('menu')}
            onSubmitScore={submitSoloScoreToLeaderboard}
            isSubmittingScore={isSubmittingSoloScore}
          />
        )}

        {/* -------------------- MULTIPLAYER WAITING SCREEN -------------------- */}
        {currentScreen === 'lobby-wait' && activeLobby && (
          <ActiveLobby
            lobbyId={activeLobby.id}
            playerId={myPlayerId}
            lobby={activeLobby}
            onLeave={handleLeaveLobby}
            onRefresh={fetchLobbies}
            onReady={handleReadyToggle}
          />
        )}

        {/* -------------------- MULTIPLAYER LIVE GAME SCREEN -------------------- */}
        {currentScreen === 'multiplayer-play' && activeLobby && (
          <MultiplayerGameView
            lobbyId={activeLobby.id}
            playerId={myPlayerId}
            lobby={activeLobby}
            onLeave={handleLeaveLobby}
            onRefresh={fetchLobbies}
          />
        )}

      </main>

      {/* Persistent System Footer */}
      <footer className="border-t border-slate-900 bg-cyber-black/95 py-6 mt-16 text-center text-xs font-mono text-slate-600">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="flex items-center gap-1.5 justify-center">
            <Shield className="w-4 h-4 text-cyber-cyan" /> OS Security Defender &copy; 2026. Todos los derechos reservados.
          </p>
          <p className="text-[10px] text-slate-500">
            Node.js Dynamic Framework • Criptografía de Kernel • Gemini AI Verified
          </p>
        </div>
      </footer>
    </div>
  );
}
