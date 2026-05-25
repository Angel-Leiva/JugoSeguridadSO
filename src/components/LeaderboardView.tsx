import React from 'react';
import { Trophy, RefreshCw, Award, Calendar, ChevronRight, Star } from 'lucide-react';
import { PlayerScore } from '../types';

interface LeaderboardViewProps {
  leaderboard: PlayerScore[];
  onRefresh: () => void;
  isLoading?: boolean;
}

export default function LeaderboardView({ leaderboard, onRefresh, isLoading = false }: LeaderboardViewProps) {
  
  // Format dates cleanly
  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'Fecha desconocida';
    }
  };

  const getRankBadge = (index: number) => {
    switch (index) {
      case 0:
        return (
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono bg-amber-500/10 border border-amber-500/30 text-amber-500 font-bold">
            <Trophy className="w-3.5 h-3.5" /> SEC MASTER
          </div>
        );
      case 1:
        return (
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono bg-slate-300/10 border border-slate-300/30 text-slate-300 font-bold">
            <Award className="w-3.5 h-3.5" /> SYSADMIN PRO
          </div>
        );
      case 2:
        return (
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono bg-orange-700/10 border border-orange-700/30 text-orange-500 font-bold">
            <Star className="w-3.5 h-3.5" /> KERNEL AGENT
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono bg-cyber-cyan/10 border border-cyber-cyan/25 text-cyber-cyan/90">
            SEC RECRUIT
          </div>
        );
    }
  };

  return (
    <div className="bg-cyber-dark/80 border border-cyber-cyan/20 rounded-xl p-5 sm:p-6 shadow-xl relative overflow-hidden backdrop-blur-sm">
      {/* Background cyan neon glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full filter blur-3xl -z-10 pointer-events-none"></div>

      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-lg font-bold uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" /> Tabla de Posiciones Global
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Los defensores de kernel más respetados en la academia cibernética.
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="p-2 bg-cyber-cyan/5 hover:bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/30 rounded-lg cursor-pointer transition flex items-center gap-2 text-xs font-mono disabled:opacity-50"
          type="button"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          {isLoading ? 'Sincronizando...' : 'Actualizar'}
        </button>
      </div>

      {leaderboard.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-slate-800 rounded-lg p-4 bg-slate-950/40">
          <p className="text-slate-400 text-sm font-mono text-center">No hay misiones registradas todavía.</p>
          <p className="text-cyber-cyan text-xs font-mono mt-1 animate-pulse">¡Sé el primero en establecer un récord!</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3 text-center w-12">RANGO</th>
                <th className="py-3 px-3">DEFENSOR</th>
                <th className="py-3 px-3 text-center">PREGUNTAS</th>
                <th className="py-3 px-3 text-center">CERTIFICACIÓN</th>
                <th className="py-3 px-3 text-right">PUNTUACIÓN</th>
                <th className="py-3 px-3 text-right hidden md:table-cell">REGISTRO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {leaderboard.map((entry, idx) => (
                <tr
                  key={idx}
                  className={`hover:bg-slate-900/40 transition-colors ${
                    idx === 0 ? 'bg-amber-500/5' : idx === 1 ? 'bg-slate-300/5' : ''
                  }`}
                >
                  <td className="py-3 px-3 text-center font-bold">
                    {idx < 3 ? (
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                        idx === 0 ? 'bg-amber-500/20 text-amber-500' :
                        idx === 1 ? 'bg-slate-300/20 text-slate-300' :
                        'bg-orange-700/20 text-orange-500'
                      }`}>
                        #{idx + 1}
                      </span>
                    ) : (
                      <span className="text-slate-500">#{idx + 1}</span>
                    )}
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-200">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1.5">
                      <span className="uppercase tracking-wide font-bold">{entry.name}</span>
                      {getRankBadge(idx)}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-center text-slate-300">
                    <span className="text-cyber-green font-semibold">{entry.correctAnswers}</span>
                    <span className="text-slate-600"> / {entry.questionsAnswered}</span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="px-2 py-0.5 rounded text-[11px] bg-slate-950 border border-slate-800 text-slate-300">
                      {entry.levelReached}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right text-cyber-cyan font-bold leading-none">
                    <span className="terminal-glow text-base">{entry.score}</span>
                    <span className="text-[10px] text-slate-500 block">PTS</span>
                  </td>
                  <td className="py-3 px-3 text-right text-slate-500 text-[11px] hidden md:table-cell">
                    <div className="flex items-center justify-end gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatTime(entry.timestamp)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
