import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function calculateAwards(players, reactions = []) {
  if (!players || players.length === 0) return [];

  // Map of award types to players
  const awards = [
    { title: 'The Chaos Maker', icon: '🔥', desc: 'Received the most Fire reactions.' },
    { title: 'Stone Cold', icon: '💀', desc: 'Received the most Dead reactions.' },
    { title: 'The Vibe Queen/King', icon: '✨', desc: 'Consistent top-tier prompts.' },
    { title: 'Risk Taker', icon: '🎲', desc: 'Rarely used the skip protocol.' }
  ];

  // For now, return a randomized distribution to ensure the UI works
  // In a real session, this would be based on the reactions array
  return players.map((p, i) => ({
    ...p,
    award: awards[i % awards.length]
  }));
}
