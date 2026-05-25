import React, { useState } from 'react';
import { Terminal, Shield, Check, X, ArrowLeft, Award, Cpu, AlertCircle, RefreshCw, MessageSquare } from 'lucide-react';
import { Question, PlayerScore } from '../types';
import { OS_QUESTIONS } from '../data/questions';
import AiMentorPanel from './AiMentorPanel';

interface SoloGameViewProps {
  playerName: string;
  onBackToMenu: () => void;
  onSubmitScore: (score: number, correctCount: number) => void;
  isSubmittingScore?: boolean;
}

export default function SoloGameView({ playerName, onBackToMenu, onSubmitScore, isSubmittingScore = false }: SoloGameViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [showAiOracle, setShowAiOracle] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const currentQuestion = OS_QUESTIONS[currentIndex] || OS_QUESTIONS[0];

  const handleSelectOption = (idx: number) => {
    if (answered) return;
    setSelectedOption(idx);
  };

  const handleConfirmAnswer = () => {
    if (selectedOption === null || answered) return;

    setAnswered(true);
    const isCorrect = selectedOption === currentQuestion.correctAnswerIndex;
    if (isCorrect) {
      setScore(prev => prev + currentQuestion.points);
      setCorrectCount(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setAnswered(false);
    
    if (currentIndex < OS_QUESTIONS.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setGameOver(true);
    }
  };

  const handleFinishAndSubmit = () => {
    onSubmitScore(score, correctCount);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Main interactive terminal card */}
        <div className="flex-1">
          {/* Header Controls */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={onBackToMenu}
              className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-cyber-cyan transition cursor-pointer"
              type="button"
            >
              <ArrowLeft className="w-4 h-4" />
              Abandonar Campaña
            </button>

            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="px-2.5 py-1 rounded bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan">
                MISIÓN {currentIndex + 1} de {OS_QUESTIONS.length}
              </span>
              <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 font-bold">
                PUNTOS: <span className="text-cyber-green">{score}</span>
              </span>
            </div>
          </div>

          {!gameOver ? (
            <div className="bg-cyber-dark/85 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
              {/* Terminal Head decor */}
              <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex justify-between items-center text-xs font-mono text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyber-red"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-cyber-green"></span>
                  <span className="ml-2 font-bold text-slate-300 flex items-center gap-1">
                    <Terminal className="w-3.5 h-3.5 text-cyber-cyan" /> SecureKernel_Terminal
                  </span>
                </div>
                <div className="uppercase font-semibold tracking-wider text-slate-550 text-[10px]">
                  CATEGORÍA: <span className="text-cyber-cyan">{currentQuestion.category}</span>
                </div>
              </div>

              {/* Main game board */}
              <div className="p-6">
                {/* Meta details */}
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-3">
                  <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-850">
                    DIFFICULTAD: {' '}
                    <span className={
                      currentQuestion.difficulty === 'fácil' ? 'text-cyber-green' :
                      currentQuestion.difficulty === 'medio' ? 'text-amber-500' : 'text-cyber-red font-bold'
                    }>
                      {currentQuestion.difficulty.toUpperCase()}
                    </span>
                  </span>
                  <span>•</span>
                  <span>{currentQuestion.points} pts en juego</span>
                </div>

                {/* Scenario details */}
                <h3 className="text-lg sm:text-xl font-bold text-slate-100 uppercase tracking-wide leading-snug mb-3">
                  {currentQuestion.title}
                </h3>

                <div className="bg-slate-950 border border-slate-900 rounded-lg p-4 font-mono text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed bg-radial-at-t from-[#0d1527] to-cyber-black">
                  <p className="text-cyber-cyan/90 mb-1 font-semibold">{`>> ANALIZANDO ESCENARIO:`}</p>
                  <span>{currentQuestion.scenario}</span>
                </div>

                {/* Quiz options */}
                <div className="space-y-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrectAnswer = idx === currentQuestion.correctAnswerIndex;
                    
                    let btnStyle = 'border-slate-800 bg-slate-900/40 hover:bg-slate-900 text-slate-300 hover:border-slate-700';
                    if (isSelected) {
                      btnStyle = 'border-cyber-cyan bg-cyber-cyan/10 text-cyber-cyan';
                    }
                    if (answered) {
                      if (isCorrectAnswer) {
                        btnStyle = 'border-cyber-green bg-cyber-green/15 text-cyber-green font-semibold';
                      } else if (isSelected) {
                        btnStyle = 'border-cyber-red bg-cyber-red/15 text-cyber-red';
                      } else {
                        btnStyle = 'border-slate-850 opacity-45 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectOption(idx)}
                        disabled={answered}
                        className={`w-full text-left p-4 rounded-lg border font-mono text-xs sm:text-sm transition-all flex items-start gap-3 justify-between ${
                          !answered ? 'cursor-pointer hover:-translate-x-0.5' : 'cursor-default'
                        } ${btnStyle}`}
                        type="button"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="inline-block mt-0.5 px-1.5 py-0.5 bg-slate-950 rounded text-[10px] font-bold text-slate-400">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{opt}</span>
                        </div>
                        {answered && (
                          <div className="shrink-0 mt-0.5">
                            {isCorrectAnswer ? (
                              <Check className="w-5 h-5 text-cyber-green" />
                            ) : (
                              isSelected && <X className="w-5 h-5 text-cyber-red" />
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Confirm/Next Actions */}
                <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row gap-4 justify-between items-center bg-transparent">
                  {/* Status labels */}
                  <div>
                    {!answered ? (
                      <p className="text-xs font-mono text-slate-550 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-cyber-cyan" />
                        Selecciona la directiva de seguridad correcta y confirma.
                      </p>
                    ) : (
                      <div className="flex items-center gap-2">
                        {selectedOption === currentQuestion.correctAnswerIndex ? (
                          <div className="text-cyber-green font-mono text-xs font-bold bg-cyber-green/10 px-3 py-1 border border-cyber-green/30 rounded">
                            ✓ PERÍMETRO PROTEGIDO (+{currentQuestion.points} pts)
                          </div>
                        ) : (
                          <div className="text-cyber-red font-mono text-xs font-bold bg-cyber-red/10 px-3 py-1 border border-cyber-red/30 rounded">
                            ⚠ ALERTA DE KERNEL: CONEXIÓN VULNERADA
                          </div>
                        )}

                        <button
                          onClick={() => setShowAiOracle(true)}
                          className="px-3 py-1 rounded bg-cyber-cyan/15 hover:bg-cyber-cyan hover:text-cyber-black text-cyber-cyan text-xs font-mono font-bold transition flex items-center gap-1 cursor-pointer border border-cyber-cyan/30"
                          type="button"
                        >
                          <MessageSquare className="w-3 h-3" /> Preguntar a la IA
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="w-full sm:w-auto self-end flex gap-2">
                    {!answered ? (
                      <button
                        onClick={handleConfirmAnswer}
                        disabled={selectedOption === null}
                        className="w-full sm:w-auto px-8 py-3 bg-cyber-cyan text-cyber-black hover:bg-cyan-400 disabled:opacity-35 disabled:cursor-not-allowed text-xs sm:text-sm font-bold font-mono rounded-lg transition-all cursor-pointer shadow-lg shadow-cyan-500/10 shrink-0"
                        type="button"
                      >
                        CONFIRMAR DIRECTIVA
                      </button>
                    ) : (
                      <button
                        onClick={handleNextQuestion}
                        className="w-full sm:w-auto px-8 py-3 bg-cyber-green text-cyber-black hover:bg-emerald-400 text-xs sm:text-sm font-bold font-mono rounded-lg transition-all cursor-pointer shadow-lg shadow-emerald-500/10 shrink-0"
                        type="button"
                      >
                        {currentIndex < OS_QUESTIONS.length - 1 ? 'SIGUIENTE MISIÓN >' : 'FINALIZAR EVALUACIÓN'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Explanation accordion */}
                {answered && (
                  <div className="mt-6 bg-slate-950 border border-slate-900 rounded-lg p-4 font-mono text-[11px] sm:text-xs">
                    <span className="text-cyber-green font-bold block uppercase tracking-wider mb-1">ANALISIS DEL ADVISOR TÉCNICO:</span>
                    <p className="text-slate-305 leading-relaxed">{currentQuestion.explanation}</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* COMPLETED SCREEN */
            <div className="bg-cyber-dark border-2 border-cyber-cyan/45 rounded-xl p-6 sm:p-8 text-center shadow-2xl">
              <div className="w-16 h-16 bg-cyber-cyan/10 border border-cyber-cyan rounded-full flex items-center justify-center mx-auto mb-4 text-cyber-cyan animate-bounce">
                <Award className="w-8 h-8" />
              </div>
              <span className="text-xs font-mono text-cyber-cyan font-bold block tracking-widest uppercase">EVALUACIÓN DE CAMPAÑA COMPLETADA</span>
              <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-wide text-slate-100 mt-2">
                ¡DIAGNÓSTICO FINAL DE SEGURIDAD!
              </h2>
              <p className="text-sm font-mono text-slate-400 mt-2">
                Felicitaciones, <span className="text-cyber-cyan font-bold">{playerName}</span>. Has completado el simulador táctico de sistemas operativos.
              </p>

              {/* Stats bento */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-8">
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg">
                  <span className="text-[10px] font-mono text-slate-500 block uppercase">PUNTUACIÓN OBTENIDA</span>
                  <span className="text-3xl font-extrabold text-cyber-cyan font-mono terminal-glow-green">{score}</span>
                  <span className="text-xs font-mono text-slate-400 block mt-1">PTS ACUMULADOS</span>
                </div>
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg">
                  <span className="text-[10px] font-mono text-slate-500 block uppercase">EFECTIVIDAD DE PARCHADO</span>
                  <span className="text-3xl font-extrabold text-cyber-green font-mono">
                    {Math.round((correctCount / OS_QUESTIONS.length) * 100)}%
                  </span>
                  <span className="text-xs font-mono text-slate-400 block mt-1">{correctCount} DE {OS_QUESTIONS.length} CONTESTADAS</span>
                </div>
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg">
                  <span className="text-[10px] font-mono text-slate-500 block uppercase">NIVEL OTORGADO</span>
                  <span className="text-sm font-extrabold text-amber-500 block underline underline-offset-4 mt-2 font-mono">
                    {correctCount >= 10 ? 'SYSADMIN SUPREMO' : correctCount >= 7 ? 'KERNEL WARDEN' : 'INICIADO DE KERNEL'}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 mt-1 block">RANGO CERTIFICADO</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <button
                  onClick={onBackToMenu}
                  className="w-full sm:w-auto px-6 py-3 bg-slate-800 hover:bg-slate-750 font-bold font-mono text-xs sm:text-sm text-slate-300 rounded-lg cursor-pointer transition"
                  type="button"
                >
                  Regresar al Dashboard
                </button>
                <button
                  onClick={handleFinishAndSubmit}
                  disabled={isSubmittingScore}
                  className="w-full sm:w-auto px-10 py-3 bg-cyber-cyan text-cyber-black hover:bg-cyan-400 font-bold font-mono text-xs sm:text-sm rounded-lg cursor-pointer transition flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/15"
                  type="button"
                >
                  {isSubmittingScore ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Guardando récord...
                    </>
                  ) : (
                    'Guardar Puntuación en Leaderboard'
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Dynamic AI Oracle Panel Drawer */}
        {showAiOracle && !gameOver && (
          <div className="w-full lg:w-96 shrink-0 lg:max-h-[650px] animate-fade-in">
            <AiMentorPanel
              currentQuestion={currentQuestion}
              selectedOptionText={selectedOption !== null ? currentQuestion.options[selectedOption] : undefined}
              isCorrect={selectedOption === currentQuestion.correctAnswerIndex}
            />
          </div>
        )}
      </div>
    </div>
  );
}
