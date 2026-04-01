import React from 'react'
import { useGameStore } from '../../stores/gameStore'
import { ScoreDisplay } from '../ui/ScoreDisplay'
import { GameTimer } from './GameTimer'

export const GameHUD: React.FC = () => {
  const { session } = useGameStore()
  if (!session) return null

  const isTimeCritical = session.timeRemaining <= 3 && session.timeRemaining > 0

  return (
    <div className="flex items-center justify-between py-4 px-6 bg-arcade-surface/30 rounded-2xl border border-arcade-border backdrop-blur-sm">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-mono text-white/50 uppercase tracking-widest leading-none">ROUND</span>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-display font-bold text-white leading-none tracking-tighter">
            {Math.min(session.round + 1, session.totalRounds)}
          </span>
          <span className="text-sm font-mono text-white/30">/ {session.totalRounds}</span>
        </div>
      </div>

      <div className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${isTimeCritical ? 'bg-arcade-red/10 scale-105' : ''}`}>
        <GameTimer 
          timeLimit={session.totalRounds > 0 ? 15 : 0} // Standard limit if 0 session time remaining
          timeRemaining={session.timeRemaining} 
        />
      </div>

      <div className="flex flex-col items-end gap-1">
        <span className="text-xs font-mono text-white/50 uppercase tracking-widest leading-none">SCORE</span>
        <ScoreDisplay 
          score={session.score} 
          className="text-2xl leading-none" 
        />
      </div>
    </div>
  )
}
