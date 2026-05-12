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
  Power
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
      desc: 'The complete session • 6 sequential games',
      icon: <Gamepad2 className="w-8 h-8 text-cyan-400" />,
      color: 'from-cyan-600/20 to-blue-600/20',
      border: 'border-cyan-500/30',
      onClick: () => {
        resetSession();
        // Redirect to Vibe Selection first
        navigate('/vibe-selection', { state: { target: '/playlist', from: 'arcade' } });
      }
    },
    {
      id: 'quick',
      title: 'QUICK PICK',
      desc: 'Surgical strike • Play a specific game mode',
      icon: <Zap className="w-8 h-8 text-magenta-400" />,
      color: 'from-magenta-600/20 to-purple-600/20',
      border: 'border-magenta-500/30',
      onClick: () => {
        resetSession();
        // Redirect to Vibe Selection first
        navigate('/vibe-selection', { state: { target: '/pick-game', from: 'pick' } });
      }
    },
    {
      id: 'online',
      title: 'REMOTE SYNC',
      desc: 'Native realtime synchronization protocol',
      icon: <Users className="w-8 h-8 text-white/10" />,
      color: 'from-white/5 to-white/5',
      border: 'border-white/5',
      badge: 'COMING SOON',
      locked: true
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

      <div className="max-w-6xl mx-auto px-6 py-12 relative z-10">
        
        {/* Top Navigation */}
        <header className="flex items-center justify-between mb-12">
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
              <p className="text-[8px] font-black uppercase tracking-[0.4em] text-white/30 mb-0.5">Authenticated Entity</p>
              <h2 className="text-2xl font-black tracking-tighter text-white">{currentUser.name}</h2>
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
               className="w-12 h-12 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-center text-red-500/50 hover:bg-red-500 hover:text-white transition-all active:scale-95"
             >
               <Power className="w-5 h-5" />
             </button>
          </div>
        </header>

        {/* Notice Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 p-6 cyber-card rounded-[32px] relative overflow-hidden group border-cyan-500/20"
        >
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Shield className="w-24 h-24 text-cyan-400" />
          </div>
          <div className="flex items-start gap-6 relative z-10">
            <div className="w-12 h-12 bg-cyan-500/10 rounded-2xl flex items-center justify-center text-2xl border border-cyan-500/20">
              💡
            </div>
            <div className="flex-1">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400 mb-2">Operational Notice: Remote Bypass</h4>
              <p className="text-white/40 text-sm font-medium leading-relaxed max-w-3xl">
                Native synchronization is locked. To bridge remote entities: Host on a single device and <span className="text-cyan-400">screen-share via Discord or WhatsApp</span>. All parties see the vault simultaneously.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Hero Section */}
        <div className="mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-9xl font-black tracking-tighter leading-[0.8] mb-8"
          >
            VIBE <br/> 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-magenta-500 to-purple-600">OVERRIDE.</span>
          </motion.h1>
          <p className="text-white/30 text-base md:text-lg font-medium max-w-sm tracking-tight border-l-2 border-cyan-500/30 pl-6">
            Initialize your session parameters. Prepare your squad for the override.
          </p>
        </div>

        {/* Bento Cards */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <ProtocolCard card={cards[0]} className="md:col-span-8 h-[400px]" large />
          <div className="md:col-span-4 flex flex-col gap-6">
            <ProtocolCard card={cards[1]} className="flex-1" />
            <ProtocolCard card={cards[2]} className="flex-1" />
          </div>
        </div>

      </div>
    </div>
  );
}

function ProtocolCard({ card, className, large }) {
  return (
    <motion.button
      whileHover={{ y: -10, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={card.onClick}
      disabled={card.locked}
      className={cn(
        "relative flex flex-col justify-between p-10 rounded-[40px] text-left transition-all duration-500 group overflow-hidden cyber-card",
        card.locked && "opacity-30 cursor-not-allowed grayscale",
        className
      )}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 group-hover:opacity-100 transition-opacity duration-700`} />
      
      <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-20 transition-all duration-700 group-hover:scale-150 group-hover:rotate-12">
        {card.icon}
      </div>

      <div className="relative z-10">
        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-10 transition-all duration-500 group-hover:bg-white/10 group-hover:scale-110">
          {card.locked ? <Lock className="w-6 h-6 text-white/20" /> : card.icon}
        </div>
        
        <div className="flex items-center gap-3 mb-2">
          <h3 className={cn("font-black tracking-tighter transition-all uppercase", large ? "text-5xl" : "text-2xl")}>
            {card.title}
          </h3>
          {card.badge && (
            <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[8px] font-black uppercase tracking-widest text-white/40">
              {card.badge}
            </span>
          )}
        </div>
        <p className="text-white/40 font-medium text-sm max-w-[260px] leading-relaxed group-hover:text-white/70 transition-colors">
          {card.desc}
        </p>
      </div>

      {!card.locked && (
        <div className="relative z-10 flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-cyan-400 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
          EXECUTE_PROTOCOL <ArrowRight className="w-4 h-4" />
        </div>
      )}
    </motion.button>
  );
}
