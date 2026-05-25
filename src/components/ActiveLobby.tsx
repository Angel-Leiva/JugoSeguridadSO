import React, { useEffect, useState } from 'react';
import { Users, Check, X, LogIn, ShieldAlert, Cpu, HeartCrack, RefreshCw } from 'lucide-react';
import { Lobby, MultiplayerPlayer } from '../types';

interface ActiveLobbyProps {
  lobbyId: string;
  playerId: string;
  lobby: Lobby;
  onLeave: () => void;
  onRefresh: () => void;
  onReady: (isReady: boolean) => void;
}

export default function ActiveLobby({ lobbyId, playerId, lobby, onLeave, onRefresh, onReady }: ActiveLobbyProps) {
  const [readyToggle, setReadyToggle] = useState(false);
  const me = lobby.players.find(p => p.id === playerId);

  useEffect(() => {
    if (me) {
      setReadyToggle(me.isReady);
    }
  }, [me]);

  const toggleReady = () => {
    const newState = !readyToggle;
    setReadyToggle(newState);
    onReady(newState);
  };

  // Check how many players are in the room
  const joinedCount = lobby.players.length;
  const readyCount = lobby.players.filter(p => p.isReady).length;

  return (
    <div className="bg-cyber-dark/90 border-2 border-cyber-cyan/30 rounded-xl p-5 sm:p-7 shadow-2xl relative overflow-hidden max-w-2xl mx-auto backdrop-blur-md">
      {/* Decorative scanline background */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent to-black/10 pointer-events-none"></div>

      <div className="relative z-10">
        <div className="flex justify-between items-start gap-4 mb-6 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-mono text-cyber-cyan font-bold tracking-widest block uppercase">MULTIJUGADOR EN LINNEA</span>
            <h2 className="text-2xl font-bold uppercase tracking-wide text-slate-100 mt-1">
              Sala: <span className="text-cyber-cyan font-black terminal-glow">{lobby.name}</span>
            </h2>
            <div className="flex items-center gap-2 mt-2 text-xs font-mono text-slate-400">
              <Cpu className="w-4 h-4 text-cyber-cyan" />
              <span>CÓDIGO DE SALA:</span>
              <span className="px-2 py-0.5 rounded bg-cyber-gray font-bold border border-slate-700/80 text-cyber-cyan">
                {lobby.id}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end shrink-0">
            <span className="px-3 py-1 bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan font-mono text-xs font-bold rounded-lg animate-pulse flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              {joinedCount}/{lobby.maxPlayers} JUGADORES
            </span>
            <span className="text-[10px] text-slate-500 font-mono mt-1">Concurrencia en Vivo</span>
          </div>
        </div>

        {/* Ready status summary */}
        <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-3 mb-6 text-sm font-mono flex items-center justify-between">
          <span className="text-slate-300">ESTADO DEL GRUPO:</span>
          <span className="font-extrabold text-cyber-green">
            {readyCount} / {joinedCount} LISTOS
          </span>
        </div>

        {/* Players List */}
        <div className="space-y-3 mb-8">
          <span className="text-xs font-semibold text-slate-400 font-mono block uppercase tracking-wide">
            DOCK DE PARTICIPANTES CONNECTADOS:
          </span>
          {lobby.players.map((plr, idx) => {
            const isMe = plr.id === playerId;
            return (
              <div
                key={plr.id}
                className={`p-3.5 rounded-lg border flex justify-between items-center transition ${
                  isMe
                    ? 'bg-cyber-cyan/5 border-cyber-cyan/45 shadow-cyan-900/10'
                    : 'bg-slate-900/40 border-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-2.5 h-2.5 rounded-full ${isMe ? 'bg-cyber-cyan animate-ping' : 'bg-slate-500'}`}></div>
                  <div>
                    <span className={`font-mono font-bold text-sm uppercase ${isMe ? 'text-cyber-cyan' : 'text-slate-200'}`}>
                      {plr.name} {isMe && <span className="text-[10px] text-slate-450 normal-case">(Tú)</span>}
                    </span>
                    <span className="text-[10px] block font-mono text-slate-500 uppercase">
                      ID: {plr.id.slice(0, 8)} • DEFENSOR
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {plr.isReady ? (
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded bg-cyber-green/10 border border-cyber-green/45 text-cyber-green font-mono text-xs">
                      <Check className="w-3.5 h-3.5" /> LISTO
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/35 text-amber-500 font-mono text-xs">
                      <RefreshCw className="w-3 h-3 animate-spin" /> ESPERANDO
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Panel */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-t border-slate-850 pt-6">
          <button
            onClick={onLeave}
            className="w-full sm:w-auto px-5 py-2.5 bg-cyber-red/10 border border-cyber-red/30 hover:bg-cyber-red hover:text-white rounded-lg cursor-pointer transition text-xs sm:text-sm font-mono text-cyber-red flex items-center justify-center gap-2"
            type="button"
          >
            <HeartCrack className="w-4 h-4" />
            Abandonar Sala
          </button>

          <button
            onClick={toggleReady}
            className={`w-full sm:w-auto px-10 py-3 rounded-xl border font-bold font-mono cursor-pointer text-sm tracking-wide transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 shadow-lg ${
              readyToggle
                ? 'bg-cyber-green text-cyber-black border-cyber-green/50 shadow-green-500/10'
                : 'bg-cyber-cyan/15 hover:bg-cyber-cyan hover:text-cyber-black text-cyber-cyan border-cyber-cyan/40 shadow-cyan-500/10'
            }`}
            type="button"
          >
            {readyToggle ? (
              <>
                <Check className="w-4 h-4" />
                ¡ESTOY LISTO!
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 animate-bounce" />
                MARCAR ESTAR LISTO
              </>
            )}
          </button>
        </div>

        <p className="text-center text-[10px] text-slate-500 font-mono mt-6">
          Sugerencia: El juego se iniciará de forma instantánea tan pronto como todos los defensores de la sala marquen su estado como **LISTO**.
        </p>
      </div>
    </div>
  );
}
