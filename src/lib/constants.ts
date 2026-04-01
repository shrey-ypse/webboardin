import { GameType, Achievement, AchievementId } from '../types'

export const GAME_CONFIG: Record<GameType, { name: string, description: string, icon: string, color: string, minRounds: number, maxRounds: number, defaultRounds: number, defaultTimeLimit: number }> = {
  trivia: { 
    name: 'Trivia Blitz', 
    description: 'Test your knowledge across multiple categories', 
    icon: '🧠', 
    color: 'arcade-cyan', 
    minRounds: 5, 
    maxRounds: 20, 
    defaultRounds: 10, 
    defaultTimeLimit: 15 
  },
  'word-bomb': { 
    name: 'Word Bomb', 
    description: 'Type a word containing the letters before time runs out', 
    icon: '💣', 
    color: 'arcade-red', 
    minRounds: 5, 
    maxRounds: 50, 
    defaultRounds: 10, 
    defaultTimeLimit: 7 
  },
  reaction: { 
    name: 'Reaction Rush', 
    description: 'Tap as fast as you can when the screen flashes', 
    icon: '⚡', 
    color: 'arcade-yellow', 
    minRounds: 3, 
    maxRounds: 10, 
    defaultRounds: 5, 
    defaultTimeLimit: 3 
  },
  memory: { 
    name: 'Memory Matrix', 
    description: 'Memorize and replicate the pattern', 
    icon: '🔮', 
    color: 'arcade-purple', 
    minRounds: 3, 
    maxRounds: 15, 
    defaultRounds: 8, 
    defaultTimeLimit: 5 
  },
  'math-blitz': { 
    name: 'Math Blitz', 
    description: 'Solve mental math problems as fast as you can', 
    icon: '➗', 
    color: 'arcade-green', 
    minRounds: 5, 
    maxRounds: 20, 
    defaultRounds: 10, 
    defaultTimeLimit: 20 
  },
  imposter: { 
    name: 'Imposter', 
    description: 'You got a random word — describe it without saying it', 
    icon: '🕵️', 
    color: 'arcade-red', 
    minRounds: 3, 
    maxRounds: 10, 
    defaultRounds: 5, 
    defaultTimeLimit: 30 
  },
  voting: { 
    name: 'Voting Frenzy', 
    description: 'Answer "most likely to..." prompts about yourself', 
    icon: '🗳️', 
    color: 'arcade-cyan', 
    minRounds: 5, 
    maxRounds: 15, 
    defaultRounds: 8, 
    defaultTimeLimit: 20 
  },
  'music-quiz': { 
    name: 'Music Quiz', 
    description: 'Guess the song from lyric clues', 
    icon: '🎵', 
    color: 'arcade-yellow', 
    minRounds: 5, 
    maxRounds: 20, 
    defaultRounds: 10, 
    defaultTimeLimit: 20 
  },
  'truth-dare': { 
    name: 'Truth or Dare', 
    description: 'Answer truths or complete dares solo', 
    icon: '🎭', 
    color: 'arcade-purple', 
    minRounds: 4, 
    maxRounds: 12, 
    defaultRounds: 8, 
    defaultTimeLimit: 60 
  },
  drawing: { 
    name: 'Drawing', 
    description: 'Draw the word — then rate your own drawing', 
    icon: '🎨', 
    color: 'arcade-green', 
    minRounds: 3, 
    maxRounds: 10, 
    defaultRounds: 5, 
    defaultTimeLimit: 60 
  }
}

export const ACHIEVEMENT_DEFINITIONS: Record<AchievementId, Achievement> = {
  first_game: { id: 'first_game', name: 'First Game', description: 'Complete your first mini-game', icon: '🎮' },
  first_win: { id: 'first_win', name: 'First Win', description: 'Win your first game', icon: '🏆' },
  hat_trick: { id: 'hat_trick', name: 'Hat Trick', description: 'Win 3 games in a row', icon: '🎩' },
  speed_demon: { id: 'speed_demon', name: 'Speed Demon', description: 'Answer correctly in under 1 second', icon: '⚡' },
  perfect_round: { id: 'perfect_round', name: 'Perfect Round', description: 'Complete a round with 100% accuracy', icon: '💎' },
  trivia_master: { id: 'trivia_master', name: 'Trivia Master', description: 'Score over 8000 in Trivia Blitz', icon: '🧠' },
  math_genius: { id: 'math_genius', name: 'Math Genius', description: 'Get all math problems correct in a single game', icon: '🔢' },
  night_owl: { id: 'night_owl', name: 'Night Owl', description: 'Play a game between 11 PM and 4 AM', icon: '🦉' },
  early_bird: { id: 'early_bird', name: 'Early Bird', description: 'Play a game between 5 AM and 8 AM', icon: '🌅' },
  veteran: { id: 'veteran', name: 'Veteran Player', description: 'Play a total of 50 games', icon: '🎖️' },
  high_scorer: { id: 'high_scorer', name: 'High Scorer', description: 'Reach a score of 9500 in any game', icon: '🔥' },
  all_games: { id: 'all_games', name: 'Game Explorer', description: 'Play every single game type at least once', icon: '🗺️' },
  comeback: { id: 'comeback', name: 'The Comeback Kid', description: 'Win a game after trailing behind', icon: '↩️' },
  streak_5: { id: 'streak_5', name: 'On Fire', description: 'Reach a 5-game winning streak', icon: '🔥' },
  streak_10: { id: 'streak_10', name: 'Unstoppable', description: 'Reach a 10-game winning streak', icon: '🚀' }
}

export const ALL_GAME_TYPES: GameType[] = [
  'trivia', 'word-bomb', 'reaction', 'memory', 'math-blitz', 
  'imposter', 'voting', 'music-quiz', 'truth-dare', 'drawing'
]

export const MAX_LEADERBOARD_ENTRIES = 10
export const AVATAR_COUNT = 12
