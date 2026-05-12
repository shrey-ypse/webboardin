import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { updateRoomState } from '../lib/multiplayer';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import { Users, Play, LogOut, Copy, Check } from 'lucide-react';
import { cn } from '../lib/helpers';

export default function Lobby() {
  const navigate = useNavigate();
  const { session, setSession, players, setPlayers, currentUser } = useSession();
  
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const isHost = session?.host_id === currentUser?.id;

  // Protect the route
  useEffect(() => {
    if (!session || !session.session_code || !currentUser) {
      navigate('/dashboard');
    }
  }, [session, currentUser, navigate]);

  // Listen for global session updates
  useEffect(() => {
    if (session?.status === 'playing') {
      toast.success("Game starting!");
      navigate('/session');
    } else if (session?.status === 'active' && session?.host_id === currentUser?.id) {
      navigate('/setup', { state: { fromOnline: true } });
    }
  }, [session?.status, session?.host_id, currentUser?.id, navigate]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(session?.session_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Room code copied!");
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Join my Arcade Night!',
      text: `Join my vibe vault session with code: ${session?.session_code}`,
      url: window.location.origin
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        handleCopyCode();
      }
    } else {
      handleCopyCode();
    }
  };

  const handleLeaveRoom = async () => {
    if (window.confirm("Are you sure you want to leave the room?")) {
      try {
        // Delete player from DB
        await supabase.from('players').delete().match({ 
          session_id: session.id, 
          name: currentUser.name 
        });
        
        // Wipe local context state
        setSession(null);
        setPlayers([]);
        navigate('/dashboard');
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleStartGame = async () => {
    // if (players.length < 2) {
    //   toast.error("You need at least 2 players to start!");
    //   return;
    // }
    
    setLoading(true);
    try {
      // For Phase 1 crossover, we'll route the Host to the Mode Selection/Setup phase.
      // The lobby is closed. Everyone proceeds to pick settings and game mode.
      await updateRoomState(session.id, { status: 'active' });
      // The navigate happens automatically via the Realtime subscription above!
    } catch (err) {
      toast.error("Failed to start game.");
      setLoading(false);
    }
  };

  if (!session) return null; // Loading Gate

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex flex-col p-6 pt-safe pb-safe relative overflow-hidden">
      {/* Dynamic Backgrounds */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-pink-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="flex items-center justify-between z-10 relative mb-8">
        <button 
          onClick={handleLeaveRoom}
          className="px-4 py-2 bg-red-500/10 text-red-400 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-red-500/20 transition-colors"
        >
          <LogOut className="w-4 h-4" /> Leave
        </button>
        <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
          <Users className="w-4 h-4 text-white/40" />
          <span className="font-bold text-sm">{players.length}/8</span>
        </div>
      </header>

      {/* Main Code Display */}
      <div className="flex-1 flex flex-col items-center justify-center z-10 relative">
        <p className="text-white/50 font-bold uppercase tracking-widest text-sm mb-4">
          Room Code
        </p>
        <button 
          onClick={handleShare}
          className="group relative glass-card rounded-[40px] p-10 vibe-glow hover:border-indigo-500/50 transition-all active:scale-95"
        >
          <h1 className="text-7xl md:text-8xl font-black tracking-[0.2em] animate-gradient-text">
            {session.session_code}
          </h1>
          <div className="absolute -top-4 -right-4 w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-12 transition-all">
            {copied ? <Check className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current" />}
          </div>
        </button>
        <p className="text-white/40 text-sm mt-8 font-medium tracking-wide">TAP TO SHARE WITH THE GANG</p>

        {/* Players Grid */}
        <div className="w-full max-w-md mt-12">
          <div className="grid grid-cols-4 gap-4">
            <AnimatePresence>
              {players.map((p, i) => (
                <motion.div
                  key={p.id || i}
                  initial={{ opacity: 0, scale: 0.5, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="flex flex-col items-center gap-2"
                >
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl shadow-lg relative">
                    {p.avatar_emoji}
                    {p.name === currentUser.name && (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-[#1A1A24]" />
                    )}
                  </div>
                  <span className="text-[10px] font-bold truncate w-full text-center text-white/80">
                    {p.name}
                  </span>
                </motion.div>
              ))}
              
              {/* Empty Slots */}
              {Array.from({ length: 8 - players.length }).map((_, i) => (
                <motion.div 
                  key={`empty-${i}`}
                  className="flex flex-col items-center gap-2 opacity-30"
                >
                  <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-white/20 flex items-center justify-center" />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="z-10 relative mt-8">
        {isHost ? (
          <button
            onClick={handleStartGame}
            disabled={loading}
            className="w-full h-16 bg-gradient-to-r from-amber-500 to-red-600 rounded-2xl font-bold text-lg text-white flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(245,158,11,0.3)] disabled:opacity-50 disabled:grayscale transition-all active:scale-95"
          >
            {loading ? 'Starting...' : 'Start Game Night'} <Play className="w-5 h-5 fill-current" />
          </button>
        ) : (
          <div className="w-full h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center">
            <p className="font-bold text-white/60 animate-pulse">
              {session.status === 'active' ? "Host is picking the vibe..." : "Waiting for host to start..."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
