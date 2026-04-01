import React, { useEffect, useState } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { GAME_CONFIG } from '../../lib/constants'
import { GameHUD } from './GameHUD'
import { GameType } from '../../types'

interface GameWrapperProps {
  gameType: GameType
  children: React.ReactNode
}

export const GameWrapper: React.FC<GameWrapperProps> = ({ 
  gameType, 
  children 
}) => {
  const { session, tickTimer, setPhase } = useGameStore()
  const [isPaused, setIsPaused] = useState(false)
  const config = GAME_CONFIG[gameType]

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (session?.phase === 'playing' && !isPaused && session.timeRemaining > 0) {
      interval = setInterval(() => {
        tickTimer()
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [session?.phase, isPaused, session?.timeRemaining, tickTimer])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && session?.phase === 'playing') {
        setIsPaused(prev => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [session?.phase])

  if (!session) return null

  return (
    <div className="relative max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 flex items-center justify-center rounded-lg text-2xl bg-${config.color}/20 text-${config.color} border border-${config.color}/30 shadow-md`}>
            {config.icon}
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-white uppercase italic">
            {config.name}
          </h1>
        </div>
        
        {session.phase === 'playing' && (
          <button 
            onClick={() => setIsPaused(true)}
            className="p-2 text-white/50 hover:text-white hover:bg-white/10 rounded-lg transition-colors group"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" />
            </svg>
          </button>
        )}
      </div>

      {(session.phase === 'playing' || session.phase === 'between') && (
        <GameHUD />
      )}

      <div className="relative min-h-[400px] bg-arcade-surface border border-arcade-border rounded-3xl p-6 shadow-2xl overflow-hidden">
        {children}

        {isPaused && (
          <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in zoom-in duration-200">
            <h2 className="text-5xl font-display font-black text-white italic tracking-tighter mb-8 uppercase glow-cyan-text">
              PAUSED
            </h2>
            <div className="flex flex-col gap-4 w-60">
              <button 
                onClick={() => setIsPaused(false)}
                className="w-full py-4 bg-arcade-cyan text-arcade-bg font-display font-bold rounded-xl tracking-widest hover:scale-105 transition-transform"
              >
                RESUME
              </button>
              <button 
                onClick={() => window.location.href = '/select'}
                className="w-full py-4 border border-arcade-border text-white/70 font-display font-bold rounded-xl tracking-widest hover:bg-arcade-border transition-colors uppercase"
              >
                Quit Game
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
