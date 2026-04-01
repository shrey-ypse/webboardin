import React from 'react'
import { AVATAR_COUNT } from '../../lib/constants'

interface AvatarDisplayProps {
  avatar: number // 1-12
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

export const AVATAR_MAP: { emoji: string, bg: string }[] = [
  { emoji: '🦊', bg: 'bg-orange-500' },
  { emoji: '🐼', bg: 'bg-gray-200' },
  { emoji: '🐸', bg: 'bg-green-500' },
  { emoji: '🦁', bg: 'bg-yellow-600' },
  { emoji: '🐯', bg: 'bg-orange-600' },
  { emoji: '🦋', bg: 'bg-cyan-500' },
  { emoji: '🐉', bg: 'bg-red-700' },
  { emoji: '🦄', bg: 'bg-purple-400' },
  { emoji: '🤖', bg: 'bg-blue-400' },
  { emoji: '👾', bg: 'bg-indigo-600' },
  { emoji: '🎮', bg: 'bg-gray-700' },
  { emoji: '🎯', bg: 'bg-red-500' }
]

export const AvatarDisplay: React.FC<AvatarDisplayProps> = ({ 
  avatar, 
  size = 'md', 
  className = '' 
}) => {
  const index = Math.min(AVATAR_COUNT - 1, Math.max(0, avatar - 1))
  const { emoji, bg } = AVATAR_MAP[index]

  const sizeStyles = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-12 h-12 text-xl',
    lg: 'w-16 h-16 text-2xl',
    xl: 'w-24 h-24 text-4xl',
  }[size]

  return (
    <div className={`flex items-center justify-center rounded-full ${bg} ${sizeStyles} ${className} shadow-inner`}>
      <span>{emoji}</span>
    </div>
  )
}
