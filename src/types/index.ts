// Player
export interface PlayerProfile {
  id: string
  username: string
  avatar: number  // 1-12, maps to preset avatar
  createdAt: string
  stats: PlayerStats
}

export interface PlayerStats {
  totalGamesPlayed: number
  totalScore: number
  highScores: Record<GameType, number>  // best score per game
  gamesWon: number
  winStreak: number
  currentStreak: number
  achievements: AchievementId[]
  lastPlayedAt: string
}

// Games
export type GameType = 
  | 'trivia' 
  | 'word-bomb' 
  | 'reaction' 
  | 'memory' 
  | 'math-blitz' 
  | 'imposter' 
  | 'voting' 
  | 'music-quiz' 
  | 'truth-dare' 
  | 'drawing'

export type GamePhase = 
  | 'idle'          // not started
  | 'intro'         // countdown / instructions
  | 'playing'       // active gameplay
  | 'between'       // between rounds/questions
  | 'gameover'      // game ended, show results

export interface GameSession {
  gameType: GameType
  phase: GamePhase
  score: number
  round: number
  totalRounds: number
  timeRemaining: number
  isNewHighScore: boolean
  startedAt: string
  endedAt?: string
  roundHistory: RoundResult[]
}

export interface RoundResult {
  round: number
  pointsEarned: number
  wasCorrect: boolean
  timeTaken: number  // ms
  data: Record<string, unknown>  // game-specific per-round data
}

// Questions
export interface BaseQuestion {
  id: string
  gameType: GameType
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface TriviaQuestion extends BaseQuestion {
  gameType: 'trivia'
  category: string
  question: string
  correctAnswer: string
  options: [string, string, string, string]
}

export interface ImposterWord {
  id: string
  gameType: 'imposter'
  word: string
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface VotingPrompt {
  id: string
  gameType: 'voting'
  prompt: string  // "Most likely to..."
}

export interface MusicQuestion extends BaseQuestion {
  gameType: 'music-quiz'
  category: 'english' | 'bollywood' | 'telugu'
  clue: string
  correctAnswer: string
  alternateAnswers: string[]
}

export interface TruthQuestion {
  id: string
  type: 'truth'
  question: string
}

export interface DareChallenge {
  id: string
  type: 'dare'
  challenge: string
}

export interface DrawingWord {
  id: string
  word: string
  difficulty: 'easy' | 'medium' | 'hard'
  category: string
}

// Achievements
export type AchievementId =
  | 'first_game'
  | 'first_win'
  | 'hat_trick'
  | 'speed_demon'
  | 'perfect_round'
  | 'trivia_master'
  | 'math_genius'
  | 'night_owl'
  | 'early_bird'
  | 'veteran'
  | 'high_scorer'
  | 'all_games'
  | 'comeback'
  | 'streak_5'
  | 'streak_10'

export interface Achievement {
  id: AchievementId
  name: string
  description: string
  icon: string
}

// Leaderboard
export interface LeaderboardEntry {
  gameType: GameType
  score: number
  date: string
  playerName: string
}

// Settings
export interface AppSettings {
  soundEnabled: boolean
  volume: number  // 0-1
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed'
  theme: 'dark'   // only dark for now
}
