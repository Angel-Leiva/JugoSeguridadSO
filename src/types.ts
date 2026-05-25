/**
 * Types for OS Security Defender Game
 */

export interface Question {
  id: string;
  category: 'permisos' | 'procesos' | 'red' | 'general' | 'malware';
  difficulty: 'fácil' | 'medio' | 'difícil';
  title: string;
  scenario: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  points: number;
}

export interface PlayerScore {
  name: string;
  score: number;
  questionsAnswered: number;
  correctAnswers: number;
  levelReached: string;
  timestamp: string;
}

export interface MultiplayerPlayer {
  id: string;
  name: string;
  score: number;
  currentQuestionIndex: number;
  isReady: boolean;
  status: 'playing' | 'completed' | 'abandoned';
}

export interface Lobby {
  id: string;
  name: string;
  maxPlayers: number;
  status: 'waiting' | 'active' | 'finished';
  players: MultiplayerPlayer[];
  currentQuestionIds: string[];
  createdAt: string;
  timeLeft: number; // For timed multiplayer sessions
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}
