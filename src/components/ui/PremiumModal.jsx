import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Crown, Star, Sparkles } from 'lucide-react';
import { sounds } from '../../lib/audio';

export default function PremiumModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[999] flex items-center justify-center p-6 bg-[#050507]/80 backdrop-blur-xl"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="relative w-full max-w-md cyber-card rounded-[40px] p-8 overflow-hidden border-magenta-500/30"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-magenta-500/10 to-purple-500/10 pointer-events-none" />
          
          <button 
            onClick={() => { sounds.tap(); onClose(); }}
            className="absolute top-6 right-6 w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors z-10"
          >
            <X className="w-5 h-5 text-white/50" />
          </button>

          <div className="relative z-10 flex flex-col items-center text-center space-y-6">
            <div className="w-24 h-24 rounded-[32px] bg-gradient-to-br from-magenta-500 to-purple-600 p-[1px] shadow-[0_0_40px_rgba(255,0,234,0.3)]">
              <div className="w-full h-full bg-[#050507] rounded-[31px] flex items-center justify-center">
                <Crown className="w-12 h-12 text-magenta-400" />
              </div>
            </div>

            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-magenta-500/10 border border-magenta-500/20 text-[10px] font-black uppercase tracking-[0.4em] text-magenta-400 mb-4">
                <Sparkles className="w-3 h-3" /> RESTRICTED_ACCESS
              </div>
              <h2 className="text-4xl font-black tracking-tighter uppercase mb-2">Unlock The<br/>Vault.</h2>
              <p className="text-white/40 text-sm font-medium leading-relaxed">
                You are trying to access a Classified Protocol. Upgrade to VibeVault PRO to unlock Chaos, Unhinged, and Premium Playlists.
              </p>
            </div>

            <div className="w-full space-y-3 pt-4">
              <button 
                onClick={() => { sounds.tap(); }}
                className="w-full h-16 bg-gradient-to-r from-magenta-500 to-purple-600 rounded-[24px] font-black uppercase tracking-widest text-white shadow-[0_10px_30px_rgba(255,0,234,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform" />
                <span className="relative z-10">UPGRADE_NOW ($4.99)</span>
                <div className="absolute top-0 right-0 bg-black/30 px-3 py-1 rounded-bl-xl text-[8px] tracking-widest">COMING SOON</div>
              </button>
              <button 
                onClick={() => { sounds.tap(); onClose(); }}
                className="w-full h-14 bg-white/5 rounded-[24px] font-black uppercase tracking-widest text-white/40 hover:text-white hover:bg-white/10 transition-all active:scale-95"
              >
                MAYBE_LATER
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
