import { create } from 'zustand'
import { GameSession, GameType, GamePhase, RoundResult } from '../types'
import { storage, STORAGE_KEYS } from '../lib/storage'
import { usePlayerStore } from './playerStore'

export function calculatePoints(basePoints: number, timeTaken: number, timeLimit: number, streak: number): number {
  const speedMultiplier = Math.max(0.1, (timeLimit * 1000 - timeTaken) / (timeLimit * 1000))
  const streakBonus = Math.min(streak * 50, 300)
  return Math.round(basePoints * speedMultiplier) + streakBonus
}

interface GameState {
  session: GameSession | null
  questions: unknown[]
  usedQuestionIds: Set<string>
  startGame: (gameType: GameType, rounds: number) => void
  setPhase: (phase: GamePhase) => void
  addRoundResult: (result: RoundResult) => void
  addScore: (points: number) => void
  tickTimer: () => void
  endGame: () => void
  resetGame: () => void
  getCurrentQuestion: () => unknown
}

export const useGameStore = create<GameState>((set, get) => ({
  session: null,
  questions: [],
  usedQuestionIds: new Set<string>(),

  startGame: (gameType, rounds) => {
    const session: GameSession = {
      gameType,
      phase: 'intro',
      score: 0,
      round: 0,
      totalRounds: rounds,
      timeRemaining: 0, // Set by game component
      isNewHighScore: false,
      startedAt: new Date().toISOString(),
      roundHistory: []
    }
    
    // Questions logic to be added in Phase 8/integration
    set({ session, questions: [] })
    storage.set(STORAGE_KEYS.CURRENT_SESSION, session)
  },

  setPhase: (phase) => {
    const { session } = get()
    if (!session) return

    const updatedSession = { ...session, phase }
    set({ session: updatedSession })
    storage.set(STORAGE_KEYS.CURRENT_SESSION, updatedSession)
  },

  addRoundResult: (result) => {
    const { session } = get()
    if (!session) return

    const updatedRoundHistory = [...session.roundHistory, result]
    const updatedSession: GameSession = {
      ...session,
      round: session.round + 1,
      score: session.score + result.pointsEarned,
      roundHistory: updatedRoundHistory
    }

    set({ session: updatedSession })
    storage.set(STORAGE_KEYS.CURRENT_SESSION, updatedSession)
  },

  addScore: (points) => {
    const { session } = get()
    if (!session) return

    const updatedSession = { ...session, score: session.score + points }
    set({ session: updatedSession })
    storage.set(STORAGE_KEYS.CURRENT_SESSION, updatedSession)
  },

  tickTimer: () => {
    const { session } = get()
    if (!session || session.timeRemaining <= 0) return

    const updatedSession = { ...session, timeRemaining: session.timeRemaining - 1 }
    set({ session: updatedSession })
    storage.set(STORAGE_KEYS.CURRENT_SESSION, updatedSession)
  },

  endGame: () => {
    const { session } = get()
    if (!session) return

    const playerStore = usePlayerStore.getState()
    const currentHigh = playerStore.profile?.stats.highScores[session.gameType] || 0
    const isNewHighScore = session.score > currentHigh

    const updatedSession: GameSession = {
      ...session,
      phase: 'gameover',
      isNewHighScore,
      endedAt: new Date().toISOString()
    }

    set({ session: updatedSession })
    storage.set(STORAGE_KEYS.CURRENT_SESSION, updatedSession)

    // Notify playerStore to update stats and check achievements
    playerStore.recordGameResult(
      session.gameType,
      session.score,
      true, // Won is subjective here, assuming completed for now
      session.roundHistory
    )
    playerStore.checkAchievements(session.gameType, updatedSession)
  },

  resetGame: () => {
    set({ session: null, questions: [], usedQuestionIds: new Set<string>() })
    storage.remove(STORAGE_KEYS.CURRENT_SESSION)
  },

  getCurrentQuestion: () => {
    const { session, questions } = get()
    if (!session) return null
    return questions[session.round]
  }
}))
