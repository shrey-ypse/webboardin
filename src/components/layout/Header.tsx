import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { usePlayerStore } from '../../stores/playerStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { AvatarDisplay } from '../ui/AvatarDisplay'
import { Button } from '../ui/Button'

export const Header: React.FC = () => {
  const { profile } = usePlayerStore()
  const { soundEnabled, updateSettings } = useSettingsStore()
  const navigate = useNavigate()

  return (
    <header className="fixed top-0 left-0 w-full h-16 bg-arcade-surface/80 backdrop-blur-md border-b border-arcade-border z-40 px-6 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-3 group">
        <div className="w-10 h-10 bg-arcade-red flex items-center justify-center rounded-lg glow-red group-hover:scale-110 transition-transform">
          <span className="text-xl">🕹️</span>
        </div>
        <span className="text-xl font-display font-bold tracking-tighter text-white group-hover:text-arcade-cyan transition-colors">
          ARCADE NIGHT
        </span>
      </Link>

      <div className="flex items-center gap-4">
        {profile ? (
          <>
            <button 
              onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
              className={`p-2 rounded-lg transition-colors ${soundEnabled ? 'text-arcade-yellow hover:bg-arcade-yellow/10' : 'text-gray-500 hover:bg-gray-500/10'}`}
              title={soundEnabled ? 'Mute' : 'Unmute'}
            >
              {soundEnabled ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              )}
            </button>
            <Link 
              to="/leaderboard" 
              className="p-2 text-arcade-cyan hover:bg-arcade-cyan/10 rounded-lg transition-colors"
              title="Leaderboard"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </Link>
            <button 
              onClick={() => navigate('/profile')} 
              className="flex items-center gap-3 pl-3 py-1.5 hover:bg-white/5 rounded-full transition-colors group"
            >
              <span className="hidden sm:inline text-sm font-medium text-white/90 group-hover:text-white transition-colors">
                {profile.username}
              </span>
              <AvatarDisplay avatar={profile.avatar} size="sm" />
            </button>
          </>
        ) : (
          <Button size="sm" onClick={() => navigate('/')}>
            Set Username
          </Button>
        )}
      </div>
    </header>
  )
}
