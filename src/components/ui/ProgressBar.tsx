import React from 'react'

interface ProgressBarProps {
  value: number
  max?: number
  color?: 'red' | 'cyan' | 'yellow' | 'green'
  animated?: boolean
  label?: string
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ 
  value, 
  max = 100, 
  color = 'cyan', 
  animated = true, 
  label 
}) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100))

  const colorStyles = {
    red: 'bg-arcade-red shadow-[0_0_10px_rgba(255,45,85,0.7)]',
    cyan: 'bg-arcade-cyan shadow-[0_0_10px_rgba(0,240,255,0.7)]',
    yellow: 'bg-arcade-yellow shadow-[0_0_10px_rgba(255,204,0,0.7)]',
    green: 'bg-arcade-green shadow-[0_0_10px_rgba(0,255,136,0.7)]',
  }[color]

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between items-center mb-1.5 px-1">
          <span className="text-sm font-mono text-white/70 uppercase tracking-wider">{label}</span>
          <span className="text-sm font-mono text-white">{Math.round(percentage)}%</span>
        </div>
      )}
      <div className="h-2.5 w-full bg-arcade-surface border border-arcade-border rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-300 ease-out ${colorStyles} ${animated ? 'animate-pulse-fast' : ''}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
