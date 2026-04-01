import React, { useState, useEffect, useRef } from 'react'

interface ScoreDisplayProps {
  score: number
  animated?: boolean
  className?: string
}

export const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ 
  score, 
  animated = true, 
  className = '' 
}) => {
  const [displayValue, setDisplayValue] = useState(score)
  const prevValue = useRef(score)
  const animationRef = useRef<number>()

  useEffect(() => {
    if (!animated) {
      setDisplayValue(score)
      return
    }

    if (prevValue.current === score) return

    const start = prevValue.current
    const end = score
    const duration = 600 // ms
    const startTime = performance.now()

    const animate = (time: number) => {
      const elapsed = time - startTime
      const progress = Math.min(elapsed / duration, 1)
      
      // Easing function (out-quad)
      const ease = progress * (2 - progress)
      
      const current = Math.round(start + (end - start) * ease)
      setDisplayValue(current)

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate)
      } else {
        prevValue.current = score
      }
    }

    animationRef.current = requestAnimationFrame(animate)
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [score, animated])

  return (
    <div className={`font-mono font-bold text-arcade-yellow tracking-tighter ${className}`}>
      {displayValue.toLocaleString()}
    </div>
  )
}
