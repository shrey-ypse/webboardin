import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { SessionProvider } from './context/SessionContext';

// Pages
import Landing from './pages/Landing';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Setup from './pages/Setup';
import PlayerEntry from './pages/PlayerEntry';
import PlaylistBuilder from './pages/PlaylistBuilder';
import VibeSelection from './pages/VibeSelection';
import PickGame from './pages/PickGame';
import GameSession from './pages/GameSession';
import SessionEnd from './pages/SessionEnd';
import Settings from './pages/Settings';
import Lobby from './pages/Lobby';

function App() {
  return (
    <SessionProvider>
      <Router>
        <div className="min-h-screen bg-[#0A0A0F] text-white selection:bg-indigo-500/30">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/setup" element={<Setup />} />
            <Route path="/players" element={<PlayerEntry />} />
            <Route path="/vibe-selection" element={<VibeSelection />} />
            <Route path="/playlist" element={<PlaylistBuilder />} />
            <Route path="/pick-game" element={<PickGame />} />
            <Route path="/lobby" element={<Lobby />} />
            <Route path="/session" element={<GameSession />} />
            <Route path="/session-end" element={<SessionEnd />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
          <Toaster 
            position="bottom-center"
            toastOptions={{
              style: {
                background: '#1A1A24',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
              },
            }}
          />
        </div>
      </Router>
    </SessionProvider>
  );
}

export default App;
