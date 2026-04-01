import { create } from 'zustand'
import { PlayerProfile, PlayerStats, GameType, GameSession, AchievementId, RoundResult } from '../types'
import { storage, STORAGE_KEYS } from '../lib/storage'
import { ALL_GAME_TYPES } from '../lib/constants'

interface PlayerState {
  profile: PlayerProfile | null
  isNewPlayer: boolean
  initPlayer: () => void
  createProfile: (username: string, avatar: number) => void
  updateProfile: (updates: Partial<Pick<PlayerProfile, 'username' | 'avatar'>>) => void
  recordGameResult: (gameType: GameType, score: number, won: boolean, rounds: RoundResult[]) => void
  unlockAchievement: (id: AchievementId) => void
  checkAchievements: (gameType: GameType, session: GameSession) => AchievementId[]
}

const DEFAULT_STATS: PlayerStats = {
  totalGamesPlayed: 0,
  totalScore: 0,
  highScores: ALL_GAME_TYPES.reduce((acc, game) => ({ ...acc, [game]: 0 }), {} as Record<GameType, number>),
  gamesWon: 0,
  winStreak: 0,
  currentStreak: 0,
  achievements: [],
  lastPlayedAt: new Date().toISOString()
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  profile: null,
  isNewPlayer: false,

  initPlayer: () => {
    const profile = storage.get<PlayerProfile | null>(STORAGE_KEYS.PLAYER_PROFILE, null)
    set({ profile, isNewPlayer: !profile })
  },

  createProfile: (username, avatar) => {
    const newProfile: PlayerProfile = {
      id: crypto.randomUUID(),
      username,
      avatar,
      createdAt: new Date().toISOString(),
      stats: { ...DEFAULT_STATS }
    }
    storage.set(STORAGE_KEYS.PLAYER_PROFILE, newProfile)
    set({ profile: newProfile, isNewPlayer: false })
  },

  updateProfile: (updates) => {
    const { profile } = get()
    if (!profile) return

    const newProfile = { ...profile, ...updates }
    storage.set(STORAGE_KEYS.PLAYER_PROFILE, newProfile)
    set({ profile: newProfile })
  },

  recordGameResult: (gameType, score, won, rounds) => {
    const { profile } = get()
    if (!profile) return

    const currentStats = profile.stats
    const newHighScores = { ...currentStats.highScores }
    if (score > (newHighScores[gameType] || 0)) {
      newHighScores[gameType] = score
    }

    const newCurrentStreak = won ? currentStats.currentStreak + 1 : 0
    const newWinStreak = Math.max(currentStats.winStreak, newCurrentStreak)

    const updatedStats: PlayerStats = {
      ...currentStats,
      totalGamesPlayed: currentStats.totalGamesPlayed + 1,
      totalScore: currentStats.totalScore + score,
      gamesWon: currentStats.gamesWon + (won ? 1 : 0),
      currentStreak: newCurrentStreak,
      winStreak: newWinStreak,
      highScores: newHighScores,
      lastPlayedAt: new Date().toISOString()
    }

    const updatedProfile = { ...profile, stats: updatedStats }
    storage.set(STORAGE_KEYS.PLAYER_PROFILE, updatedProfile)
    set({ profile: updatedProfile })
  },

  unlockAchievement: (id) => {
    const { profile } = get()
    if (!profile || profile.stats.achievements.includes(id)) return

    const updatedAchievements = [...profile.stats.achievements, id]
    const updatedProfile = {
      ...profile,
      stats: { ...profile.stats, achievements: updatedAchievements }
    }
    storage.set(STORAGE_KEYS.PLAYER_PROFILE, updatedProfile)
    set({ profile: updatedProfile })
  },

  checkAchievements: (gameType, session) => {
    const { profile } = get()
    if (!profile) return []

    const unlockedThisSession: AchievementId[] = []
    const stats = profile.stats
    const achievements = stats.achievements

    const runCheck = (id: AchievementId, condition: boolean) => {
      if (condition && !achievements.includes(id) && !unlockedThisSession.includes(id)) {
        unlockedThisSession.push(id)
      }
    }

    runCheck('first_game', stats.totalGamesPlayed >= 1)
    runCheck('first_win', stats.gamesWon >= 1)
    runCheck('hat_trick', stats.currentStreak >= 3)
    runCheck('speed_demon', session.roundHistory.some(r => r.timeTaken < 1000 && r.wasCorrect))
    runCheck('perfect_round', session.roundHistory.every(r => r.wasCorrect))
    runCheck('trivia_master', gameType === 'trivia' && session.score > 8000)
    runCheck('math_genius', gameType === 'math-blitz' && session.roundHistory.every(r => r.wasCorrect))

    const hour = new Date().getHours()
    runCheck('night_owl', hour >= 23 || hour < 4)
    runCheck('early_bird', hour >= 5 && hour < 8)
    runCheck('veteran', stats.totalGamesPlayed >= 50)
    runCheck('high_scorer', session.score >= 9500 || Object.values(stats.highScores).some(s => s >= 9500))
    runCheck('all_games', ALL_GAME_TYPES.every(gt => stats.highScores[gt] > 0 || gameType === gt))
    
    // Streak achievements
    runCheck('streak_5', stats.currentStreak >= 5)
    runCheck('streak_10', stats.currentStreak >= 10)

    // Comeback: simplified as score >= 7000 after being low mid-game
    const midGameLow = session.roundHistory.length > 3 && 
                     session.roundHistory.slice(0, 3).reduce((acc, r) => acc + r.pointsEarned, 0) < 3000
    runCheck('comeback', midGameLow && session.score >= 7000)

    unlockedThisSession.forEach(id => get().unlockAchievement(id))
    return unlockedThisSession
  }
}))
