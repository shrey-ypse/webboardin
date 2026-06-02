import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from '../context/SessionContext';
import { 
  Gamepad2, 
  Dices, 
  Settings, 
  Users,
  Trophy,
  ArrowRight,
  Shield,
  Zap,
  Lock,
  Power,
  Activity,
  UserPlus,
  QrCode
} from 'lucide-react';
import { cn } from '../lib/helpers';

export default function Dashboard() {
  const { currentUser, terminateSession, resetSession } = useSession();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentUser) navigate('/');
  }, [currentUser, navigate]);

  if (!currentUser || loading) {
    return (
      <div className="min-h-screen bg-[#050507] flex items-center justify-center">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, 90, 180, 270, 360] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="w-12 h-12 border-2 border-cyan-500 border-t-transparent rounded-full cyber-glow-cyan" 
        />
      </div>
    );
  }

  const handleTerminate = () => {
    terminateSession();
    navigate('/');
  };

  const cards = [
    {
      id: 'arcade',
      title: 'ARCADE NIGHT',
      subtitle: 'The Full Session',
      desc: '6 sequential games • 30-45 mins',
      icon: <Gamepad2 className="w-12 h-12 text-cyan-400" />,
      color: 'from-cyan-500/20 via-blue-600/10 to-transparent',
      border: 'border-cyan-400/30 hover:border-cyan-400 shadow-[0_0_50px_rgba(0,242,255,0.1)]',
      glow: 'group-hover:shadow-[0_0_80px_rgba(0,242,255,0.2)]',
      onClick: () => {
        resetSession();
        navigate('/setup', { state: { from: 'arcade' } });
      }
    },
    {
      id: 'quick',
      title: 'QUICK PICK',
      subtitle: 'Surgical Strike',
      desc: 'Select a specific mode • 5-10 mins',
      icon: <Zap className="w-12 h-12 text-magenta-400" />,
      color: 'from-magenta-500/20 via-purple-600/10 to-transparent',
      border: 'border-magenta-400/30 hover:border-magenta-400 shadow-[0_0_50px_rgba(255,0,234,0.1)]',
      glow: 'group-hover:shadow-[0_0_80px_rgba(255,0,234,0.2)]',
      onClick: () => {
        resetSession();
        navigate('/pick-game', { state: { from: 'pick' } });
      }
    },
    {
      id: 'create-room',
      title: 'CREATE ROOM',
      subtitle: 'Host Multiplayer',
      desc: 'Create an online lobby and invite remote players',
      icon: <Users className="w-12 h-12 text-cyan-400" />,
      color: 'from-cyan-500/20 via-violet-600/10 to-transparent',
      border: 'border-cyan-400/30 hover:border-cyan-400 shadow-[0_0_50px_rgba(0,242,255,0.1)]',
      glow: 'group-hover:shadow-[0_0_80px_rgba(0,242,255,0.2)]',
      onClick: () => {
        resetSession();
        navigate('/create-room');
      }
    },
    {
      id: 'join-room',
      title: 'JOIN ROOM',
      subtitle: 'Join Multiplayer',
      desc: 'Enter a 6-character room code or scan a host QR code',
      icon: <QrCode className="w-12 h-12 text-magenta-400" />,
      color: 'from-magenta-500/20 via-purple-600/10 to-transparent',
      border: 'border-magenta-400/30 hover:border-magenta-400 shadow-[0_0_50px_rgba(255,0,234,0.1)]',
      glow: 'group-hover:shadow-[0_0_80px_rgba(255,0,234,0.2)]',
      onClick: () => {
        resetSession();
        navigate('/join-room');
      }
    }
  ];

  return (
    <div className="min-h-screen bg-[#050507] text-white selection:bg-cyan-500/30 overflow-x-hidden">
      <div className="noise-overlay" />
      
      {/* 10x Cyber-Luxe Background */}
      <div className="fixed inset-0 mesh-gradient opacity-60 pointer-events-none" />
      
      {/* Scanning Line Animation */}
      <motion.div 
        animate={{ top: ['0%', '100%', '0%'] }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        className="fixed left-0 right-0 h-[1px] bg-cyan-500/10 z-[1] pointer-events-none"
      />

      <div className="max-w-6xl mx-auto px-6 py-8 relative z-10">
        
        {/* Top Navigation */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-magenta-500 p-[1px] shadow-[0_0_40px_rgba(0,242,255,0.2)]"
            >
              <div className="w-full h-full bg-[#050507] rounded-[23px] flex items-center justify-center text-3xl">
                {currentUser.avatar_emoji}
              </div>
            </motion.div>
            <div>
              <p className="text-[7px] font-black uppercase tracking-[0.4em] text-cyan-400 mb-0.5 animate-pulse">SYSTEM_ACTIVE</p>
              <h2 className="text-xl font-black tracking-tighter text-white">{currentUser.name}</h2>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
             <button 
               onClick={() => navigate('/settings')}
               className="group w-12 h-12 cyber-card rounded-xl flex items-center justify-center transition-all active:scale-95"
             >
               <Settings className="w-5 h-5 text-white/40 group-hover:text-cyan-400 group-hover:rotate-90 transition-all duration-500" />
             </button>
             <button 
               onClick={handleTerminate}
               className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-white/20 hover:bg-red-500/20 hover:text-red-400 transition-all active:scale-95"
               title="Terminate Session"
             >
               <Power className="w-5 h-5" />
             </button>
          </div>
        </header>

        {/* Guided Flow Line - Ultra Compact */}
        <div className="mb-8 flex items-center justify-between px-2 overflow-x-auto no-scrollbar gap-4 py-2 border-b border-white/5">
          {[
            { step: '01', label: 'IDENTITY', active: true },
            { step: '02', label: 'PROTOCOL', active: true, pulse: true },
            { step: '03', label: 'SQUAD', active: false },
            { step: '04', label: 'VIBE', active: false },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-2 shrink-0">
              <div className={cn(
                "w-5 h-5 rounded-md flex items-center justify-center text-[7px] font-black border transition-all",
                s.active ? "bg-cyan-500 border-cyan-400 text-black shadow-[0_0_15px_rgba(0,242,255,0.2)]" : "bg-white/5 border-white/10 text-white/10"
              )}>
                {s.step}
              </div>
              <span className={cn(
                "text-[7px] font-black uppercase tracking-[0.2em]",
                s.active ? "text-white" : "text-white/10",
                s.pulse && "animate-pulse text-cyan-400"
              )}>
                {s.label}
              </span>
              {i < 3 && <div className="w-4 h-[1px] bg-white/5" />}
            </div>
          ))}
        </div>

        {/* Hero Section - Compacted */}
        <div className="mb-6 md:mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex-1">
          </div>

          {/* Intensity Meter - Compacted */}
          <div className="w-full md:w-56 h-32 cyber-card rounded-[24px] p-4 flex flex-col justify-between group overflow-hidden relative border-cyan-500/10">
            <div className="absolute inset-0 bg-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex justify-between items-start relative z-10">
              <span className="text-[7px] font-black text-white/20 uppercase tracking-widest">Stability</span>
              <Activity className="w-3 h-3 text-magenta-400 animate-pulse" />
            </div>
            <div className="flex items-end gap-1 h-8 relative z-10">
              {[40, 70, 45, 90, 65, 80, 50, 95].map((h, i) => (
                <motion.div 
                  key={i}
                  animate={{ height: [`${h}%`, `${h-20}%`, `${h+10}%`, `${h}%`] }}
                  transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.1 }}
                  className="flex-1 bg-gradient-to-t from-cyan-500 to-magenta-500 rounded-t-sm opacity-60"
                />
              ))}
            </div>
            <div className="relative z-10 flex justify-between items-end">
              <p className="text-xl font-black tracking-tighter">98.4%</p>
              <p className="text-[6px] font-black text-cyan-400 uppercase tracking-widest">Optimal</p>
            </div>
          </div>
        </div>

        {/* Bento Cards - Colorful & High Position */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {cards.map((card, i) => (
            <ProtocolCard 
              key={card.id}
              card={card} 
              className={cn(
                "h-[320px] md:h-[400px]",
                card.id === 'arcade' ? "bg-gradient-to-br from-cyan-500/10 to-blue-900/10" : "bg-gradient-to-br from-magenta-500/10 to-purple-900/10"
              )}
              large 
            />
          ))}
        </div>

      </div>
    </div>
  );
}

function ProtocolCard({ card, className, large }) {
  return (
    <motion.button
      whileHover={{ y: -12, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={card.onClick}
      disabled={card.locked}
      className={cn(
        "relative flex flex-col justify-between p-10 rounded-[50px] text-left transition-all duration-700 group overflow-hidden cyber-card",
        card.border,
        card.glow,
        card.locked && "opacity-30 cursor-not-allowed grayscale",
        className
      )}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 group-hover:opacity-100 transition-opacity duration-1000`} />
      
      <div className="absolute -top-10 -right-10 w-64 h-64 opacity-[0.02] group-hover:opacity-[0.1] transition-all duration-1000 group-hover:scale-150 group-hover:rotate-12 pointer-events-none">
        {card.icon}
      </div>

      <div className="relative z-10 flex flex-col h-full justify-between">
        <div>
          <div className="w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 flex items-center justify-center mb-10 transition-all duration-700 group-hover:bg-white/[0.08] group-hover:scale-110 group-hover:rotate-6">
            {card.locked ? <Lock className="w-8 h-8 text-white/20" /> : card.icon}
          </div>
          
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-[0.6em] text-white/20 group-hover:text-cyan-400 transition-colors">
              {card.subtitle}
            </p>
            <h3 className={cn("font-black tracking-tighter transition-all uppercase leading-none", large ? "text-6xl" : "text-3xl")}>
              {card.title}
            </h3>
          </div>
        </div>

        <div className="mt-8 space-y-8">
          <p className="text-white/40 font-bold text-sm max-w-[240px] leading-relaxed group-hover:text-white/80 transition-colors">
            {card.desc}
          </p>

          {!card.locked && (
            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.4em] text-white/20 group-hover:text-cyan-400 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
              <span className="w-8 h-[2px] bg-white/10 group-hover:bg-cyan-400 transition-colors" />
              EXECUTE_PROTOCOL <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
            </div>
          )}
        </div>
      </div>
    </motion.button>
  );
}
