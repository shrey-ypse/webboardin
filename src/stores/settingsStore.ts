import { create } from 'zustand'
import { AppSettings } from '../types'
import { storage, STORAGE_KEYS } from '../lib/storage'

interface SettingsState extends AppSettings {
  initSettings: () => void
  updateSettings: (updates: Partial<AppSettings>) => void
}

const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  volume: 0.5,
  difficulty: 'mixed',
  theme: 'dark'
}

export const useSettingsStore = create<SettingsState>((set) => ({
  ...DEFAULT_SETTINGS,

  initSettings: () => {
    const saved = storage.get<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)
    set({ ...saved })
  },

  updateSettings: (updates) => {
    set((state) => {
      const newState = { ...state, ...updates }
      const { initSettings, updateSettings, ...dataToSave } = newState
      storage.set(STORAGE_KEYS.SETTINGS, dataToSave as AppSettings)
      return newState
    })
  }
}))
