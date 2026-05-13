import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal } from 'lucide-react';

const MESSAGES = {
  landing: "INITIATING_PARTY_ENGINE: Ready for squad injection.",
  dashboard: "SYSTEM_IDLE: Select a gaming protocol to begin.",
  onboarding: "IDENTITY_REQUIRED: Register your digital signature.",
  'vibe-selection': "INTENSITY_CALIBRATION: Choose the level of social damage.",
  playlist: "ASSEMBLY_REQUIRED: Construct your gaming sequence.",
  setup: "ENVIRONMENT_SYNC: Preparing local party parameters.",
  session: "ENGAGING_PROTOCOLS: Chaos is now operational.",
  'session-end': "SESSION_COMPLETE: Harvesting party data wrapped.",
  'pick-game': "DIRECT_ACTION: Select specific game protocol."
};

export default function SystemGuide({ page }) {
  const [message, setMessage] = useState('');
  const fullMessage = MESSAGES[page] || "SYSTEM_ACTIVE: Awaiting input.";

  useEffect(() => {
    let i = 0;
    setMessage('');
    const interval = setInterval(() => {
      setMessage(fullMessage.slice(0, i + 1));
      i++;
      if (i >= fullMessage.length) clearInterval(interval);
    }, 30);
    return () => clearInterval(interval);
  }, [page, fullMessage]);

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] flex justify-center pointer-events-none p-4">
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="px-6 py-2 rounded-full bg-black/60 backdrop-blur-2xl border border-cyan-500/30 flex items-center gap-3 shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
      >
        <Terminal className="w-3 h-3 text-cyan-400 animate-pulse" />
        <span className="text-[9px] font-black uppercase tracking-[0.3em] text-cyan-400/80 font-mono">
          {message}<span className="animate-pulse">_</span>
        </span>
      </motion.div>
    </div>
  );
}
