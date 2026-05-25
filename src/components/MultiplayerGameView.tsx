import React, { useState, useEffect } from 'react';
import { Terminal, Shield, Check, X, ArrowLeft, Award, Cpu, AlertCircle, RefreshCw, Users, Clock } from 'lucide-react';
import { Question, Lobby, MultiplayerPlayer } from '../types';
import { OS_QUESTIONS } from '../data/questions';

interface MultiplayerGameViewProps {
  lobbyId: string;
  playerId: string;
  lobby: Lobby;
  onLeave: () => void;
  onRefresh: () => void;
}

export default function MultiplayerGameView({ lobbyId, playerId, lobby, onLeave, onRefresh }: MultiplayerGameViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [status, setStatus] = useState<'playing' | 'completed'>('playing');

  // Load custom shared question list corresponding to current room configuration
  const currentQuestionId = lobby.currentQuestionIds[currentIndex] || 'perm_1';
  const currentQuestion = OS_QUESTIONS.find(q => q.id === currentQuestionId) || OS_QUESTIONS[0];

  // Sync state with server when answering
  const syncWithServer = async (newScore: number, newIndex: number, currentStatus: 'playing' | 'completed') => {
    try {
      await fetch('/api/lobbies/update-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lobbyId,
          playerId,
          score: newScore,
          currentQuestionIndex: newIndex,
          status: currentStatus
        })
      });
      // Force immediate poll trigger
      onRefresh();
    } catch (err) {
      console.error('Failed to sync score update with lobby network:', err);
    }
  };

  const handleSelectOption = (idx: number) => {
    if (answered) return;
    setSelectedOption(idx);
  };

  const handleConfirmAnswer = () => {
    if (selectedOption === null || answered) return;

    setAnswered(true);
    const isCorrect = selectedOption === currentQuestion.correctAnswerIndex;
    let pointDelta = 0;
    let correctDelta = 0;

    if (isCorrect) {
      pointDelta = currentQuestion.points;
      correctDelta = 1;
    }

    const nextScore = score + pointDelta;
    const nextCorrect = correctCount + correctDelta;

    setScore(nextScore);
    setCorrectCount(nextCorrect);

    // Sync progress to server
    syncWithServer(nextScore, currentIndex, 'playing');
  };

  const handleNextQuestion = () => {
    const nextIndex = currentIndex + 1;
    setSelectedOption(null);
    setAnswered(false);

    if (nextIndex < lobby.currentQuestionIds.length) {
      setCurrentIndex(nextIndex);
      syncWithServer(score, nextIndex, 'playing');
    } else {
      setStatus('completed');
      syncWithServer(score, currentIndex, 'completed');
    }
  };

  // Convert lobby players list sorted by score descending
  const sortedPlayersInLobby = [...lobby.players].sort((a, b) => b.score - a.score);

  // Time formatting helper
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      
      {/* Alert if lobby is finished */}
      {(status === 'completed' || lobby.status === 'finished') ? (
        <div className="bg-cyber-dark border-2 border-cyber-green/40 p-6 sm:p-8 rounded-xl text-center shadow-2xl max-w-2xl mx-auto">
          <div className="w-14 h-14 bg-cyber-green/10 border-2 border-cyber-green text-cyber-green flex items-center justify-center rounded-full mx-auto mb-4 scale-105">
            <Award className="w-8 h-8 animate-bounce" />
          </div>
          <span className="text-xs font-mono text-cyber-green block uppercase tracking-widest font-extrabold">BATTLE COMPLETED</span>
          <h2 className="text-2xl font-bold uppercase tracking-wide text-slate-100 mt-1">
            RESULTADOS MULTIJUGADOR EN VIVO
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-2">
            La batalla táctica ha concluido. Abajo se muestran los puntajes consolidados recolectados en la sala.
          </p>

          <div className="my-6 space-y-2.5">
            {sortedPlayersInLobby.map((plr, index) => {
              const isMe = plr.id === playerId;
              return (
                <div
                  key={plr.id}
                  className={`p-3.5 rounded-lg border font-mono text-xs sm:text-sm flex justify-between items-center ${
                    isMe ? 'bg-cyber-cyan/10 border-cyber-cyan/50 text-cyber-cyan' : 'bg-slate-900 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold">#{index + 1}</span>
                    <span className="uppercase font-bold">{plr.name} {isMe && '(Tú)'}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950/80 text-slate-400">
                      {plr.status === 'completed' ? 'FINALIZADO' : 'CORRIENDO'}
                    </span>
                  </div>
                  <span className="font-extrabold text-base">{plr.score} pts</span>
                </div>
              );
            })}
          </div>

          <button
            onClick={onLeave}
            className="w-full px-6 py-3 bg-cyber-cyan text-cyber-black font-bold uppercase text-xs sm:text-sm tracking-wider hover:bg-cyan-400 font-mono rounded-lg cursor-pointer transition"
            type="button"
          >
            Regresar al Dashboard de Misiones
          </button>
        </div>
      ) : (
        /* ACTIVE MULTIPLAYER PLAYING SCREEN */
        <div className="flex flex-col lg:flex-row gap-6">
          
          {/* Main Board */}
          <div className="flex-1">
            {/* Header statistics info */}
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-4 font-mono text-xs">
              <button
                onClick={onLeave}
                className="flex items-center gap-1.5 text-slate-400 hover:text-cyber-red transition cursor-pointer"
                type="button"
              >
                <ArrowLeft className="w-4 h-4" /> Abandonar Sala
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <span className="px-2.5 py-1 rounded bg-cyber-red/10 border border-cyber-red/30 text-cyber-red font-bold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 animate-pulse" />
                  TEMPORIZADOR: {formatTime(lobby.timeLeft)}
                </span>
                <span className="px-2.5 py-1 rounded bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan">
                  MISIÓN {currentIndex + 1} de {lobby.currentQuestionIds.length}
                </span>
                <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 font-bold">
                  TU PUNTUACIÓN: <span className="text-cyber-green">{score}</span>
                </span>
              </div>
            </div>

            {/* Question card */}
            <div className="bg-cyber-dark/85 border-2 border-slate-850 rounded-xl overflow-hidden shadow-2xl">
              <div className="bg-slate-900 px-4 py-2 border-b border-slate-850 flex justify-between items-center text-xs font-mono text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyber-red"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-cyber-green"></span>
                  <span className="ml-2 font-bold text-slate-300 flex items-center gap-1">
                    <Terminal className="w-3.5 h-3.5 text-cyber-cyan" /> SecureKernel_Multiplayer_Shell
                  </span>
                </div>
                <div className="uppercase font-semibold tracking-wider text-[10px]">
                  ID: <span className="text-cyber-cyan">{currentQuestion.id}</span>
                </div>
              </div>

              <div className="p-5 sm:p-6 animate-fade-in">
                {/* Topic context */}
                <div className="flex items-center gap-2 text-xs font-mono text-slate-450 mb-3">
                  <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-900 text-cyber-cyan capitalize">
                    {currentQuestion.category}
                  </span>
                  <span>•</span>
                  <span>{currentQuestion.points} pts asignados</span>
                </div>

                <h3 className="text-lg sm:text-lg font-bold text-slate-100 uppercase tracking-wide leading-snug mb-3">
                  {currentQuestion.title}
                </h3>

                <div className="bg-slate-950 border border-slate-900 rounded-lg p-4 font-mono text-xs sm:text-sm text-slate-300 mb-5 leading-relaxed">
                  <span className="text-cyber-cyan font-bold block mb-1">{"$ cat /sys/kernel/security/incident_data"}</span>
                  {currentQuestion.scenario}
                </div>

                {/* Option targets */}
                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === currentQuestion.correctAnswerIndex;

                    let btnStyle = 'border-slate-800 bg-slate-900/45 hover:bg-slate-900 text-slate-300 hover:border-slate-700';
                    if (isSelected) {
                      btnStyle = 'border-cyber-cyan bg-cyber-cyan/10 text-cyber-cyan';
                    }
                    if (answered) {
                      if (isCorrect) {
                        btnStyle = 'border-cyber-green bg-cyber-green/15 text-cyber-green font-semibold';
                      } else if (isSelected) {
                        btnStyle = 'border-cyber-red bg-cyber-red/15 text-cyber-red';
                      } else {
                        btnStyle = 'border-slate-850 opacity-40 text-slate-600';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectOption(idx)}
                        disabled={answered}
                        className={`w-full text-left p-3.5 rounded-lg border font-mono text-xs sm:text-sm transition-all flex items-start gap-3 justify-between ${
                          !answered ? 'cursor-pointer hover:-translate-x-0.5' : 'cursor-default'
                        } ${btnStyle}`}
                        type="button"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="inline-block px-1.5 py-0.5 bg-slate-950 rounded text-[10px] text-slate-400 font-bold mt-0.5">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{opt}</span>
                        </div>
                        {answered && (
                          <div className="shrink-0 mt-0.5">
                            {isCorrect ? (
                              <Check className="w-4 h-4 text-cyber-green" />
                            ) : (
                              isSelected && <X className="w-4 h-4 text-cyber-red" />
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Confirm section */}
                <div className="mt-8 pt-5 border-t border-slate-800 flex justify-between items-center text-xs font-mono">
                  <div>
                    {!answered ? (
                      <span className="text-slate-500 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4 text-cyber-cyan" />
                        Analiza detalladamente. Tus oponentes ya están contestando en vivo.
                      </span>
                    ) : (
                      <div>
                        {selectedOption === currentQuestion.correctAnswerIndex ? (
                          <span className="text-cyber-green font-bold bg-cyber-green/10 px-2.5 py-1 border border-cyber-green/30 rounded">
                            ¡RESPUESTA EVALUADA CON ÉXITO!
                          </span>
                        ) : (
                          <span className="text-cyber-red font-bold bg-cyber-red/10 px-2.5 py-1 border border-cyber-red/30 rounded">
                            ERROR DE VERIFICACIÓN LOCAL
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {!answered ? (
                    <button
                      onClick={handleConfirmAnswer}
                      disabled={selectedOption === null}
                      className="px-6 py-2.5 bg-cyber-cyan text-cyber-black hover:bg-cyan-400 font-bold rounded-lg cursor-pointer transition disabled:opacity-40"
                      type="button"
                    >
                      ENVIAR EVALUACIÓN
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      className="px-7 py-2.5 bg-cyber-green text-cyber-black hover:bg-emerald-400 font-bold rounded-lg cursor-pointer transition"
                      type="button"
                    >
                      {currentIndex < lobby.currentQuestionIds.length - 1 ? 'SIGUIENTE PREGUNTA >' : 'FINALIZAR CONTENIDO'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Real-time Room Live Ranks Side Card */}
          <div className="w-full lg:w-72 shrink-0 bg-cyber-dark border border-slate-800 rounded-xl p-4 shadow-xl">
            <h4 className="text-xs font-bold uppercase tracking-widest font-mono text-slate-400 flex items-center gap-1.5 border-b border-slate-800 pb-2 mb-3">
              <Users className="w-4 h-4 text-cyber-cyan" /> RANKING DE SALA EN VIVO
            </h4>

            <div className="space-y-2">
              {sortedPlayersInLobby.map((plr, rankIdx) => {
                const isMe = plr.id === playerId;
                return (
                  <div
                    key={plr.id}
                    className={`p-3 rounded-lg border font-mono text-xs flex justify-between items-center transition-all ${
                      isMe ? 'bg-cyber-cyan/10 border-cyber-cyan/40 text-cyber-cyan' : 'bg-slate-900/40 border-slate-800/80 text-slate-350'
                    }`}
                  >
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5 font-bold">
                        <span>#{rankIdx + 1}</span>
                        <span className="uppercase truncate max-w-[124px]">{plr.name}</span>
                        {isMe && <span className="text-[9px] lowercase italic font-normal text-slate-400">(tú)</span>}
                      </div>
                      <span className="text-[9px] text-slate-500 mt-0.5">
                        Misión: <span className="text-cyber-cyan">{plr.currentQuestionIndex + 1}/12</span>
                      </span>
                    </div>

                    <div className="text-right font-extrabold text-sm text-slate-100 shrink-0">
                      {plr.score} <span className="text-[9px] text-slate-550 block font-normal">PTS</span>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <p className="text-[10px] text-center text-slate-500 font-mono mt-4 leading-relaxed">
              La tabla de arriba monitorea la latencia y sincroniza de forma inmediata los cambios de tus oponentes.
            </p>
          </div>

        </div>
      )}
    </div>
  );
}
