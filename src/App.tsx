import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

// Simple placeholder components for Phase 1 (until replaced in Phase 4)
const HomePage = () => <div className="p-8 text-center"><h1 className="text-4xl font-display glow-cyan text-arcade-cyan">ARCADE NIGHT</h1><p className="mt-4">Loading player setup...</p></div>
const GameSelectPage = () => <div className="p-8"><h2>Game Selection</h2></div>
const GamePage = () => <div className="p-8"><h2>Active Game</h2></div>
const LeaderboardPage = () => <div className="p-8"><h2>Leaderboard</h2></div>
const ProfilePage = () => <div className="p-8"><h2>Player Profile</h2></div>
const NotFoundPage = () => (
  <div className="flex min-h-screen flex-col items-center justify-center p-8 text-center italic">
    <h1 className="text-6xl font-display text-arcade-red">404</h1>
    <p className="mt-4 text-xl">Page not found</p>
    <button onClick={() => window.history.back()} className="mt-6 rounded bg-arcade-surface px-6 py-2 border border-arcade-border hover:bg-arcade-border transition-colors">
      Back to safety
    </button>
  </div>
)

const App: React.FC = () => {
  // Logic from instruction 7: redirect to home for setup if no profile would go here (implemented in store later)
  
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/select" element={<GameSelectPage />} />
        <Route path="/game/:gameType" element={<GamePage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
