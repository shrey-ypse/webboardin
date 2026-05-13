import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { Plus, Shuffle, Trash2, ArrowRight, UserPlus, Users, ChevronRight, ArrowLeft, Minus } from 'lucide-react';
import { createLocalSession, addPlayersToSession } from '../lib/sessionManager';
import { toast } from 'react-hot-toast';
import { cn } from '../lib/helpers';
import { sounds } from '../lib/audio';

const avatars = ['🎮', '🔥', '💀', '⚡', '🎯', '🌟', '👑', '🎭', '🦁', '🐯', '😈', '🌶️'];

const PlayerEntry = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, setSession, setPlayers: setContextPlayers, currentUser } = useSession();
  
  const from = location.state?.from || 'arcade';
  // Mobile Keyboard Handling
  const handleFocus = (e) => {
    setTimeout(() => {
      e.target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
  };

  const dismissKeyboard = (e) => {
    // Only dismiss if clicking the background, not children
    if (e.target === e.currentTarget) {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    }
  };
  
  const [players, setPlayers] = useState([
    { name: '', avatar_emoji: '🎮' },
    { name: '', avatar_emoji: '🔥' }
  ]);
  const [isStarting, setIsStarting] = useState(false);

  const addPlayer = () => {
    if (players.length < 10) {
      sounds.tap();
      setPlayers([...players, { name: '', avatar_emoji: avatars[players.length % avatars.length] }]);
    }
  };

  const removePlayer = (index) => {
    if (players.length > 2) {
      sounds.tap();
      setPlayers(players.filter((_, i) => i !== index));
    }
  };

  const updatePlayer = (index, field, value) => {
    setPlayers(prev => prev.map((p, i) => i === index ? { ...p, [field]: value } : p));
  };

  const randomSync = () => {
    sounds.success();
    const randomNames = ['VibeLord', 'ChaosKing', 'VaultMaster', 'PixelGhost', 'NeonRebel', 'CyberPunk'];
    setPlayers(players.map((p, i) => ({
      ...p,
      name: p.name || randomNames[i % randomNames.length],
      avatar_emoji: avatars[Math.floor(Math.random() * avatars.length)]
    })));
    toast.success("ENTITIES_SYNCHRONIZED");
  };

  const handleNext = async () => {
    const validPlayers = players.filter(p => p.name.trim() !== '');
    if (validPlayers.length < 2) {
      toast.error('Insufficient entities. Minimum 2 required.');
      return;
    }
    
    setIsStarting(true);
    sounds.success();
    try {
      const newSession = await createLocalSession({
        context: session.context || 'all',
        intensity: session.intensity || 'fun',
        language: session.language || 'english',
        playlist: session.playlist && session.playlist.length > 0 ? session.playlist : ['truth_or_dare'],
        roundsPerGame: session.rounds_per_game || 5,
        hostId: currentUser?.id,
        shuffledGames: session.mode === 'arcade_night' ? [
          'truth_or_dare',
          'never_have_i_ever',
          'would_you_rather',
          'roast_roulette',
          'confession_box',
          'most_likely_to'
        ].sort(() => Math.random() - 0.5) : null
      });

      const playerNames = validPlayers.map(p => p.name);
      const playerEmojis = validPlayers.map(p => p.avatar_emoji);
      const dbPlayers = await addPlayersToSession(newSession.id, playerNames, playerEmojis);

      setSession(newSession);
      setContextPlayers(dbPlayers);
      
      navigate('/session');
    } catch (error) {
      console.error(error);
      toast.error('Sync failed. Try again.');
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div 
      onClick={dismissKeyboard}
      className="min-h-full w-full bg-[#050507] text-white flex flex-col px-6 overflow-x-hidden pb-48 relative"
    >
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-40 pointer-events-none" />

      <header className="py-8 flex items-center justify-between relative z-10">
        <button 
          onClick={() => navigate(-1)}
          className="w-12 h-12 cyber-card rounded-2xl flex items-center justify-center text-white/30 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="text-right">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Protocol Configuration</p>
          <h2 className="text-sm font-black uppercase tracking-widest text-cyan-400">Entity Entry</h2>
        </div>
      </header>

      <main className="max-w-xl mx-auto w-full relative z-10 py-8 space-y-12">
        <div className="mb-12 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                {(from === 'pick' ? [1, 2, 3, 4] : [1, 2, 3]).map(i => (
                  <div key={i} className={cn("w-6 h-1 rounded-full transition-all duration-500", i <= (from === 'pick' ? 4 : 3) ? "bg-cyan-500 shadow-[0_0_10px_rgba(0,242,255,0.5)]" : "bg-white/10")} />
                ))}
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400/60">
                Step {from === 'pick' ? '4 of 4' : '3 of 3'}: Entity_Registration
              </span>
            </div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-4xl md:text-6xl font-black tracking-tighter leading-none"
            >
              REGISTER <br/> 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-magenta-500 uppercase">
                The Squad.
              </span>
            </motion.h1>
            <div className="flex items-center justify-between">
              <p className="text-white/30 text-[8px] font-black uppercase tracking-[0.3em] border-l-2 border-cyan-500/30 pl-4">
                Entity registration protocol active.
              </p>
              <button 
                onClick={randomSync}
                className="flex items-center gap-2 text-[8px] font-black uppercase tracking-[0.3em] text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                <Shuffle className="w-3 h-3" /> Random_Sync
              </button>
            </div>
          </div>

          {/* Player Count Stepper */}
          <div className="flex items-center justify-center gap-8 py-6 cyber-card rounded-[32px] bg-white/[0.02]">
            <button 
              onClick={() => removePlayer(players.length - 1)}
              disabled={players.length <= 2}
              className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white/40 disabled:opacity-10 hover:bg-white/10 transition-all"
            >
              <Minus className="w-5 h-5" />
            </button>
            <div className="flex flex-col items-center">
              <span className="text-4xl font-black text-white">{players.length}</span>
              <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">SQUAD_SIZE</span>
            </div>
            <button 
              onClick={addPlayer}
              disabled={players.length >= 10}
              className="w-12 h-12 flex items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 disabled:opacity-10 hover:bg-cyan-500/20 transition-all"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          <AnimatePresence initial={false}>
            {players.map((player, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex items-center gap-4 group"
              >
                <div className="w-16 h-16 cyber-card rounded-2xl flex items-center justify-center text-3xl group-hover:border-cyan-500/30 transition-colors">
                  {player.avatar_emoji}
                </div>
                
                <input
                  type="text"
                  autoFocus={index === 0}
                  value={player.name}
                  onChange={(e) => updatePlayer(index, 'name', e.target.value)}
                  onFocus={handleFocus}
                  placeholder={`ENTITY_${index + 1}`}
                  className="flex-1 h-16 bg-white/[0.03] border border-white/10 rounded-[24px] px-6 text-white placeholder:text-white/10 focus:outline-none focus:border-cyan-500 focus:bg-white/[0.05] transition-all font-bold uppercase tracking-widest text-base"
                />
                
                {players.length > 2 && (
                  <button 
                    onClick={() => removePlayer(index)}
                    className="w-12 h-12 flex items-center justify-center text-white/10 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          
          {players.length < 10 && (
            <button
              onClick={addPlayer}
              className="w-full h-16 border-2 border-dashed border-white/5 rounded-[24px] flex items-center justify-center gap-4 text-white/20 hover:border-white/20 hover:text-white/40 transition-all uppercase font-black text-[10px] tracking-[0.4em]"
            >
              <UserPlus className="w-5 h-5" /> Register_New_Entity
            </button>
          )}
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-gradient-to-t from-[#050507] via-[#050507] to-transparent z-50">
        <div className="max-w-xl mx-auto">
          <button
            onClick={(e) => { e.stopPropagation(); handleNext(); }}
            disabled={isStarting}
            className="w-full h-20 bg-white text-black rounded-[32px] font-black text-lg flex items-center justify-center gap-4 shadow-[0_20px_50px_rgba(255,255,255,0.1)] transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-20"
          >
            {isStarting ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center gap-2"
              >
                <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
                <span className="text-[8px] font-black uppercase tracking-[0.4em]">Your Squad is Ready! 🎮</span>
              </motion.div>
            ) : (
              <>INITIALIZE_SESSION <ChevronRight className="w-6 h-6" /></>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
};

export default PlayerEntry;
