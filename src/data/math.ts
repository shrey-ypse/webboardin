export function generateMathProblem(difficulty: 'easy' | 'medium' | 'hard'): { expression: string, answer: number } {
  const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min

  if (difficulty === 'easy') {
    // Single digit addition and subtraction
    const a = randomInt(1, 9)
    const b = randomInt(1, 9)
    if (Math.random() > 0.5) {
      return { expression: `${a} + ${b} = ?`, answer: a + b }
    } else {
      const max = Math.max(a, b)
      const min = Math.min(a, b)
      return { expression: `${max} - ${min} = ?`, answer: max - min }
    }
  }

  if (difficulty === 'medium') {
    // Double digit addition/subtraction or single digit multiplication
    const type = randomInt(1, 3)
    if (type === 1) {
      const a = randomInt(10, 90)
      const b = randomInt(10, 90)
      return { expression: `${a} + ${b} = ?`, answer: a + b }
    } else if (type === 2) {
      const a = randomInt(10, 99)
      const b = randomInt(1, a)
      return { expression: `${a} - ${b} = ?`, answer: a - b }
    } else {
      const a = randomInt(2, 12)
      const b = randomInt(2, 9)
      return { expression: `${a} × ${b} = ?`, answer: a * b }
    }
  }

  // Hard: Double digit multiplication or multi-step
  const isMultiStep = Math.random() > 0.5
  if (!isMultiStep) {
    const a = randomInt(11, 20)
    const b = randomInt(3, 12)
    return { expression: `${a} × ${b} = ?`, answer: a * b }
  } else {
    // a + b × c or (a + b) × c
    const a = randomInt(2, 20)
    const b = randomInt(2, 10)
    const c = randomInt(2, 5)
    
    if (Math.random() > 0.5) {
      // a + (b * c)
      return { expression: `${a} + ${b} × ${c} = ?`, answer: a + (b * c) }
    } else {
      // (a + b) * c
      return { expression: `(${a} + ${b}) × ${c} = ?`, answer: (a + b) * c }
    }
  }
}
