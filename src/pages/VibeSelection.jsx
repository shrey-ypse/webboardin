import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Shield, Flame, Skull, ChevronRight, ArrowLeft, Lock } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { updateRoomState } from '../lib/multiplayer';
import { cn } from '../lib/helpers';
import { sounds } from '../lib/audio';
import { toast } from 'react-hot-toast';
import PremiumModal from '../components/ui/PremiumModal';

const VIBES = [
  {
    id: 'chill',
    title: 'CHILL_SYNC',
    desc: 'Light banter, icebreakers, and safe vibes.',
    icon: <Shield className="w-8 h-8" />,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20'
  },
  {
    id: 'fun',
    title: 'SOCIAL_MODE',
    desc: 'Classic party energy. Good for any squad.',
    icon: <Zap className="w-8 h-8" />,
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/20'
  },
  {
    id: 'spicy',
    title: 'HEAT_PROTOCOL',
    desc: 'Deeper questions. Riskier dares. No holds barred.',
    icon: <Flame className="w-8 h-8" />,
    color: 'text-magenta-400',
    bg: 'bg-magenta-500/10',
    border: 'border-magenta-500/20'
  },
  {
    id: 'chaos',
    title: 'MAYHEM_OVERRIDE',
    desc: 'Absolute destruction. Friendships will end.',
    icon: <Skull className="w-8 h-8" />,
    color: 'text-red-500',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    premium: false
  },
  {
    id: 'unhinged',
    title: 'UNHINGED',
    desc: 'Cancel culture awaits.',
    icon: <Skull className="w-8 h-8" />,
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
    premium: false,
    lockMsg: 'SYSTEM_OVERRIDE: Access Granted.'
  }
];

const EXAMPLE_PROMPTS = {
  chill: "What's your most embarrassing childhood memory?",
  fun: "If you could trade lives with anyone here for a day, who would it be?",
  spicy: "What's the most scandalous thing you've ever done in public?",
  chaos: "Reveal everyone's worst habit in this room.",
  unhinged: "Tell a secret that would get you cancelled instantly."
};

export default function VibeSelection() {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, setSession } = useSession();
  const [selected, setSelected] = useState('fun');
  const [showPremium, setShowPremium] = useState(false);

  const { target, from } = location.state || { target: '/playlist', from: 'arcade' };

  const handleSelect = (id, isPremium) => {
    setSelected(id);
    sounds.tap();
  };

  const handleExecute = async () => {
    sounds.success();
    const isOnline = session?.mode === 'online';

    setSession(prev => ({
      ...prev,
      intensity: selected
    }));

    if (isOnline) {
      try {
        await updateRoomState(session.id, { intensity: selected });
      } catch (err) {
        console.error(err);
      }
      navigate(from === 'arcade' ? '/playlist' : '/pick-game', { state: { fromOnline: true } });
    } else {
      navigate('/players', { state: { from } });
    }
  };

  return (
    <div className="min-h-full w-full bg-[#050507] text-white flex flex-col px-6 overflow-x-hidden pb-48 relative">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-40 pointer-events-none" />

      <header className="py-6 flex items-center justify-between relative z-10">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 cyber-card rounded-xl flex items-center justify-center text-white/30 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-right">
          <p className="text-[8px] font-black uppercase tracking-[0.4em] text-white/20">Protocol Selection</p>
          <h2 className="text-[10px] font-black uppercase tracking-widest text-cyan-400">Vibe Selection</h2>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center max-w-2xl mx-auto w-full relative z-10 py-2">
        <div className="mb-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex gap-1">
              {(location.state?.from === 'pick' ? [1, 2, 3, 4] : [1, 2, 3]).map(i => (
                <div key={i} className={cn("w-4 h-1 rounded-full transition-all duration-500", i <= (location.state?.from === 'pick' ? 3 : 2) ? "bg-cyan-500 shadow-[0_0_10px_rgba(0,242,255,0.5)]" : "bg-white/10")} />
              ))}
            </div>
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-cyan-400/60">
              Step {location.state?.from === 'pick' ? '3 of 4' : '2 of 3'}: Intensity
            </span>
          </div>

          <div className="flex flex-col md:flex-row gap-4 md:items-end justify-between">
            <div className="space-y-1">
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-4xl md:text-8xl font-black tracking-tighter leading-none"
              >
                INTENSITY <br/> 
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-magenta-500 uppercase">LOCK.</span>
              </motion.h1>
            </div>

            {/* Risk Gauge */}
            <div className="w-full md:w-48 space-y-3">
              <div className="flex justify-between items-end">
                <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Risk_Assessment</span>
                <span className={cn(
                  "text-[10px] font-black uppercase tracking-widest",
                  selected === 'chill' || selected === 'fun' ? 'text-green-400' :
                  selected === 'spicy' ? 'text-amber-400' : 'text-red-500 animate-pulse'
                )}>
                  {selected === 'chill' ? 'SAFE' : 
                   selected === 'fun' ? 'STABLE' :
                   selected === 'spicy' ? 'CAUTION' : 'VOLATILE'}
                </span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden flex gap-1">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                  <motion.div 
                    key={i}
                    initial={{ scaleY: 1 }}
                    animate={{ 
                      backgroundColor: i <= (selected === 'chill' ? 2 : selected === 'fun' ? 4 : selected === 'spicy' ? 6 : 8) 
                        ? (selected === 'chill' || selected === 'fun' ? '#22c55e' : selected === 'spicy' ? '#f59e0b' : '#ef4444')
                        : '#1f2937'
                    }}
                    className="flex-1 rounded-sm transition-colors duration-500"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {VIBES.map((vibe, idx) => (
            <motion.button
              key={vibe.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => handleSelect(vibe.id, vibe.premium)}
              className={cn(
                "group relative p-6 rounded-[32px] border text-left transition-all duration-500 cyber-card overflow-hidden",
                selected === vibe.id ? vibe.border : "border-white/5",
                selected === vibe.id ? "bg-white/[0.05]" : "hover:bg-white/[0.03]"
              )}
            >
              {selected === vibe.id && (
                <div className={cn("absolute inset-0 opacity-10 bg-gradient-to-r", 
                  vibe.id === 'chill' ? 'from-blue-500' : 
                  vibe.id === 'fun' ? 'from-cyan-500' : 
                  vibe.id === 'spicy' ? 'from-magenta-500' : 'from-red-500'
                )} />
              )}

              <div className="flex items-center gap-6 relative z-10">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500",
                  selected === vibe.id ? vibe.bg + " " + vibe.color + " shadow-[0_0_30px_rgba(255,255,255,0.2)] scale-110" : "bg-white/5 text-white/20 grayscale"
                )}>
                  {vibe.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className={cn(
                      "text-xl font-black tracking-tighter transition-all uppercase",
                      selected === vibe.id ? vibe.color : "text-white/20"
                    )}>
                      {vibe.title}
                    </h3>
                  </div>
                  <p className="text-[10px] font-black text-white/30 group-hover:text-white/50 transition-colors uppercase tracking-[0.2em]">
                    {vibe.desc}
                  </p>
                  
                  {selected === vibe.id && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 p-4 rounded-2xl bg-white/[0.05] border border-white/10"
                    >
                      <p className="text-[10px] font-bold text-white/80 italic leading-relaxed">"{EXAMPLE_PROMPTS[vibe.id]}"</p>
                    </motion.div>
                  )}
                </div>
                {selected === vibe.id && (
                  <motion.div layoutId="vibeCheck" className={cn("w-2 h-2 rounded-full", vibe.id === 'chill' ? 'bg-blue-400' : vibe.id === 'fun' ? 'bg-cyan-400' : vibe.id === 'spicy' ? 'bg-magenta-400' : 'bg-red-500')} />
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-gradient-to-t from-[#050507] via-[#050507] to-transparent z-50">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={handleExecute}
            className="w-full h-20 bg-white text-black rounded-[32px] font-black text-lg flex items-center justify-center gap-4 shadow-[0_20px_50px_rgba(255,255,255,0.1)] transition-all hover:scale-[1.02] active:scale-95 uppercase tracking-widest"
          >
            INITIALIZE SESSION <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </footer>

      <PremiumModal isOpen={showPremium} onClose={() => setShowPremium(false)} />
    </div>
  );
}
