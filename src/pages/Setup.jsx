import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { updateRoomState } from '../lib/multiplayer';
import { Globe, Users, ArrowLeft, ChevronRight, Target, Shield, Heart, Zap, Ghost, GraduationCap } from 'lucide-react';
import { cn } from '../lib/helpers';

const languages = [
  { id: 'english', label: 'English', emoji: '🇬🇧' },
  { id: 'hinglish', label: 'Hinglish', emoji: '🇮🇳' },
  { id: 'telguish', label: 'Telguish', emoji: '🦁' }
];

const contexts = [
  { id: 'friends', label: 'Friends', emoji: '👥', icon: <Users className="w-6 h-6 text-cyan-400" /> },
  { id: 'close_friends', label: 'Inner Circle', emoji: '🤝', icon: <Shield className="w-6 h-6 text-magenta-400" /> },
  { id: 'couples', label: 'Couples', emoji: '💕', icon: <Heart className="w-6 h-6 text-red-400" /> },
  { id: 'mixed', label: 'Mixed Group', emoji: '🌍', icon: <Globe className="w-6 h-6 text-blue-400" /> },
  { id: 'college_gang', label: 'College', emoji: '🎓', icon: <GraduationCap className="w-6 h-6 text-purple-400" /> },
  { id: 'strangers', label: 'Strangers', emoji: '⚡', icon: <Zap className="w-6 h-6 text-amber-400" /> }
];

const Setup = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, setSession } = useSession();
  const fromOnline = location.state?.fromOnline;
  
  const [lang, setLang] = useState('english');
  const [context, setContext] = useState('friends');

  const handleNext = async () => {
    setSession(prev => ({
      ...prev,
      language: lang,
      context: context
    }));

    if (fromOnline && session?.id) {
      try {
        await updateRoomState(session.id, {
          language: lang,
          context: context
        });
        navigate('/players');
      } catch (err) {
        navigate('/players');
      }
    } else {
      navigate('/players');
    }
  };

  return (
    <div className="min-h-full w-full bg-[#050507] text-white flex flex-col px-6 overflow-x-hidden pb-48 relative">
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
          <h2 className="text-sm font-black uppercase tracking-widest text-cyan-400">Environment Sync</h2>
        </div>
      </header>

      <main className="max-w-xl mx-auto w-full relative z-10 py-8 space-y-12">
        
        {/* Hero */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className={cn("w-6 h-1 rounded-full transition-all duration-500", i === 1 ? "bg-cyan-500 shadow-[0_0_10px_rgba(0,242,255,0.5)]" : "bg-white/10")} />
                ))}
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400/60">Step 1 of 4: Environment_Sync</span>
            </div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-4xl md:text-7xl font-black tracking-tighter leading-none"
            >
              SYNC YOUR <br/> 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-magenta-500 uppercase">Environment.</span>
            </motion.h1>
            <p className="text-white/30 text-[10px] font-black uppercase tracking-[0.4em] border-l-2 border-cyan-500/30 pl-4">Define social parameters for optimal vibe delivery.</p>
          </div>

          {/* Language Selection */}
          <section className="space-y-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-cyan-400" />
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Communication_Protocol</h3>
              </div>
              <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest ml-6">We'll show prompts in your chosen language.</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {languages.map((l) => (
                <div key={l.id} className="space-y-2">
                  <button
                    onClick={() => setLang(l.id)}
                    className={cn(
                      "w-full h-16 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all duration-500 cyber-card flex flex-col items-center justify-center gap-1",
                      lang === l.id 
                        ? "bg-cyan-500 text-black border-cyan-400 shadow-[0_0_30px_rgba(0,242,255,0.2)]" 
                        : "opacity-40 hover:opacity-100"
                    )}
                  >
                    <span className="text-xl">{l.emoji}</span>
                    {l.label}
                  </button>
                  {l.id === 'telguish' && (
                    <p className="text-[8px] font-black text-center text-cyan-400/40 uppercase tracking-tighter leading-tight">Telugu + English Mix 🦁 Perfect for Hyderabad</p>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Context Selection */}
          <section className="space-y-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-magenta-400" />
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Social_Context</h3>
              </div>
              <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest ml-6">Tailors prompts to match your group's relationship.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {contexts.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setContext(c.id)}
                  className={cn(
                    "p-8 rounded-[40px] flex flex-col items-center justify-center text-center transition-all duration-500 cyber-card overflow-hidden group min-h-[180px]",
                    context === c.id ? "border-magenta-500/40 bg-magenta-500/5 shadow-[0_0_40px_rgba(255,0,234,0.1)]" : "opacity-40"
                  )}
                >
                  <div className="mb-4 group-hover:scale-110 transition-transform duration-500">{c.icon}</div>
                  <h4 className={cn("text-xs font-black uppercase tracking-widest mb-2", context === c.id ? "text-white" : "text-white/40")}>
                    {c.label}
                  </h4>
                  <p className="text-[8px] font-bold text-white/20 uppercase tracking-[0.2em] leading-relaxed max-w-[120px]">
                    {c.id === 'friends' ? "Funny and safe for any group" :
                     c.id === 'close_friends' ? "Deeper secrets and real talk" :
                     c.id === 'couples' ? "Romantic, flirty, and intimate" :
                     c.id === 'mixed' ? "Safe for people who just met" :
                     c.id === 'college_gang' ? "Campus life and savage roasts" :
                     "Perfect icebreakers for new people"}
                  </p>
                </button>
              ))}
            </div>
          </section>

      </main>

      <footer className="fixed bottom-0 left-0 right-0 p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-gradient-to-t from-[#050507] via-[#050507] to-transparent z-50">
        <div className="max-w-xl mx-auto">
          <button
            onClick={handleNext}
            className="w-full h-20 bg-white text-black rounded-[32px] font-black text-lg flex items-center justify-center gap-4 shadow-[0_20px_50px_rgba(255,255,255,0.1)] transition-all hover:scale-[1.02] active:scale-95 uppercase tracking-widest"
          >
            CONFIRM_ENVIRONMENT <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </footer>
    </div>
  );
};

export default Setup;
