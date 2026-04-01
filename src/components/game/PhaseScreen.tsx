import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { GameSession, GameType, GamePhase } from '../../types'
import { GAME_CONFIG } from '../../lib/constants'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { ScoreDisplay } from '../ui/ScoreDisplay'
import { useGameStore } from '../../stores/gameStore'

interface PhaseScreenProps {
  phase: GamePhase
  gameType: GameType
  session?: GameSession | null
  onStart: (rounds: number) => void
  onReplay: () => void
  onExit: () => void
}

export const PhaseScreen: React.FC<PhaseScreenProps> = ({ 
  phase, 
  gameType, 
  session, 
  onStart, 
  onReplay, 
  onExit 
}) => {
  const [rounds, setRounds] = useState(GAME_CONFIG[gameType].defaultRounds)
  const [countdown, setCountdown] = useState(3)
  const navigate = useNavigate()

  useEffect(() => {
    if (phase === 'intro') {
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer)
            // Parent should handle phase transition to playing
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [phase])

  if (phase === 'idle') {
    const config = GAME_CONFIG[gameType]
    return (
      <div className="flex flex-col items-center justify-center p-8 max-w-xl mx-auto text-center space-y-8 animate-in fade-in duration-500">
        <div className="space-y-4">
          <div className="text-6xl mb-4 transform hover:scale-110 transition-transform cursor-default select-none group">
            {config.icon}
          </div>
          <h1 className="text-4xl font-display font-black text-white italic uppercase tracking-tighter glow-text">
            {config.name}
          </h1>
          <p className="text-white/60 text-lg leading-relaxed">{config.description}</p>
        </div>

        <Card className="w-full bg-arcade-surface/50 p-6 space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between items-center px-2">
              <span className="text-sm font-mono text-white/50 uppercase tracking-widest">ROUNDS</span>
              <span className="text-lg font-mono font-bold text-arcade-cyan tracking-tighter">{rounds}</span>
            </div>
            <input 
              type="range" 
              min={config.minRounds} 
              max={config.maxRounds} 
              step="1" 
              value={rounds} 
              onChange={(e) => setRounds(parseInt(e.target.value))}
              className="w-full h-2 bg-arcade-border rounded-full appearance-none cursor-pointer accent-arcade-cyan"
            />
            <div className="flex justify-between px-1">
              <span className="text-[10px] font-mono text-white/30">{config.minRounds}</span>
              <span className="text-[10px] font-mono text-white/30">{config.maxRounds}</span>
            </div>
          </div>

          <Button 
            className="w-full py-6 text-xl tracking-widest"
            onClick={() => onStart(rounds)}
          >
            START GAME
          </Button>
        </Card>
        
        <button 
          onClick={onExit}
          className="text-white/40 hover:text-white transition-colors uppercase font-mono text-xs tracking-widest"
        >
          &larr; Back to select
        </button>
      </div>
    )
  }

  if (phase === 'intro') {
    return (
      <div className="flex items-center justify-center h-[400px] animate-in fade-in zoom-in duration-300">
        <div className="text-9xl font-display font-black italic text-arcade-yellow glow-yellow-text animate-pulse-fast">
          {countdown > 0 ? countdown : 'GO!'}
        </div>
      </div>
    )
  }

  if (phase === 'between' && session) {
    const lastRoundResult = session.roundHistory[session.roundHistory.length - 1]
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-center animate-in fade-in slide-in-from-bottom duration-300">
        <h2 className="text-3xl font-display font-bold text-white mb-2 uppercase italic tracking-tight">Round {session.round} Complete!</h2>
        {lastRoundResult?.wasCorrect ? (
          <div className="space-y-2">
             <div className="text-arcade-green text-6xl font-black mb-4 animate-bounce">+{lastRoundResult.pointsEarned}</div>
             <p className="text-white/60 font-mono text-sm tracking-widest">STREAK MULTIPLIER ACTIVE! 🔥</p>
          </div>
        ) : (
          <div className="text-arcade-red text-6xl font-black mb-4 grayscale opacity-50">MISS! ✗</div>
        )}
      </div>
    )
  }

  if (phase === 'gameover' && session) {
    return (
      <div className="flex flex-col items-center p-8 max-w-2xl mx-auto animate-in fade-in duration-700">
        {session.isNewHighScore && (
          <div className="w-full bg-arcade-yellow/10 border border-arcade-yellow/30 py-3 text-center rounded-xl mb-8 animate-bounce">
            <span className="text-arcade-yellow font-display font-bold tracking-widest">🏆 NEW HIGH SCORE! 🎉</span>
          </div>
        )}

        <div className="text-center mb-10 space-y-2">
          <h1 className="text-5xl font-display font-black text-white italic uppercase tracking-tighter underline decoration-arcade-red decoration-4 transition-all duration-300">GAME OVER</h1>
          <p className="text-white/40 font-mono tracking-widest uppercase text-sm">Session Complete</p>
        </div>

        <div className="flex items-center justify-center gap-20 mb-12">
          <div className="text-center space-y-1">
            <ScoreDisplay score={session.score} className="text-7xl font-black italic tracking-tighter glow-yellow-text" />
            <p className="text-white/30 text-xs font-mono uppercase tracking-widest">FINAL SCORE</p>
          </div>
        </div>

        <div className="w-full bg-arcade-surface/30 border border-arcade-border rounded-2xl overflow-hidden mb-12">
          <table className="w-full text-left font-mono text-sm">
            <thead className="bg-arcade-surface/60 border-b border-arcade-border text-white/40 uppercase text-[10px] tracking-widest">
              <tr>
                <th className="px-6 py-3 font-medium">Round</th>
                <th className="px-6 py-3 font-medium text-center">Result</th>
                <th className="px-6 py-3 font-medium text-center">Time</th>
                <th className="px-6 py-3 font-medium text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-arcade-border/50">
              {session.roundHistory.map((r, i) => (
                <tr key={i} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-3 text-white/60">#{r.round}</td>
                  <td className="px-6 py-3 text-center">
                    {r.wasCorrect ? <span className="text-arcade-green font-bold">✓</span> : <span className="text-arcade-red font-bold">✗</span>}
                  </td>
                  <td className="px-6 py-3 text-center text-white/50">{r.timeTaken}ms</td>
                  <td className="px-6 py-3 text-right font-bold text-white">+{r.pointsEarned}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full px-4">
          <Button variant="primary" className="flex-1 py-5 uppercase tracking-widest text-lg" onClick={onReplay}>
            PLAY AGAIN
          </Button>
          <Button variant="secondary" className="flex-1 py-5 uppercase tracking-widest text-lg" onClick={() => navigate('/select')}>
            TRY ANOTHER
          </Button>
        </div>
      </div>
    )
  }

  return null
}
