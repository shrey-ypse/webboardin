import React from 'react'

interface GameTimerProps {
  timeLimit: number
  timeRemaining: number
}

export const GameTimer: React.FC<GameTimerProps> = ({ 
  timeLimit, 
  timeRemaining 
}) => {
  const percentage = (timeRemaining / timeLimit) * 100
  const radius = 24
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  const getColor = () => {
    if (percentage > 60) return 'stroke-arcade-green'
    if (percentage > 30) return 'stroke-arcade-yellow'
    return 'stroke-arcade-red animate-pulse'
  }

  return (
    <div className="relative flex items-center justify-center">
      <svg className="w-14 h-14 transform -rotate-90">
        <circle
          cx="28"
          cy="28"
          r={radius}
          stroke="currentColor"
          strokeWidth="4"
          fill="transparent"
          className="text-arcade-border"
        />
        <circle
          cx="28"
          cy="28"
          r={radius}
          stroke="currentColor"
          strokeWidth="4"
          fill="transparent"
          strokeDasharray={circumference}
          style={{ 
            strokeDashoffset: offset, 
            transition: 'stroke-dashoffset 1s linear, stroke 0.3s ease' 
          }}
          className={getColor()}
        />
      </svg>
      <span className={`absolute font-mono font-bold text-lg ${percentage <= 30 ? 'text-arcade-red' : 'text-white'}`}>
        {timeRemaining}
      </span>
    </div>
  )
}
