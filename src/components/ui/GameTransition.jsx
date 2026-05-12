import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/helpers';

export default function GameTransition({ game, round, totalRounds, onComplete }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  const getEmoji = (id) => {
    const emojis = {
      truth_or_dare: '🎯',
      never_have_i_ever: '🍻',
      would_you_rather: '🤔',
      roast_roulette: '🔥',
      confession_box: '💜',
      most_likely_to: '👆'
    };
    return emojis[id] || '🎮';
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#050507] flex flex-col items-center justify-center p-6 text-center">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-60 pointer-events-none" />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.5, rotateY: 180 }}
        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
        exit={{ opacity: 0, scale: 1.5, rotateY: -180 }}
        transition={{ duration: 0.8, ease: "backOut" }}
        className="space-y-12 relative z-10"
      >
        <div className="relative inline-block">
          <div className="absolute inset-0 bg-cyan-500 blur-[80px] opacity-20 animate-pulse" />
          <div className="w-40 h-40 rounded-[48px] bg-white flex items-center justify-center text-7xl shadow-[0_40px_80px_rgba(255,255,255,0.1)] relative z-10">
            {getEmoji(game)}
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-[10px] font-black uppercase tracking-[0.6em] text-cyan-400">Next Protocol Initialized</p>
          <h2 className="text-6xl md:text-8xl font-black text-white tracking-tighter uppercase leading-none">
            {game?.replace(/_/g, ' ')}
          </h2>
          <div className="inline-flex items-center gap-4 px-6 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-xl">
             <span className="text-xs font-black uppercase tracking-widest text-white/40">Round</span>
             <span className="text-xl font-black text-magenta-500">{round}</span>
             <span className="text-xs font-black uppercase tracking-widest text-white/20">of {totalRounds}</span>
          </div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 2, ease: "linear" }}
        className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-magenta-500 to-cyan-500 origin-left"
      />
    </div>
  );
}
