import React from 'react'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'red' | 'cyan' | 'yellow' | 'green' | 'purple' | 'gray'
  className?: string
}

export const Badge: React.FC<BadgeProps> = ({ 
  children, 
  variant = 'gray', 
  className = '' 
}) => {
  const variantStyles = {
    red: 'bg-arcade-red/20 text-arcade-red border-arcade-red/30',
    cyan: 'bg-arcade-cyan/20 text-arcade-cyan border-arcade-cyan/30',
    yellow: 'bg-arcade-yellow/20 text-arcade-yellow border-arcade-yellow/30',
    green: 'bg-arcade-green/20 text-arcade-green border-arcade-green/30',
    purple: 'bg-arcade-purple/20 text-arcade-purple border-arcade-purple/30',
    gray: 'bg-arcade-border/20 text-gray-400 border-arcade-border/30',
  }[variant]

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${variantStyles} ${className}`}>
      {children}
    </span>
  )
}
