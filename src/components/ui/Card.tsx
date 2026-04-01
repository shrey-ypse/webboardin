import React from 'react'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: 'red' | 'cyan' | 'yellow' | 'green' | 'none'
  onClick?: () => void
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  className = '', 
  glow = 'none', 
  onClick, 
  ...props 
}) => {
  const glowStyles = {
    red: 'glow-red border-arcade-red/30',
    cyan: 'glow-cyan border-arcade-cyan/30',
    yellow: 'glow-yellow border-arcade-yellow/30',
    green: 'glow-green border-arcade-green/30',
    none: 'hover:border-arcade-border/50',
  }[glow]

  return (
    <div
      onClick={onClick}
      className={`bg-arcade-surface border border-arcade-border rounded-xl p-4 transition-all ${glow !== 'none' ? glowStyles : 'hover:bg-arcade-surface/50'} ${onClick ? 'cursor-pointer active:scale-95' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
