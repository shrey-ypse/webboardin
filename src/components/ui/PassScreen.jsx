import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useSession } from '../../context/SessionContext';
import { sounds } from '../../lib/audio';
import { cn } from '../../lib/helpers';
import { ChevronRight, ShieldCheck, Zap, Lock, Loader2, X } from 'lucide-react';

const PassScreen = ({ player, game, onReady }) => {
  const navigate = useNavigate();
  const { currentUser, session, settings } = useSession();
  const [canTap, setCanTap] = useState(false);
  const isOnline = session?.mode === 'online';
  const isMyTurn = player?.name === currentUser?.name;

  const [countdown, setCountdown] = useState(3);
  const [showCountdown, setShowCountdown] = useState(true);

  useEffect(() => {
    if (countdown > 0) {
      sounds.tick();
      if (settings?.haptics && navigator.vibrate) navigator.vibrate(50);
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      sounds.reveal();
      if (settings?.haptics && navigator.vibrate) navigator.vibrate([100, 50, 100]);
      setShowCountdown(false);
      setCanTap(true);
    }
  }, [countdown]);

  const handleTap = () => {
    if (canTap && (!isOnline || isMyTurn)) {
      sounds.tap();
      if (settings?.haptics && navigator.vibrate) navigator.vibrate(30);
      onReady();
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-[#050507] flex flex-col items-center justify-center p-8 overflow-hidden"
    >
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-60 pointer-events-none" />

      {/* Exit Button */}
      <div className="absolute top-8 left-8 z-50">
        <button 
          onClick={() => {
            if (window.confirm("TERMINATE_ACTIVE_SESSION?")) {
              navigate('/dashboard');
            }
          }}
          className="w-12 h-12 cyber-card rounded-2xl flex items-center justify-center text-white/40 hover:text-red-500 transition-all hover:scale-110 active:scale-90"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Handover Protocol Animation */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-cyan-500/20 animate-scan" />
        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-magenta-500/20 animate-scan-reverse" style={{ animationDirection: 'reverse' }} />
      </div>

      <div className="relative z-10 text-center space-y-16 max-w-xl w-full">
        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white/[0.03] border border-cyan-500/20 backdrop-blur-2xl text-[10px] font-black uppercase tracking-[0.5em] text-cyan-400"
          >
            <ShieldCheck className="w-4 h-4 animate-pulse" />
            {isOnline 
              ? (isMyTurn ? "NEURAL_LINK_ESTABLISHED" : `WAITING_FOR_${player.name.toUpperCase()}`)
              : "HANDOVER_PROTOCOL_V4"}
          </motion.div>
          
          <div className="relative h-80 flex items-center justify-center">
            {/* Countdown Ring */}
            <div className="absolute w-72 h-72 rounded-full border border-white/[0.05]" />
            <svg className="absolute w-72 h-72 -rotate-90">
              <motion.circle
                cx="144"
                cy="144"
                r="140"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-cyan-500/30"
                initial={{ pathLength: 1 }}
                animate={{ pathLength: 0 }}
                transition={{ duration: 3, ease: "linear" }}
              />
            </svg>

            <AnimatePresence mode="wait">
              {showCountdown ? (
                <motion.div
                  key="count"
                  initial={{ opacity: 0, scale: 0.5, filter: 'blur(20px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 2, filter: 'blur(40px)' }}
                  className="text-[14rem] font-black tracking-tighter text-white leading-none select-none italic"
                >
                  {countdown}
                </motion.div>
              ) : (
                <motion.div
                  key="avatar"
                  initial={{ opacity: 0, scale: 0.2, rotate: -45, filter: 'blur(40px)' }}
                  animate={{ opacity: 1, scale: 1, rotate: 0, filter: 'blur(0px)' }}
                  className="w-64 h-64 cyber-card rounded-[72px] mx-auto flex items-center justify-center text-9xl shadow-[0_40px_120px_rgba(0,242,255,0.25)] border-2 border-cyan-400/30 relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-magenta-500/20 animate-pulse" />
                  <motion.span 
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="relative z-10"
                  >
                    {player.avatar_emoji}
                  </motion.span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-4">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-black tracking-tighter text-white uppercase leading-[0.8] truncate max-w-full px-4"
          >
            {showCountdown ? "STANDBY" : player.name.toUpperCase()}
          </motion.h2>
          
          {!showCountdown && game && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full inline-block mt-2"
            >
              <p className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">
                UP NEXT: {game.replace(/_/g, ' ')}
              </p>
            </motion.div>
          )}

          <div className="flex items-center justify-center gap-4 text-white/20 font-black uppercase tracking-[0.6em] text-[10px]">
             {showCountdown ? (
               <>AUTHENTICATING <Loader2 className="w-3 h-3 animate-spin" /></>
             ) : (
               "ACCESS_GRANTED"
             )}
          </div>
          {!showCountdown && (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-[9px] font-black text-magenta-500 uppercase tracking-[0.4em] mt-4"
            >
              Cover the screen while passing 🙈
            </motion.p>
          )}
        </div>

        <div className="h-32 flex flex-col items-center justify-center">
          <AnimatePresence>
            {canTap && (isMyTurn || !isOnline) && (
              <motion.button
                initial={{ opacity: 0, y: 40, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleTap}
                className="w-full h-24 bg-white text-black rounded-[48px] font-black text-2xl flex items-center justify-center gap-6 shadow-[0_40px_80px_rgba(255,255,255,0.2)] uppercase tracking-widest relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-magenta-500 opacity-0 group-hover:opacity-10 transition-opacity" />
                ACCEPT_SESSION <ChevronRight className="w-10 h-10 group-hover:translate-x-2 transition-transform" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Decorative Orbs */}
      <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-cyan-600/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[800px] h-[800px] bg-magenta-600/5 rounded-full blur-[150px] pointer-events-none" />
    </motion.div>
  );
};

export default PassScreen;
