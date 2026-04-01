export function shuffle<T>(array: T[]): T[] {
  const newArray = [...array]
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]]
  }
  return newArray
}

export function pickRandom<T>(array: T[], count: number, excludeIds?: string[]): T[] {
  const filtered = excludeIds 
    ? array.filter((item: any) => !excludeIds.includes(item.id)) 
    : array
    
  return shuffle(filtered).slice(0, count)
}

export function formatTime(ms: number): string {
  if (ms < 1000) return `0.${Math.floor(ms / 100)}s`
  return `${(ms / 1000).toFixed(1)}s`
}

export function formatScore(score: number): string {
  return score.toLocaleString()
}

export function fuzzyMatch(input: string, target: string): boolean {
  const normalize = (s: string) => s.toLowerCase().trim().replace(/[^\w\s]/g, '')
  const normInput = normalize(input)
  const normTarget = normalize(target)
  
  if (normInput === normTarget) return true
  if (normInput.length >= 3 && normTarget.includes(normInput)) return true
  
  return levenshteinDistance(normInput, normTarget) <= 2 && normTarget.length > 4
}

export function levenshteinDistance(a: string, b: string): number {
  const matrix = Array.from({ length: a.length + 1 }, () => 
    new Array(b.length + 1).fill(0)
  )

  for (let i = 0; i <= a.length; i++) matrix[i][0] = i
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1],
          matrix[i - 1][j],
          matrix[i][j - 1]
        ) + 1
      }
    }
  }

  return matrix[a.length][b.length]
}

export function generateId(): string {
  try {
    return crypto.randomUUID()
  } catch (e) {
    return Date.now().toString(36) + Math.random().toString(36).substring(2)
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}
