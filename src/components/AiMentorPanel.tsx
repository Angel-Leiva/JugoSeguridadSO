import React, { useState } from 'react';
import { Terminal, Send, Cpu, ShieldAlert, Award, MessageSquare, AlertCircle, RefreshCw } from 'lucide-react';
import { Question } from '../types';

interface AiMentorPanelProps {
  currentQuestion: Question;
  selectedOptionText?: string;
  isCorrect?: boolean;
}

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  time: string;
}

export default function AiMentorPanel({ currentQuestion, selectedOptionText, isCorrect }: AiMentorPanelProps) {
  const [userQuery, setUserQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      sender: 'ai',
      text: `📡 **[Sec-Ops Oracle Conectado]**\n\nSaludos, Defensor. Estoy listo para darte consultoría en tiempo real sobre la misión de seguridad actual **"${currentQuestion.title}"**.\n¿Tienes dudas sobre por qué esta vulnerabilidad o parches que se aplican son necesarios en sistemas operativos reales? ¡Pregúntame lo que sea!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [loading, setLoading] = useState(false);

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuery.trim() || loading) return;

    const query = userQuery;
    setUserQuery('');
    setLoading(true);

    // Add user message to log
    const userMsg: ChatMessage = {
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory(prev => [...prev, userMsg]);

    try {
      const response = await fetch('/api/gemini/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioName: currentQuestion.title,
          scenarioText: currentQuestion.scenario,
          selectedOption: selectedOptionText || 'Sin responder todavía',
          correctAnswer: currentQuestion.options[currentQuestion.correctAnswerIndex],
          userQuery: query
        })
      });

      const data = await response.json();

      if (data.success) {
        setChatHistory(prev => [
          ...prev,
          {
            sender: 'ai',
            text: data.explanation,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else {
        throw new Error(data.error || 'No se pudo obtener respuesta.');
      }
    } catch (err: any) {
      setChatHistory(prev => [
        ...prev,
        {
          sender: 'ai',
          text: `⚠️ **[Error de Enlace de Telemetría]**:\nNo se pudo recuperar la información del oráculo externo. Fallo: ${err.message || 'Sin conexión'}`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const explainQuickly = async () => {
    if (loading) return;
    setUserQuery('Por favor, haz un resumen súper didáctico de esta pregunta.');
  };

  return (
    <div className="flex flex-col h-full border border-cyber-cyan/30 bg-cyber-dark/95 rounded-xl overflow-hidden shadow-2xl">
      {/* Panel Title */}
      <div className="bg-cyber-gray px-4 py-3 border-b border-cyber-cyan/30 flex justify-between items-center bg-radial-at-t from-cyan-950 to-slate-900">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-cyber-cyan animate-spin" style={{ animationDuration: '4s' }} />
          <div>
            <span className="font-mono text-xs text-cyber-cyan tracking-wider font-extrabold block">SOC ASISTENTE AI</span>
            <span className="text-slate-100 text-sm font-bold">Sec-Ops Oracle v3.5</span>
          </div>
        </div>
        <div className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan">
          ONLINE
        </div>
      </div>

      {/* Quest context mini card */}
      <div className="bg-slate-900/60 p-3 border-b border-slate-800 text-xs font-mono">
        <span className="text-slate-400 block uppercase tracking-wider font-semibold">TEMA ACTUAL:</span>
        <span className="text-slate-100 font-bold block mt-0.5">{currentQuestion.title}</span>
        
        {selectedOptionText && (
          <div className="mt-2 p-1.5 rounded bg-slate-950/80 border border-slate-800 text-[11px] flex items-start gap-1">
            <span className="text-slate-400">Tu elección:</span>
            <span className={isCorrect ? "text-cyber-green font-semibold" : "text-cyber-red font-semibold"}>
              {selectedOptionText.slice(0, 50)}...
            </span>
          </div>
        )}
      </div>

      {/* Chat logs */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 font-normal text-sm leading-relaxed scroll-smooth">
        {chatHistory.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="text-[10px] text-slate-500 font-mono mb-1 px-1 flex items-center gap-1">
              <span>{msg.sender === 'user' ? 'DEFENDER' : 'ORACLE'}</span>
              <span>•</span>
              <span>{msg.time}</span>
            </div>
            <div
              className={`max-w-[90%] p-3.5 rounded-2xl text-xs sm:text-sm shadow-inner ${
                msg.sender === 'user'
                  ? 'bg-cyber-cyan/15 border border-cyber-cyan/30 text-slate-100 rounded-tr-none'
                  : 'bg-cyber-gray/50 border border-slate-800 text-slate-200 rounded-tl-none'
              }`}
            >
              {/* Simplistic formatting renderer for bullet points and bold sections */}
              {msg.text.split('\n').map((line, lIdx) => {
                if (line.startsWith('* ')) {
                  return (
                    <li key={lIdx} className="ml-4 list-disc mt-1 text-slate-300">
                      {line.slice(2).replace(/\*\*(.*?)\*\*/g, '$1')}
                    </li>
                  );
                }
                if (line.trim().startsWith('- ')) {
                  return (
                    <li key={lIdx} className="ml-4 list-disc mt-1 text-slate-300">
                      {line.trim().slice(2).replace(/\*\*(.*?)\*\*/g, '$1')}
                    </li>
                  );
                }
                
                // Bullet styling for 1., 2.
                if (/^\d+\./.test(line.trim())) {
                  return (
                    <div key={lIdx} className="pl-2 mt-1 font-bold text-cyber-cyan">
                      {line}
                    </div>
                  );
                }

                // Render lines with markdown bold simulator
                const parts = line.split('**');
                return (
                  <p key={lIdx} className="mb-1 text-slate-200">
                    {parts.map((part, pIdx) => (
                      pIdx % 2 === 1 ? <strong key={pIdx} className="text-cyber-cyan font-bold">{part}</strong> : part
                    ))}
                  </p>
                );
              })}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex flex-col items-start bg-cyber-gray/35 p-3.5 rounded-2xl rounded-tl-none border border-slate-800 animate-pulse">
            <span className="text-[10px] text-slate-500 font-mono mb-1.5">SOC ORACLE ANALIZANDO ATRIBUTOS...</span>
            <div className="flex items-center gap-2">
              <span className="block w-2.5 h-2.5 bg-cyber-cyan rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="block w-2.5 h-2.5 bg-cyber-cyan rounded-full animate-bounce" style={{ animationDelay: '200ms' }} />
              <span className="block w-2.5 h-2.5 bg-cyber-cyan rounded-full animate-bounce" style={{ animationDelay: '400ms' }} />
              <span className="text-xs text-slate-400 font-mono italic">Escaneando kernel...</span>
            </div>
          </div>
        )}
      </div>

      {/* Recommended prompt chips */}
      <div className="px-4 py-2 bg-slate-900 border-t border-slate-850 flex gap-2 overflow-x-auto text-[11px] font-mono whitespace-nowrap">
        <button
          onClick={explainQuickly}
          disabled={loading}
          type="button"
          className="px-2.5 py-1 rounded bg-cyber-cyan/10 hover:bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/20 cursor-pointer transition"
        >
          💡 Explicación didáctica
        </button>
        <button
          onClick={() => setUserQuery('¿Cómo parchamos esta vulnerabilidad en un servidor real de producción?')}
          disabled={loading}
          type="button"
          className="px-2.5 py-1 rounded bg-cyber-green/10 hover:bg-cyber-green/20 text-cyber-green border border-cyber-green/20 cursor-pointer transition"
        >
          🔒 ¿Cómo parchar esto?
        </button>
      </div>

      {/* Input query field */}
      <form onSubmit={handleAskAi} className="p-3 bg-cyber-dark border-t border-slate-800 flex items-center gap-2">
        <input
          value={userQuery}
          onChange={(e) => setUserQuery(e.target.value)}
          placeholder="Escribe tu consulta de seguridad..."
          className="flex-1 bg-cyber-gray/80 border border-slate-700/60 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyber-cyan/60 font-mono transition"
          type="text"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={!userQuery.trim() || loading}
          className="p-2.5 bg-cyber-cyan/20 hover:bg-cyber-cyan text-cyber-cyan hover:text-cyber-black rounded-lg border border-cyber-cyan/40 transition disabled:opacity-35 cursor-pointer flex items-center justify-center shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
