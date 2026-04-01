export const STORAGE_KEYS = {
  PLAYER_PROFILE: 'arcade_player',
  LEADERBOARD: 'arcade_leaderboard',
  SETTINGS: 'arcade_settings',
  CURRENT_SESSION: 'arcade_session'
}

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const item = localStorage.getItem(key)
      return item ? (JSON.parse(item) as T) : fallback
    } catch (error) {
      console.error(`Error reading from localStorage key "${key}":`, error)
      return fallback
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error(`Error writing to localStorage key "${key}":`, error)
    }
  },

  remove(key: string): void {
    localStorage.removeItem(key)
  },

  clear(): void {
    localStorage.clear()
  }
}
