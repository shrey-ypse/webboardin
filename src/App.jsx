import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { SessionProvider, useSession } from './context/SessionContext';
import { MultiplayerProvider } from './context/MultiplayerContext';
import { AnimatePresence, motion } from 'framer-motion';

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
import CreateRoom from './pages/CreateRoom';
import JoinRoom from './pages/JoinRoom';
import OnlineLobby from './pages/OnlineLobby';
import SystemGuide from './components/ui/SystemGuide';
import FeedbackBanner from './components/ui/FeedbackBanner';
import { useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

function App() {
  return (
    <SessionProvider>
      <MultiplayerProvider>
        <Router>
          <AppContent />
        </Router>
      </MultiplayerProvider>
    </SessionProvider>
  );
}

function LoadingOverlay() {
  const [visible, setVisible] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 800);
    return () => clearTimeout(timer);
  }, [location]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] bg-[#050507] flex flex-col items-center justify-center pointer-events-none"
        >
          <div className="absolute inset-0 noise-overlay opacity-10" />
          <div className="w-64 h-1 bg-white/5 rounded-full overflow-hidden relative">
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="absolute inset-0 bg-cyan-500 shadow-[0_0_20px_rgba(0,242,255,0.8)]"
            />
          </div>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 text-[8px] font-black uppercase tracking-[0.6em] text-cyan-400"
          >
            SYNCHRONIZING_ENVIRONMENT_v4.0
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ReconnectOverlay() {
  const { isMultiplayer, connectionStatus } = useSession();
  
  if (!isMultiplayer || (connectionStatus !== 'CONNECTING' && connectionStatus !== 'DISCONNECTED')) {
    return null;
  }
  
  return (
    <div className="fixed inset-0 z-[300] bg-[#050507]/90 backdrop-blur-md flex flex-col items-center justify-center pointer-events-auto">
      <div className="absolute inset-0 noise-overlay opacity-20" />
      <div className="relative z-10 text-center space-y-6 max-w-sm px-6">
        <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto cyber-glow-cyan" />
        <div className="space-y-2">
          <h2 className="text-xl font-black uppercase tracking-widest text-cyan-400">CONNECTION_LOST</h2>
          <p className="text-xs font-black text-white/60 uppercase tracking-widest leading-relaxed">
            Re-establishing neural link with Supabase Orbit...
          </p>
        </div>
        <p className="text-[8px] font-mono text-cyan-500/40 uppercase tracking-[0.3em] animate-pulse">
          STATUS: {connectionStatus}
        </p>
      </div>
    </div>
  );
}

function AppContent() {
  const location = useLocation();
  const page = location.pathname.substring(1) || 'landing';

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white selection:bg-indigo-500/30 overflow-x-hidden">
      <LoadingOverlay />
      <ReconnectOverlay />
      <SystemGuide page={page} />
      <FeedbackBanner />
      <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/setup" element={<Setup />} />
              <Route path="/players" element={<PlayerEntry />} />
              <Route path="/vibe-selection" element={<VibeSelection />} />
              <Route path="/playlist" element={<PlaylistBuilder />} />
              <Route path="/pick-game" element={<PickGame />} />
              <Route path="/session" element={<GameSession />} />
              <Route path="/session-end" element={<SessionEnd />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/create-room" element={<CreateRoom />} />
              <Route path="/join-room" element={<JoinRoom />} />
              <Route path="/online-lobby" element={<OnlineLobby />} />
            </Routes>
          </AnimatePresence>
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
  );
}

export default App;
