import React, { useState, useEffect } from 'react';
import { Shield, Terminal, Clock, Cpu } from 'lucide-react';

interface CommandHeaderProps {
  playerName?: string;
  activeLobbyName?: string;
}

export default function CommandHeader({ playerName, activeLobbyName }: CommandHeaderProps) {
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    // Keep live UTC clock updated
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.getUTCFullYear() + '-' + 
        String(now.getUTCMonth() + 1).padStart(2, '0') + '-' + 
        String(now.getUTCDate()).padStart(2, '0') + ' ' + 
        String(now.getUTCHours()).padStart(2, '0') + ':' + 
        String(now.getUTCMinutes()).padStart(2, '0') + ':' + 
        String(now.getUTCSeconds()).padStart(2, '0') + ' UTC'
      );
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="border-b border-cyber-cyan/30 bg-cyber-dark/80 backdrop-blur-md px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-cyber-cyan/10 border border-cyber-cyan/40 rounded-lg text-cyber-cyan animate-pulse">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold uppercase tracking-wider text-slate-100 flex items-center gap-2">
            OS Security <span className="text-cyber-cyan terminal-glow">Defender</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
            <Cpu className="w-3.5 h-3.5 text-cyber-cyan" /> Status: <span className="text-cyber-green font-semibold">Defending Kernel</span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
        {playerName && (
          <div className="px-3 py-1.5 rounded bg-cyber-cyan/5 border border-cyber-cyan/20 flex items-center gap-2 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-cyber-cyan animate-ping"></span>
            DEFENDER: <span className="text-cyber-cyan font-bold uppercase">{playerName}</span>
          </div>
        )}

        {activeLobbyName && (
          <div className="px-3 py-1.5 rounded bg-cyber-green/5 border border-cyber-green/20 flex items-center gap-2 text-slate-300">
            ROOM: <span className="text-cyber-green font-bold uppercase">{activeLobbyName}</span>
          </div>
        )}

        <div className="px-3 py-1.5 rounded bg-cyber-gray border border-slate-700/60 text-slate-400 flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-cyber-cyan" />
          <span>{currentTime || 'Sincronizando...'}</span>
        </div>
      </div>
    </header>
  );
}
