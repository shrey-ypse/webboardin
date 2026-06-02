import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { ArrowRight, ShieldCheck, Sparkles, Zap, Lock } from 'lucide-react';
import { cn } from '../lib/helpers';
import { sounds } from '../lib/audio';

const AVATARS = [
  '😎', '🔥', '💀', '👻', '🎮', '🎲',
  '🎯', '🌙', '⚡', '🦊', '🐺', '🦁'
];

export default function Onboarding() {
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const { setCurrentUser } = useSession();
  const navigate = useNavigate();
  const location = useLocation();

  const handleEnter = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    sounds.success();
    const userId = crypto.randomUUID();
    const user = { id: userId, name: name.trim(), avatar_emoji: selectedAvatar };
    setCurrentUser(user);
    localStorage.setItem('vibe_vault_user', JSON.stringify(user));
    
    const nextTarget = location.state?.next || '/dashboard';
    navigate(nextTarget);
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white overflow-hidden relative flex flex-col items-center justify-center p-6">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-60 pointer-events-none" />
      
      {/* Cyber Background Glows */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{ repeat: Infinity, duration: 10 }}
        className="fixed top-0 left-0 w-full h-full bg-cyan-500/5 blur-[150px] pointer-events-none" 
      />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-xl relative z-10"
      >
        <div className="text-center space-y-12">
          
          <div className="space-y-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/[0.03] border border-cyan-500/20 backdrop-blur-xl text-[10px] font-black uppercase tracking-[0.4em] text-cyan-400"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              SESSION_AUTHENTICATION
            </motion.div>
            
            <h1 className="text-7xl md:text-8xl font-black tracking-tighter leading-[0.8] mb-4 uppercase">
              WHO <br/> 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-magenta-500 text-6xl md:text-7xl">ARE_YOU?</span>
            </h1>
            <p className="text-white/20 font-black uppercase tracking-[0.3em] text-[10px]">Your name and symbol for the session</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 text-left">
            
            {/* Avatar Section */}
            <div className="space-y-6">
              <label className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20 ml-1">Symbol_Selection</label>
              <div className="grid grid-cols-4 gap-3">
                {AVATARS.map((avatar) => (
                  <button
                    key={avatar}
                    onClick={() => {
                      setSelectedAvatar(avatar);
                      sounds.tap();
                    }}
                    className={cn(
                      "aspect-square flex items-center justify-center text-3xl rounded-2xl transition-all duration-500 relative group overflow-hidden cyber-card",
                      selectedAvatar === avatar 
                        ? "bg-cyan-500 scale-110 shadow-[0_0_40px_rgba(0,242,255,0.3)] border-cyan-400" 
                        : "opacity-40 hover:opacity-100"
                    )}
                  >
                    {avatar}
                    {selectedAvatar === avatar && (
                      <motion.div layoutId="onboardEmoji" className="absolute -inset-1 border-2 border-cyan-400/50 rounded-2xl" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Name Input */}
            <div className="space-y-8 flex flex-col justify-end">
              <form onSubmit={handleEnter} className="space-y-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20 ml-1">Identity_Tag</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="ENTER NAME..."
                    className="w-full bg-white/[0.03] border border-white/[0.1] rounded-[28px] px-8 py-6 text-2xl font-black text-white placeholder:text-white/5 focus:outline-none focus:border-cyan-500/50 transition-all uppercase tracking-widest shadow-2xl shadow-black"
                    autoFocus
                  />
                </div>

                <button
                  type="submit"
                  disabled={!name.trim()}
                  className="w-full h-20 bg-white text-black rounded-[32px] font-black text-xl flex items-center justify-center gap-4 shadow-[0_20px_50px_rgba(255,255,255,0.1)] transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-10 group uppercase tracking-widest"
                >
                  INITIALIZE <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                </button>
              </form>
            </div>
          </div>

          <div className="flex items-center justify-center gap-12 pt-8">
             <div className="flex items-center gap-3 opacity-30">
                <Lock className="w-4 h-4 text-cyan-400" />
                <span className="text-[9px] font-black uppercase tracking-[0.3em]">Encrypted</span>
             </div>
             <div className="flex items-center gap-3 opacity-30">
                <Zap className="w-4 h-4 text-magenta-400" />
                <span className="text-[9px] font-black uppercase tracking-[0.3em]">Low Latency</span>
             </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
