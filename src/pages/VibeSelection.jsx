import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Shield, Flame, Skull, ChevronRight, ArrowLeft, Lock } from 'lucide-react';
import { useSession } from '../context/SessionContext';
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
    premium: true
  },
  {
    id: 'unhinged',
    title: 'UNHINGED',
    desc: 'Cancel culture awaits.',
    icon: <Skull className="w-8 h-8" />,
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
    premium: true,
    lockMsg: '🔒 Unlock for ₹99 — Are you sure you can handle this?'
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
  const { setSession } = useSession();
  const [selected, setSelected] = useState('fun');
  const [showPremium, setShowPremium] = useState(false);

  const { target, from } = location.state || { target: '/playlist', from: 'arcade' };

  const handleSelect = (id, isPremium) => {
    if (isPremium) {
      sounds.tick();
      setShowPremium(true);
      return;
    }
    setSelected(id);
    sounds.tap();
  };

  const handleExecute = () => {
    sounds.success();
    setSession(prev => ({
      ...prev,
      intensity: selected
    }));
    navigate(target, { state: { from } });
  };

  return (
    <div className="min-h-full w-full bg-[#050507] text-white flex flex-col px-6 overflow-x-hidden pb-48 relative">
      <div className="noise-overlay" />
      <div className="fixed inset-0 mesh-gradient opacity-40 pointer-events-none" />

      <header className="py-8 flex items-center justify-between relative z-10">
        <button 
          onClick={() => navigate('/dashboard')}
          className="w-12 h-12 cyber-card rounded-2xl flex items-center justify-center text-white/30 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="text-right">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Protocol Selection</p>
          <h2 className="text-sm font-black uppercase tracking-widest text-cyan-400">Vibe Selection</h2>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center max-w-2xl mx-auto w-full relative z-10 py-12">
        <div className="mb-12 space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className={cn("w-6 h-1 rounded-full transition-all duration-500", i <= 3 ? "bg-cyan-500 shadow-[0_0_10px_rgba(0,242,255,0.5)]" : "bg-white/10")} />
              ))}
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400/60">Step 3 of 4: Intensity_Level</span>
          </div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl md:text-7xl font-black tracking-tighter leading-none"
          >
            CHOOSE YOUR <br/> 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-magenta-500 uppercase">Intensity.</span>
          </motion.h1>
          <p className="text-white/30 text-[10px] font-black uppercase tracking-[0.4em] border-l-2 border-cyan-500/30 pl-4">Select the damage level for this session.</p>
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
                selected === vibe.id ? "bg-white/[0.05]" : "hover:bg-white/[0.03]",
                vibe.premium && "opacity-50"
              )}
            >
              {selected === vibe.id && !vibe.premium && (
                <div className={cn("absolute inset-0 opacity-10 bg-gradient-to-r", 
                  vibe.id === 'chill' ? 'from-blue-500' : 
                  vibe.id === 'fun' ? 'from-cyan-500' : 
                  vibe.id === 'spicy' ? 'from-magenta-500' : 'from-red-500'
                )} />
              )}

              <div className="flex items-center gap-6 relative z-10">
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500",
                  selected === vibe.id ? vibe.bg + " " + vibe.color : "bg-white/5 text-white/20 group-hover:text-white/40"
                )}>
                  {vibe.premium ? <Lock className="w-8 h-8 opacity-40" /> : vibe.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className={cn(
                      "text-xl font-black tracking-tighter transition-all uppercase",
                      selected === vibe.id ? vibe.color : "text-white/40"
                    )}>
                      {vibe.title} {vibe.premium && <span className="text-[8px] ml-2 px-2 py-0.5 bg-red-500/10 text-red-500 border border-red-500/20 rounded">PRO</span>}
                    </h3>
                  </div>
                  <p className="text-xs font-bold text-white/20 group-hover:text-white/40 transition-colors uppercase tracking-widest">
                    {vibe.premium ? vibe.lockMsg : vibe.desc}
                  </p>
                  
                  {selected === vibe.id && !vibe.premium && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 p-4 rounded-2xl bg-white/[0.03] border border-white/5"
                    >
                      <p className="text-[8px] font-black uppercase tracking-[0.3em] text-white/20 mb-2">Preview_Prompt</p>
                      <p className="text-[10px] font-bold text-white/60 italic leading-relaxed">"{EXAMPLE_PROMPTS[vibe.id]}"</p>
                    </motion.div>
                  )}
                </div>
                {selected === vibe.id && !vibe.premium && (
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
