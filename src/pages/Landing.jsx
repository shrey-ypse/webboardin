import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { cn } from '../lib/helpers';

export default function Landing() {
  const navigate = useNavigate();
  const { setCurrentUser } = useSession();
  const [isInitializing, setIsInitializing] = useState(true);
  const [initStage, setInitStage] = useState(0);

  useEffect(() => {
    const savedUser = localStorage.getItem('vibe_vault_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        if (!user.id) user.id = crypto.randomUUID();
        setCurrentUser(user);
      } catch (e) {
        localStorage.removeItem('vibe_vault_user');
      }
    }
  }, [setCurrentUser]);

  useEffect(() => {
    const stages = ["SCANNING_ENVIRONMENT", "DETECTING_SQUAD", "ENCRYPTING_VAULT", "READY_FOR_OVERRIDE"];
    let current = 0;
    const interval = setInterval(() => {
      if (current < stages.length - 1) {
        current++;
        setInitStage(current);
      } else {
        setIsInitializing(false);
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const STAGES = ["SCANNING_ENVIRONMENT", "DETECTING_SQUAD", "ENCRYPTING_VAULT", "READY_FOR_OVERRIDE"];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#050507] overflow-hidden">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-60 pointer-events-none" />

      {/* Scanning Line */}
      <div className="fixed inset-0 pointer-events-none z-20 overflow-hidden">
        <div className="w-full h-[2px] bg-cyan-500/30 shadow-[0_0_20px_rgba(0,242,255,0.5)] animate-scan" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex flex-col items-center gap-10 relative z-10 w-full max-w-sm px-6"
      >
        <div className="relative group">
          <div className="absolute inset-0 bg-cyan-500 blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity animate-pulse" />
          <div className="w-28 h-28 rounded-[36px] bg-white flex items-center justify-center text-6xl shadow-[0_20px_60px_rgba(255,255,255,0.1)] relative z-10">
            🕹️
          </div>
        </div>

        <div className="text-center space-y-4">
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-white uppercase italic leading-none">
            VIBE<span className="text-cyan-400">VAULT.</span>
          </h1>
          <div className="flex flex-col items-center gap-2">
            <AnimatePresence mode="wait">
              <motion.p 
                key={initStage}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-[10px] font-black uppercase tracking-[0.4em] text-cyan-400/60"
              >
                {STAGES[initStage]}
              </motion.p>
            </AnimatePresence>
            <div className="w-32 h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(initStage + 1) * 25}%` }}
                className="h-full bg-cyan-500"
              />
            </div>
          </div>
          <p className="text-white/40 text-sm font-medium max-w-[280px] mx-auto leading-relaxed">
            The ultimate social party game for groups. Truths, Dares, Roasts, and Pure Chaos.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: isInitializing ? 0.3 : 1, y: 0 }}
          className="flex flex-col items-center gap-10 mt-8 w-full"
        >
          <button 
            onClick={() => {
              if (!isInitializing) {
                if (localStorage.getItem('vibe_vault_user')) {
                  navigate('/dashboard');
                } else {
                  navigate('/onboarding');
                }
              }
            }}
            disabled={isInitializing}
            className={cn(
              "group relative w-full h-24 bg-white text-black rounded-[48px] font-black text-2xl uppercase tracking-[0.2em]",
              "transition-all duration-500 hover:scale-[1.02] active:scale-95 shadow-[0_40px_100px_rgba(255,255,255,0.15)]",
              !isInitializing ? "hover:bg-cyan-400 hover:shadow-[0_0_100px_rgba(0,242,255,0.3)]" : "opacity-50 grayscale"
            )}
          >
            <motion.div 
              animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute inset-0 bg-white/20 rounded-[48px] blur-xl group-hover:bg-cyan-500/30" 
            />
            <span className="relative z-10 flex items-center justify-center gap-4">
              {localStorage.getItem('vibe_vault_user') ? 'ENTER_VAULT (LOCAL)' : 'START_SESSION'}
              <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center group-hover:translate-x-2 transition-transform">
                <ChevronRight className="w-8 h-8" />
              </div>
            </span>
          </button>

          <div className="flex gap-4 w-full">
            <button
              onClick={() => {
                if (!isInitializing) {
                  if (localStorage.getItem('vibe_vault_user')) {
                    navigate('/create-room');
                  } else {
                    navigate('/onboarding', { state: { next: '/create-room' } });
                  }
                }
              }}
              disabled={isInitializing}
              className={cn(
                "flex-1 h-16 border border-cyan-500/30 text-cyan-400 hover:border-cyan-400 bg-cyan-500/5 rounded-2xl font-black text-xs uppercase tracking-[0.2em]",
                "transition-all duration-500 hover:scale-[1.02] active:scale-95 hover:bg-cyan-500/10 shadow-[0_0_30px_rgba(0,242,255,0.05)]",
                isInitializing && "opacity-30 grayscale"
              )}
            >
              CREATE ROOM
            </button>
            
            <button
              onClick={() => {
                if (!isInitializing) {
                  if (localStorage.getItem('vibe_vault_user')) {
                    navigate('/join-room');
                  } else {
                    navigate('/onboarding', { state: { next: '/join-room' } });
                  }
                }
              }}
              disabled={isInitializing}
              className={cn(
                "flex-1 h-16 border border-magenta-500/30 text-magenta-400 hover:border-magenta-500 bg-magenta-500/5 rounded-2xl font-black text-xs uppercase tracking-[0.2em]",
                "transition-all duration-500 hover:scale-[1.02] active:scale-95 hover:bg-magenta-500/10 shadow-[0_0_30px_rgba(255,0,234,0.05)]",
                isInitializing && "opacity-30 grayscale"
              )}
            >
              JOIN ROOM
            </button>
          </div>

          <div className="flex gap-12 pt-4 pb-[env(safe-area-inset-bottom)]">
            {[
              { label: 'CAPACITY', val: '2-12_ENTITIES' },
              { label: 'VERSION', val: 'V4.0_CYBER' },
              { label: 'VAULT', val: 'ENCRYPTED' }
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="text-[7px] font-black text-white/20 uppercase tracking-[0.5em]">{stat.label}</span>
                <span className="text-[9px] font-black text-cyan-400 uppercase tracking-widest leading-none">{stat.val}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="flex gap-3 relative z-10 pt-4">
          {[0, 1, 2].map(i => (
            <motion.div 
              key={i}
              animate={{ 
                scale: [1, 1.5, 1],
                backgroundColor: i === 0 ? '#00f2ff' : i === 1 ? '#ff00ea' : '#ffffff',
                opacity: [0.3, 1, 0.3]
              }}
              transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }}
              className="w-1.5 h-1.5 rounded-full" 
            />
          ))}
        </div>
      </motion.div>

      {/* Floating Particles */}
      {['🔥', '💀', '🎲', '⚡', '🎯', '👑'].map((emoji, i) => (
        <motion.div
          key={i}
          initial={{ 
            y: "110vh", 
            x: `${(i * 20) + 10}vw`,
            opacity: 0,
            rotate: 0
          }}
          animate={{ 
            y: "-10vh",
            opacity: [0, 0.5, 0],
            rotate: 360
          }}
          transition={{ 
            duration: 10 + Math.random() * 5,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: "linear"
          }}
          className="absolute text-4xl opacity-20 pointer-events-none"
        >
          {emoji}
        </motion.div>
      ))}
    </div>
  );
}
